"use client";
import {useRules} from "../LearningRules";
import {Notebook} from "./Notebook";
import {GuideVideo} from "../GuideVideo";
import { AiReview, type ReviewInput } from "../AiReview";
import { ThemeToggle } from "../ThemeToggle";
import { VideoAdvice } from "../VideoLessons";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { readFlow } from "@/lib/exam-flow";
import {Reflection,type RequestReview} from "./Reflection";
import type {Notes,Pending} from "@/lib/grade";
import { gradeFull, gradeItems, hydrateParts } from "@/lib/grade";
import {
  ArrowLeft, ArrowRight, CheckCheck, Clock, FileText, Flag, GraduationCap, Lock, PlayCircle, ShieldAlert, Target, Trophy, Video, X,
} from "lucide-react";
import type { Question, QuestionGroup } from "@/content/types";
import { bandFromRaw, formatBand, isCorrect } from "@/lib/scoring";
import { addAttempt,useStore } from "@/lib/storage";
import { loadDraft, removeDraft, saveDraft } from "@/lib/exam-draft";
import { cn, fmtTime, isVideoFile, toEmbed } from "@/lib/utils";
import { QUESTION_TYPE_LABELS } from "../skills";
import { QuestionGroupView } from "./QuestionGroupView";
import { ListeningPlayer, type PlayerHandle } from "./ListeningPlayer";
import { SelectionTools } from "./SelectionTools";
import { TextWithMarks, type Mark } from "./TextWithMarks";
import { useExamGuard } from "./useExamGuard";
import { ExamBriefing, useCandidate } from "./ExamBriefing";
import type { Answers, RunnerConfig, RunnerPart } from "./types";

type Phase = "intro" | "brief" | "running" | "review";

/** Tugallanmagan testni sahifa yangilanganda tiklash uchun (shu vkladka ichida) */
interface Saved {times?:Record<string,number>; sure?: Record<string, boolean>; answers: Answers; flagged: number[]; startedAt: number; mode: Mode; current: number; reviewEndsAt?: number | null }
type Mode = "exam" | "practice";

const partQuestions = (p: RunnerPart) => p.groups.flatMap((g) => g.questions);

function partContext(p: RunnerPart) {
  if (p.paragraphs) return `${p.title}\n\n${p.paragraphs.map((x) => (x.label ? `${x.label}. ` : "") + x.text).join("\n\n")}`;
  if (p.listening) return p.listening.script.map((l) => `${l.speaker}: ${l.text}`).join("\n");
  return "";
}

/** Natijani hisoblash: ball, savol turi va qismlar bo'yicha, xatolar ro'yxati */
function calcResult(parts: RunnerPart[], answers: Answers, skill: RunnerConfig["skill"],limits:number[]) {
  let score = 0;
  let total = 0;
  const responses:Record<string,boolean[]>={};
  const byType: Record<string, { correct: number; total: number }> = {};
  const byPart = parts.map((p) => ({ label: p.label, correct: 0, total: 0 }));
  const wrong: ReviewInput["wrong"] = [];
  parts.forEach((part, pi) =>
    part.groups.forEach((g) =>
      g.questions.forEach((q) => {
        total++;
        const ok = isCorrect(q, answers[q.id]);
        if (ok) score++;
        else wrong.push({ n: q.number, type: QUESTION_TYPE_LABELS[g.type] ?? g.type, prompt: q.prompt, yours: answers[q.id]?.trim() ?? "", correct: q.answer.join(" / ") });
        // bo'sh javob ballda 0, lekin zaif tomon statistikasiga kirmaydi (shartnoma 5-band)
        if (answers[q.id]?.trim()) {
          byType[g.type] ??= { correct: 0, total: 0 };
          byType[g.type].total++;
          (responses[g.type]??=[]).unshift(ok);
          if (ok) byType[g.type].correct++;
        }
        byPart[pi].total++;
        if (ok) byPart[pi].correct++;
      }),
    ),
  );
  return { responses, score, byType, byPart, wrong, band: bandFromRaw(skill as "reading" | "listening", score, total,limits) };
}

export function TestRunner(base: RunnerConfig) {
  // Yopiq testlarda (base.secure) javoblar serverdan tekshiruvdan keyin keladi va shu yerga joylanadi
  const {data:{rules:{bands}}}=useRules();
  const [parts, setParts] = useState(base.parts);
  const cfg = useMemo(() => ({ ...base, parts }), [base, parts]);
  const [grading, setGrading] = useState(false);
  const [gradeError, setGradeError] = useState<string | null>(null);
  const gradingRef = useRef(false);
  // Vaqt tugaganda tekshirib bo'lmagan bo'lsa (internet yo'q) — taymer qayta-qayta urinmaydi, tugma bilan yuboriladi
  const autoRetry = useRef(false);
  const [timedOut, setTimedOut] = useState(false);
  // To'liq mock oqimi (?exam=1&next=...): tanlovsiz, to'g'ridan-to'g'ri imtihon rejimi
  const [flow] = useState(readFlow);
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>(flow.auto ? "brief" : "intro");
  const [mode, setMode] = useState<Mode>(flow.auto ? "exam" : (cfg.defaultMode ?? (cfg.isMock ? "exam" : "practice")));
  const [answers, setAnswers] = useState<Answers>({});
  const [sure, setSure] = useState<Record<string, boolean>>({});
  const [current, setCurrent] = useState(0);
  const [flagged, setFlagged] = useState<Set<number>>(new Set());
  const [revealedParts, setRevealedParts] = useState<Set<string>>(new Set());
  const [openExplain, setOpenExplain] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [reviewLeft, setReviewLeft] = useState<number | null>(null); // listening exam: 2 daqiqa tekshirish
  const [showSummary, setShowSummary] = useState(false);
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const [showVideo, setShowVideo] = useState(false);
  const notesByPart=useRef<Notes>({});
  const [request,review]=useState<RequestReview|null>(null);
  const ask=useCallback((rows:Pending[],score:number)=>{
 const key=(r:Pending)=>JSON.stringify([r.ref,r.k,r.v,r.s]);
 const missing=rows.filter(r=>!notesByPart.current[key(r)]);
 const collect=()=>Object.fromEntries(rows.map(r=>[r.i,notesByPart.current[key(r)]]));
 if(!missing.length)return Promise.resolve<Notes>(collect());
 return new Promise<Notes>(resolve=>review({rows:missing,score,finish:v=>{
 for(const r of missing)notesByPart.current[key(r)]=v[r.i];
 review(null);resolve(collect());
 }}));
 },[]);
  const [activeQ, setActiveQ] = useState<number | null>(null);
  // Imtihon muhiti: yakun ekrani, matn o'lchami, taymerni yashirish, vaqt ogohlantirishi
  const [ended, setEnded] = useState<"time" | "manual" | null>(null);
  const [zoom, setZoom] = useState(1);
  const [hideTimer, setHideTimer] = useState(false);
  const [timeNote, setTimeNote] = useState<string | null>(null);
  const candidate = useCandidate();
  const leftRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<PlayerHandle>(null);
  const times=useRef<Record<string,number>>({});
  const startedAt = useRef(0);
  const reviewEndsAt = useRef<number | null>(null);

  const isListening = cfg.skill === "listening";
  const exam = mode === "exam" && phase === "running";
  const guard = useExamGuard(exam);

  const allQuestions = useMemo(
    () => cfg.parts.flatMap((p) => p.groups.flatMap((g) => g.questions.map((q) => ({ q, g, part: p })))),
    [cfg.parts],
  );
  const total = allQuestions.length;
  const [study]=useStore<{queue?:{id:string;seconds?:number}[]}|null>("activeStudy",null);
  const targetSeconds=study?.queue?.find(q=>q.id===cfg.refId)?.seconds;
  const timeLimit = mode === "exam" ? (isListening ? 1800 : cfg.examTimeSec) : undefined;
  const timeLeft = timeLimit ? Math.max(0,timeLimit - elapsed) : targetSeconds?Math.max(0,targetSeconds-elapsed):undefined;

  // ---------- Natija ----------
  const result = useMemo(() => calcResult(cfg.parts, answers, cfg.skill,bands), [cfg.parts, answers, cfg.skill,bands]);

  const submit = useCallback(
    async (auto = false) => {
      if (gradingRef.current) return;
      setConfirmSubmit(false);
      const spent = startedAt.current ? Math.round((Date.now() - startedAt.current) / 1000) : undefined;
      // Brauzer uzoq yopiq turgan bo'lsa ham, sarflangan vaqt imtihon vaqtidan oshmaydi
      const durationSec = spent !== undefined && timeLimit ? Math.min(spent, timeLimit) : spent;
      let finalParts = cfg.parts;
      if (cfg.secure) {
        // Javoblar serverga yuboriladi; u tekshirib, to'g'ri javob va izohlarni qaytaradi
        gradingRef.current = true;
        setGrading(true);
        setGradeError(null);
        try {
          const res = await gradeFull(gradeItems(allQuestions.map((x) => x.q), answers, mode === "practice" ? sure : {}), { refId: cfg.refId, kind: cfg.kind, title: cfg.title, mode, durationSec }, cfg.skill,ask);
          finalParts = hydrateParts(cfg.parts, res.results, res.scripts);
          setParts(finalParts);
        } catch (e) {
          // Tekshirib bo'lmadi: test ochiq qoladi, javoblar saqlangan — o'quvchi qayta urinadi
          gradingRef.current = false;
          setGrading(false);
          setGradeError(e instanceof Error ? e.message : "Javoblarni tekshirib bo'lmadi.");
          if (auto) {
            autoRetry.current = true;
            setTimedOut(true);
          }
          return;
        }
        gradingRef.current = false;
        setGrading(false);
      }
      const final = calcResult(finalParts, answers, cfg.skill,bands);
      setPhase("review");
      // Imtihon rejimida avval "Test yakunlandi" ekrani, natija undan keyin
      if (mode === "exam") setEnded(auto ? "time" : "manual");
      else setShowSummary(true);
      removeDraft(cfg.refId);
      setReviewLeft(null);
      reviewEndsAt.current = null;
      setRevealedParts(new Set(cfg.parts.map((p) => p.id)));
      if (typeof speechSynthesis !== "undefined") speechSynthesis.cancel();
      addAttempt({
        kind: cfg.kind,
        refId: cfg.refId,
        title: cfg.title,
        mode,
        score: final.score,
        total,
        band: cfg.isMock ? final.band : undefined,
        byType: final.byType,
        responses:final.responses,
        answers:finalParts.flatMap(p=>p.groups.flatMap(g=>g.questions.map(q=>{
          const given=answers[q.id]?.trim()??"";
          return {id:q.id,type:g.type,given,correct:given?isCorrect(q,given):null,sure:mode==="practice"?sure[q.id]:undefined,elapsed:times.current[q.id]};
        }))),
        durationSec,
        wrong: final.wrong,
      });
    },
    [cfg, mode, total, allQuestions, answers, sure, timeLimit,ask,bands],
  );

  /** Mashq rejimi: bitta qismni tekshirish. Yopiq testda shu qism javoblari serverdan olinadi. */
  const revealPart = useCallback(
    async (p: RunnerPart) => {
      if (gradingRef.current) return;
      if (cfg.secure) {
        gradingRef.current = true;
        setGrading(true);
        setGradeError(null);
        try {
          const res = await gradeFull(gradeItems(p.groups.flatMap((g) => g.questions), answers, sure), undefined, cfg.skill,ask);
          setParts((cur) => hydrateParts(cur, res.results, res.scripts));
        } catch (e) {
          gradingRef.current = false;
          setGrading(false);
          return setGradeError(e instanceof Error ? e.message : "Javoblarni tekshirib bo'lmadi.");
        }
        gradingRef.current = false;
        setGrading(false);
      }
      setRevealedParts((s) => new Set(s).add(p.id));
    },
    [cfg.secure, cfg.skill, answers, sure,ask],
  );

  // ---------- Taymer (devor soati bo'yicha — tab fonda bo'lsa ham aniq) ----------
  const submitRef = useRef(submit);
  useEffect(() => {
    submitRef.current = submit;
  }, [submit]);

  useEffect(() => {
    if (phase !== "running") return;
    const t = setInterval(() => {
      const el = Math.floor((Date.now() - startedAt.current) / 1000);
      setElapsed(el);
      if (timeLimit && el >= timeLimit) return void (autoRetry.current || submitRef.current(true));
      if (timeLimit) {
        const left = timeLimit - el;
        if (left === 600) setTimeNote("10 daqiqa qoldi.");
        else if (left === 300) setTimeNote("5 daqiqa qoldi.");
        else if (left === 590 || left === 290) setTimeNote(null);
      }
      if (reviewEndsAt.current !== null) {
        const left = Math.ceil((reviewEndsAt.current - Date.now()) / 1000);
        if (left <= 0) return void (autoRetry.current || submitRef.current(true));
        setReviewLeft(left);
      }
    }, 500);
    return () => clearInterval(t);
  }, [phase, timeLimit]);

  const onAudioFinished = useCallback(() => {
    reviewEndsAt.current = Date.now() + 120_000;
    setReviewLeft(120);
  }, []);

  /** Izohni ochish: kerakli bo'limga o'tib, matndagi dalilga aylantirish. */
  const showExplainFor = useCallback(
    (n: number | null) => {
      setOpenExplain(n);
      if (n == null) return;
      const info = allQuestions.find((x) => x.q.number === n);
      if (info) setCurrent(cfg.parts.indexOf(info.part));
      setTimeout(() => {
        const el = [...(leftRef.current?.querySelectorAll<HTMLElement>("mark[data-evidence]") ?? [])].find((m) =>
          m.dataset.evidence!.split(",").includes(String(n)),
        );
        el?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 80);
    },
    [allQuestions, cfg.parts],
  );

  const start = () => {
    startedAt.current = Date.now();
    setPhase("running");
    setElapsed(0);
    if (mode === "exam") {
      guard.enterFullscreen();
      if (isListening) setTimeout(() => playerRef.current?.startExam(), 300);
    }
  };

  // Sahifa yangilansa yoki brauzer yopilsa: javoblar va vaqt tiklanadi. Vaqt tugagan bo'lsa, taymer o'zi topshiradi.
  // Listening imtihonida audio davom ettirilmaydi: javoblar tiklanadi va 2 daqiqalik tekshirish boshlanadi.
  useEffect(() => {
    let on = true;
    void Promise.resolve().then(() => {
      if (!on) return;
      const sv = loadDraft<Saved>(cfg.refId);
      if (!sv) return;
      setMode(sv.mode);
      setAnswers(sv.answers ?? {});
      times.current=sv.times??{};
      setSure(sv.sure ?? {});
      setFlagged(new Set(sv.flagged ?? []));
      setCurrent(Math.min(sv.current ?? 0, cfg.parts.length - 1));
      startedAt.current = sv.startedAt;
      setElapsed(Math.floor((Date.now() - sv.startedAt) / 1000));
      if (isListening && sv.mode === "exam") reviewEndsAt.current = sv.reviewEndsAt ?? Math.min(sv.startedAt+1800000,Date.now()+120000);
      setPhase("running");
    });
    return () => {
      on = false;
    };
    // faqat birinchi ochilishda
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cfg.refId]);
  useEffect(() => {
    if (phase !== "running") return;
    const sv: Saved = {times:times.current, sure, answers, flagged: [...flagged], startedAt: startedAt.current, mode, current, reviewEndsAt: reviewEndsAt.current };
    saveDraft(cfg.refId, sv);
  }, [phase, answers, sure, flagged, mode, current, reviewLeft, cfg.refId]);

  const setAnswer = useCallback((qid: string, v: string) => {
    times.current[qid]=Math.max(0,Math.floor((Date.now()-startedAt.current)/1000));
    setAnswers((a) => ({ ...a, [qid]: v }));
    // Javob o'zgarsa, ishonch qayta belgilanadi
    setSure((s) => {
      if (!(qid in s)) return s;
      const next = { ...s };
      delete next[qid];
      return next;
    });
  }, []);
  const toggleFlag = useCallback(
    (n: number) =>
      setFlagged((f) => {
        const s = new Set(f);
        if (s.has(n)) s.delete(n);
        else s.add(n);
        return s;
      }),
    [],
  );

  const goTo = (n: number) => {
    const info = allQuestions.find((x) => x.q.number === n);
    if (!info) return;
    const idx = cfg.parts.indexOf(info.part);
    setCurrent(idx);
    setTimeout(() => {
      const el = document.getElementById(`q-${n}`);
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
      (el?.querySelector("input,select") as HTMLElement | null)?.focus({ preventScroll: true });
    }, 50);
  };

  const part = cfg.parts[current];
  const partRevealed = phase === "review" || revealedParts.has(part.id);
  // Faqat mashq rejimida: javob berilgan, lekin ishonch belgilanmagan savollar
  const answeredIn = (p: RunnerPart) => p.groups.flatMap((g) => g.questions).filter((q) => answers[q.id]?.trim());
  const needsSure = (p: RunnerPart) => mode === "practice" && !revealedParts.has(p.id) && answeredIn(p).some((q) => sure[q.id] === undefined);
  const unsureParts = phase === "running" ? cfg.parts.filter(needsSure) : [];
  const canCheckPart = answeredIn(part).length > 0 && !needsSure(part);
  const marks: Mark[] = partRevealed
    ? partQuestions(part).map((q) => ({ text: q.evidence, n: q.number, active: q.number === openExplain }))
    : [];
  const context = partContext(part);

  // ============ INTRO ============
  if(request)return <><GuideVideo topic="intro-review"/><Reflection passage={cfg.parts.filter(p=>p.paragraphs).map(partContext).join("\n\n")} summary={mode==="exam"?request.score+"/"+total+" · Band "+bandFromRaw(isListening?"listening":"reading",request.score??0,total,bands):undefined} request={request} test={cfg.refId}/></>;
  if (phase === "intro") return <>{!cfg.isMock&&<GuideVideo topic="intro-practice"/>}<Intro cfg={cfg} mode={mode} setMode={setMode} total={total} onStart={() => (mode === "exam" && cfg.isMock ? setPhase("brief") : start())} /></>;
  if (phase === "brief")
    return (
      <ExamBriefing
        skill={isListening ? "listening" : "reading"}
        title={cfg.title}
        total={total}
        parts={cfg.parts.length}
        minutes={isListening ? 30 : Math.round((cfg.examTimeSec ?? 3600) / 60)}
        onStart={start}
        onBack={() => (flow.auto ? router.push(cfg.backHref) : setPhase("intro"))}
      />
    );
  if (ended)
    return (
      <div className="exam-ui exam-brief grid min-h-dvh place-items-center p-4">
        <div className="exam-panel w-full max-w-xl">
          <div className="exam-bar flex items-center justify-between gap-3 px-5 py-3">
            <span className="text-sm font-bold uppercase tracking-[0.18em]">{isListening ? "Listening" : "Reading"} · Imtihon</span>
            <ThemeToggle />
          </div>
          <div className="p-6 text-center sm:p-10">
            <h1 className="exam-h text-3xl">{ended === "time" ? "Vaqt tugadi" : flow.next ? `${isListening ? "Listening" : "Reading"} bo'limi yakunlandi` : "Test yakunlandi"}</h1>
            {flow.next ? (
              <>
                <p className="mx-auto mt-3 max-w-sm text-[15px] leading-relaxed">
                  {ended === "time" ? "Ajratilgan vaqt tugadi. " : ""}Javoblaringiz saqlandi. Haqiqiy imtihondagidek, natijalar barcha bo&apos;limlar tugagach ko&apos;rsatiladi.
                </p>
                <Link href={flow.next} className="exam-btn mt-7 px-7 py-3 text-base">
                  {flow.nextLabel ? `Keyingi bo'lim: ${flow.nextLabel}` : "Natijalarni ko'rish"} <ArrowRight className="h-5 w-5" />
                </Link>
              </>
            ) : (
              <>
            <p className="mx-auto mt-3 max-w-sm text-[15px] leading-relaxed">
              {ended === "time" ? "Ajratilgan vaqt tugadi. " : ""}Barcha javoblaringiz saqlandi. Endi natijangizni va har bir xatoning izohini ko&apos;rishingiz mumkin.
            </p>
            <button
              onClick={() => {
                setEnded(null);
                setShowSummary(true);
              }}
              className="exam-btn mt-7 px-7 py-3 text-base"
            >
              Natijani ko&apos;rish <ArrowRight className="h-5 w-5" />
            </button>
              </>
            )}
          </div>
        </div>
      </div>
    );

  // Imtihon taymeri haqiqiy imtihondagidek: daqiqalarda, oxirgi daqiqada soniyalarda
  const examClock =
    reviewLeft !== null
      ? `Tekshirish: ${fmtTime(reviewLeft)}`
      : timeLeft !== undefined
        ? timeLeft > 60
          ? `${Math.ceil(timeLeft / 60)} daqiqa qoldi`
          : `${Math.max(timeLeft, 0)} soniya qoldi`
        : "Audio davom etmoqda";
  const activeInfo = activeQ != null ? allQuestions.find((x) => x.q.number === activeQ) : undefined;
  const step = (d: 1 | -1) => {
    const base = activeQ ?? partQuestions(cfg.parts[current])[0]?.number ?? 1;
    const idx = allQuestions.findIndex((x) => x.q.number === base);
    const nx = allQuestions[Math.min(Math.max(idx + d, 0), allQuestions.length - 1)];
    if (nx) {
      setActiveQ(nx.q.number);
      goTo(nx.q.number);
    }
  };

  const unanswered = total - Object.values(answers).filter((v) => v?.trim()).length;
  const emptyPractice = mode === "practice" && unanswered === total;
  const showTranscript = isListening && (phase === "review" || (mode === "practice" && partRevealed));
  const twoPane = !isListening || showTranscript;

  return (
    <div className={cn("flex h-dvh flex-col", exam && "no-select exam-ui")}>
      {/* ---------- Imtihon paneli: nomzod, taymer, sozlamalar (kompyuter imtihonidagi kabi) ---------- */}
      {exam && (
        <header className="exam-bar flex h-12 shrink-0 items-center gap-3 px-3 sm:px-5">
          <div className="min-w-0 flex-1 truncate text-[13px] font-semibold">
            <span className="font-extrabold uppercase tracking-wider">{isListening ? "Listening" : "Reading"}</span>
            <span className="mx-2 opacity-50">|</span>
            <span className="hidden sm:inline">{candidate.name}</span>
            {candidate.no && <span className="hidden opacity-80 sm:inline"> — {candidate.no}</span>}
          </div>
          <button
            type="button"
            onClick={() => setHideTimer((h) => !h)}
            title={hideTimer ? "Vaqtni ko'rsatish" : "Vaqtni yashirish"}
            className={cn("exam-clock flex shrink-0 items-center gap-2 whitespace-nowrap px-3 py-1 text-sm font-bold tabular-nums", timeLeft !== undefined && timeLeft <= 300 && "is-low")}
          >
            <Clock className="h-4 w-4" />
            {hideTimer ? "Vaqtni ko'rsatish" : examClock}
          </button>
          <div className="flex flex-1 items-center justify-end gap-1.5">
            <ThemeToggle />
            <div className="hidden items-center sm:flex" role="group" aria-label="Matn o'lchami">
              {[1, 1.15, 1.3].map((z, k) => (
                <button key={z} type="button" onClick={() => setZoom(z)} aria-pressed={zoom === z} aria-label={`Matn o'lchami ${k + 1}`} className={cn("exam-tool grid h-8 w-8 place-items-center font-bold", zoom === z && "is-on")} style={{ fontSize: 12 + k * 3 }}>
                  A
                </button>
              ))}
            </div>
            <button onClick={() => setConfirmSubmit(true)} className="exam-tool whitespace-nowrap px-3 py-1.5 text-[13px] font-bold">
              Yakunlash
            </button>
          </div>
        </header>
      )}
      {exam && timeNote && (
        <div role="status" className="exam-note flex items-center gap-2 px-4 py-2 text-sm font-bold">
          <Clock className="h-4 w-4" /> {timeNote}
          <button onClick={() => setTimeNote(null)} aria-label="Yopish" className="ml-auto">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
      {/* ---------- Header (mashq va tahlil) ---------- */}
      {mode==="practice"&&phase==="running"&&cfg.kind==="reading-drill"&&part.groups[0]&&<GuideVideo key={part.id} topic={part.groups[0].type}/>}
      <header className={cn("glass m-3 mb-0 flex h-14 shrink-0 items-center gap-3 rounded-full px-4", exam && "hidden")}>
        {exam ? (
          <div className="flex items-center gap-1.5 text-xs font-semibold text-red-600">
            <Lock className="h-4 w-4" /> IMTIHON
          </div>
        ) : (
          <Link href={cfg.backHref} aria-label="Orqaga" className="btn-ghost btn-sm">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        )}
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold">{cfg.title}</div>
          <div className="text-[11px] text-ink-500">
            {mode === "exam" ? "Imtihon rejimi" : "Mashq rejimi"} · {total} savol
          </div>
        </div>
        <div className="mx-auto flex items-center gap-2">
          {mode==="practice"&&!cfg.isMock&&<Notebook source={cfg.refId}/>}
          <span className="hidden sm:block"><ThemeToggle /></span>
          {phase === "running" && (
            <div
              className={cn(
                "flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 font-mono text-sm font-semibold tabular-nums",
                timeLeft !== undefined && timeLeft < 600 ? "bg-red-50 text-red-600" : "bg-ink-100 text-ink-800",
              )}
            >
              <Clock className="h-4 w-4" />
              {reviewLeft !== null
                ? `Tekshirish: ${fmtTime(reviewLeft)}`
                : timeLeft !== undefined
                  ? timeLeft===0&&!timeLimit?"Vaqt tugadi":`${fmtTime(timeLeft)} qoldi`
                  : isListening && mode === "exam"
                    ? "Audio davom etmoqda"
                    : fmtTime(elapsed)}
            </div>
          )}
          {phase === "review" && (
            <button onClick={() => setShowSummary(true)} className="chip bg-brand-50 py-1.5 text-sm text-brand-700">
              <Trophy className="h-4 w-4" /> {result.score}/{total}
              {cfg.isMock && ` · Band ${formatBand(result.band)}`}
            </button>
          )}
        </div>
        <div className="flex items-center gap-2">
          {phase === "running" && mode === "practice" && !revealedParts.has(part.id) && (
            <button
              disabled={grading || !canCheckPart}
              onClick={() => void (cfg.parts.length===1?submit():revealPart(part))}
              className="btn-secondary btn-sm hidden sm:inline-flex"
            >
              <CheckCheck className="h-4 w-4" /> {part.label}ni tekshirish
            </button>
          )}
          {phase === "running" && (
            <button onClick={() => setConfirmSubmit(true)} className="btn-primary btn-sm">
              Yakunlash
            </button>
          )}
          {phase === "review" && (
            <Link href="/study" className="btn-secondary btn-sm">
              Rejaga qaytish
            </Link>
          )}
        </div>
      </header>

      {guard.warning && exam && (
        <div className="flex items-center gap-3 bg-red-600 px-4 py-2 text-sm text-white">
          <ShieldAlert className="h-4 w-4 shrink-0" /> {guard.warning}
          <button onClick={guard.dismissWarning} className="ml-auto">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
      {exam && !guard.isFullscreen && (
        <div className="flex items-center gap-3 bg-amber-100 px-4 py-2 text-sm text-amber-900">
          <ShieldAlert className="h-4 w-4" /> Imtihon to&apos;liq ekranda o&apos;tkaziladi.
          <button onClick={guard.enterFullscreen} className="ml-auto rounded-md bg-amber-900 px-2 py-0.5 font-semibold text-white">
            To&apos;liq ekranga qaytish
          </button>
        </div>
      )}

      {grading && (
        <div role="status" className="flex items-center gap-2 bg-ink-900 px-4 py-2 text-sm font-bold text-white">
          <span className="loader-bar h-1.5 w-24 overflow-hidden rounded-full bg-white/25" /> Javoblar tekshirilmoqda…
        </div>
      )}
      {gradeError && (
        <div role="alert" className="flex flex-wrap items-center gap-3 bg-red-600 px-4 py-2 text-sm text-white">
          <ShieldAlert className="h-4 w-4 shrink-0" /> <span className="min-w-0 flex-1">{gradeError}</span>
          {timedOut && (
            <button onClick={() => void submit(true)} className="rounded-md bg-white px-3 py-1 font-bold text-red-700">
              Qayta yuborish
            </button>
          )}
          <button onClick={() => setGradeError(null)} aria-label="Yopish">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
      {/* ---------- Asosiy qism ---------- */}
      <div className={cn("exam-main grid min-h-0 flex-1 gap-3 p-3", twoPane ? "max-lg:grid-rows-2 lg:grid-cols-2" : "grid-cols-1")} style={exam && zoom !== 1 ? ({ "--exam-zoom": zoom } as React.CSSProperties) : undefined}>
        {twoPane && (
          <div ref={leftRef} className="glass min-h-0 overflow-y-auto rounded-3xl !bg-[var(--glass-strong)]">
            <div className="mx-auto max-w-3xl px-4 py-3 lg:py-6 sm:px-8">
              {isListening && <ListeningHeader part={part} />}
              {!isListening && (
                <>
                  <div className="mb-1 text-xs font-semibold uppercase tracking-wider text-reading">{part.label}</div>
                  <h2 className="plain-heading mb-3 break-words text-lg lg:text-3xl text-ink-900">{part.title}</h2>
                </>
              )}
              {phase === "review" && part.videoUrl && (
                <button onClick={() => setShowVideo(true)} className="mb-5 flex w-full items-center gap-3 rounded-xl border border-sky-200 bg-sky-50 p-3 text-left text-sm hover:bg-sky-100">
                  <Video className="h-5 w-5 text-sky-600" />
                  <div>
                    <div className="font-semibold text-sky-900">Video tushuntirish</div>
                    <div className="text-xs text-sky-700">Ustozning ushbu passage bo&apos;yicha video tahlili</div>
                  </div>
                  <PlayCircle className="ml-auto h-6 w-6 text-sky-600" />
                </button>
              )}
              <div className={cn("passage", !isListening && "")}>
                {part.paragraphs?.map((para, i) => (
                  <p key={i}>
                    {para.label && <span className="mr-2 font-sans font-bold text-ink-900">{para.label}</span>}
                    <TextWithMarks text={para.text} marks={marks} />
                  </p>
                ))}
                {showTranscript &&
                  part.listening?.script.map((l, i) => (
                    <div key={i} className="mb-3 font-sans text-[15px] leading-relaxed">
                      <span className="mr-2 text-xs font-bold uppercase tracking-wide text-violet-600">{l.speaker}</span>
                      <TextWithMarks text={l.text} marks={marks} />
                    </div>
                  ))}
              </div>
              {!exam&&<SelectionTools containerRef={leftRef} allowLookup={!exam} source={`${cfg.skill === "reading" ? "Reading" : "Listening"}: ${part.title}`} />}
            </div>
          </div>
        )}

        <div className="glass min-h-0 overflow-y-auto rounded-3xl !bg-[var(--glass-strong)]">
          <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6">
            {isListening && phase === "running" && (
              <div className="sticky top-0 z-10 -mx-1 mb-5 rounded-2xl bg-white px-1 pb-2 pt-1">
                <ListeningPlayer
                  ref={playerRef}
                  parts={cfg.parts}
                  mode={mode}
                  current={current}
                  onPartChange={setCurrent}
                  onFinished={onAudioFinished}
                  commonAudio={cfg.commonAudioUrl}
                />
              </div>
            )}
            {isListening && !twoPane && <ListeningHeader part={part} />}
            {part.groups.map((g) => (
              <QuestionGroupView
                key={g.id}
                group={g}
                confidence={mode === "practice" && phase === "running" && !partRevealed ? {
                  sure,
                  onPick: (id, value) => setSure(prev => ({ ...prev, [id]: value })),
                } : undefined}
                answers={answers}
                setAnswer={setAnswer}
                revealed={partRevealed}
                locked={partRevealed}
                flagged={flagged}
                toggleFlag={toggleFlag}
                openExplain={openExplain}
                setOpenExplain={showExplainFor}
                skill={cfg.skill}
                context={context}
                showExplain={phase === "review" || mode === "practice"}
                onFocusQuestion={setActiveQ}
              />
            ))}
            {phase === "running" && mode === "practice" && !revealedParts.has(part.id) && (
              <button disabled={grading || !canCheckPart}
              onClick={() => void (cfg.parts.length===1?submit():revealPart(part))} className="btn-primary w-full">
                <CheckCheck className="h-4 w-4" /> Javoblarni tekshirish
              </button>
            )}
            {current < cfg.parts.length - 1 && (phase === "review" || mode === "practice") && (
              <button onClick={() => setCurrent(current + 1)} className="btn-secondary mt-3 w-full">
                Keyingi: {cfg.parts[current + 1].label} →
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ---------- Navigator (pastki panel, CD-IELTS kabi) ---------- */}
      <footer className={cn("glass m-3 mt-0 flex shrink-0 items-center gap-2 rounded-3xl px-3 py-2", exam && "exam-nav")}>
        {exam && activeInfo && (
          <label className="hidden shrink-0 cursor-pointer items-center gap-2 pr-2 text-[13px] font-bold sm:flex">
            <input type="checkbox" checked={flagged.has(activeInfo.q.number)} onChange={() => toggleFlag(activeInfo.q.number)} className="h-4 w-4" />
            Belgilash
          </label>
        )}
        <div className="flex min-w-0 flex-1 items-center gap-2 overflow-x-auto">
          {cfg.parts.map((p, i) => {
            const qs = partQuestions(p);
            const done = qs.filter((q) => answers[q.id]?.trim()).length;
            const isCur = i === current;
            const canSwitch = !(isListening && exam) || Boolean(cfg.commonAudioUrl); // listening exam: audio bo'limni boshqaradi (umumiy audioda o'quvchi o'zi o'tadi)
            return (
              <div key={p.id} className={cn("flex shrink-0 items-center gap-1.5 rounded-xl px-2 py-1", isCur ? "bg-ink-900/[0.06]" : "")}>
                <button
                  onClick={() => setCurrent(i)}
                  className={cn("whitespace-nowrap px-1 text-xs font-bold", isCur ? "text-ink-900" : "text-ink-500 hover:text-ink-800")}
                  title={canSwitch ? "" : "Audio bilan birga avtomatik o'tadi"}
                >
                  {p.label}
                </button>
                {isCur ? (
                  <div className="flex gap-1">
                    {qs.map((q) => {
                      const ans = !!answers[q.id]?.trim();
                      const rev = partRevealed;
                      const ok = rev && isCorrect(q, answers[q.id]);
                      return (
                        <button
                          key={q.id}
                          onClick={() => goTo(q.number)}
                          className={cn(
                            "relative h-8 min-w-8 rounded-md border px-1 text-xs font-semibold transition",
                            rev
                              ? ok
                                ? "border-emerald-500 bg-emerald-500 text-white"
                                : "border-red-400 bg-red-50 text-red-600"
                              : ans
                                ? "border-ink-800 bg-ink-800 text-white"
                                : "border-ink-300 bg-white text-ink-700 hover:border-ink-500",
                            activeQ === q.number && "ring-2 ring-brand-400 ring-offset-1",
                          )}
                        >
                          {q.number}
                          {flagged.has(q.number) && !rev && <Flag className="absolute -right-1 -top-1.5 h-3 w-3 fill-yellow-400 text-yellow-500" />}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <span className="text-[11px] text-ink-500">
                    {done}/{qs.length}
                  </span>
                )}
              </div>
            );
          })}
        </div>
        {exam && (
          <div className="flex shrink-0 gap-1.5 pl-1">
            <button type="button" onClick={() => step(-1)} aria-label="Oldingi savol" className="exam-arrow grid h-10 w-10 place-items-center">
              <ArrowLeft className="h-5 w-5" />
            </button>
            <button type="button" onClick={() => step(1)} aria-label="Keyingi savol" className="exam-arrow grid h-10 w-10 place-items-center">
              <ArrowRight className="h-5 w-5" />
            </button>
          </div>
        )}
      </footer>

      {/* ---------- Modallar ---------- */}
      {confirmSubmit && (
        <Modal onClose={() => setConfirmSubmit(false)}>
          <div className="text-lg font-bold">Testni yakunlaysizmi?</div>
          <p className="mt-2 text-sm text-ink-600">
            {unanswered > 0 ? (
              <>
                <b className="text-red-600">{unanswered} ta savol</b> javobsiz qoldi.{" "}
              </>
            ) : (
              "Barcha savollarga javob berdingiz. "
            )}
            Yakunlagandan so&apos;ng javoblarni o&apos;zgartirib bo&apos;lmaydi.
          </p>
          {emptyPractice && <p className="mt-2 text-sm text-red-600">Kamida bitta javob kiriting va ishonch belgisini tanlang.</p>}
          {unsureParts.length > 0 && <p className="mt-2 text-sm text-red-600">Avval ishonch belgisini qo&apos;ying: {unsureParts.map((x) => x.label).join(", ")}</p>}
          {flagged.size > 0 && <p className="mt-2 text-sm text-amber-700">Belgilangan savollar: {[...flagged].sort((a, b) => a - b).join(", ")}</p>}
          <div className="mt-5 flex justify-end gap-2">
            <button onClick={() => setConfirmSubmit(false)} className="btn-secondary">
              Davom etish
            </button>
            <button disabled={emptyPractice || unsureParts.length > 0} onClick={() => void submit()} className="btn-primary">
              Ha, yakunlash
            </button>
          </div>
        </Modal>
      )}

      {showSummary && (
        <Summary
          cfg={cfg}
          mode={mode}
          result={result}
          total={total}
          elapsed={elapsed}
          violations={mode === "exam" ? guard.violations : 0}
          onClose={() => setShowSummary(false)}
        />
      )}

      {showVideo && part.videoUrl && (
        <Modal onClose={() => setShowVideo(false)} wide>
          <div className="aspect-video overflow-hidden rounded-xl bg-black">
            {isVideoFile(part.videoUrl) ? (
              <video src={part.videoUrl} controls className="h-full w-full" />
            ) : (
              <iframe src={toEmbed(part.videoUrl)} className="h-full w-full" allowFullScreen title="Video tushuntirish" />
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}

function ListeningHeader({ part }: { part: RunnerPart }) {
  return (
    <div className="mb-5">
      <div className="text-xs font-semibold uppercase tracking-wider text-listening">{part.label}</div>
      <h2 className="text-xl font-bold text-ink-900">{part.title}</h2>
      {part.listening && <p className="mt-1 text-sm text-ink-600">{part.listening.context}</p>}
    </div>
  );
}

function Modal({ children, onClose, wide }: { children: React.ReactNode; onClose: () => void; wide?: boolean }) {
  return (
    <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4" onClick={onClose}>
      <div className={cn("card max-h-[92vh] w-full overflow-y-auto p-6 animate-fade-up", wide ? "max-w-4xl" : "max-w-lg")} onClick={(e) => e.stopPropagation()}>
        {children}
      </div>
    </div>
  );
}

// ================= Intro =================
function Intro({
  cfg,
  mode,
  setMode,
  total,
  onStart,
}: {
  cfg: RunnerConfig;
  mode: Mode;
  setMode: (m: Mode) => void;
  total: number;
  onStart: () => void;
}) {
  const isListening = cfg.skill === "listening";
  return (
    <div className="min-h-screen px-4 py-10">
      <div className="mx-auto max-w-3xl">
        <Link href={cfg.backHref} className="btn-ghost btn-sm mb-6 -ml-2">
          <ArrowLeft className="h-4 w-4" /> Orqaga
        </Link>
        <div className="card p-6 sm:p-8">
          <div className={cn("text-xs font-semibold uppercase tracking-wider", isListening ? "text-listening" : "text-reading")}>
            {isListening ? "Listening" : "Reading"} {cfg.isMock ? "· Mock test" : ""}
          </div>
          <h1 className="mt-1 text-2xl font-bold sm:text-3xl">{cfg.title}</h1>
          <div className="mt-4 flex flex-wrap gap-2 text-sm">
            <span className="chip bg-ink-100 text-ink-700">
              <FileText className="h-3.5 w-3.5" /> {total} savol
            </span>
            <span className="chip bg-ink-100 text-ink-700">
              <GraduationCap className="h-3.5 w-3.5" /> {cfg.parts.length} {isListening ? "bo'lim" : "passage"}
            </span>
            {cfg.isMock && (
              <span className="chip bg-ink-100 text-ink-700">
                <Clock className="h-3.5 w-3.5" /> {isListening ? "~30 daqiqa + 2 daqiqa tekshirish" : "60 daqiqa"}
              </span>
            )}
          </div>

          {cfg.strategy && (
            <div className="mt-6 rounded-3xl border border-brand-500/20 bg-brand-500/[0.07] p-5">
              <div className="mb-2 flex items-center gap-2 font-bold text-ink-900">
                <Target className="h-4 w-4" /> Strategiya
              </div>
              <ol className="list-decimal space-y-1.5 pl-5 text-sm text-ink-700">
                {cfg.strategy.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ol>
            </div>
          )}

          {cfg.isMock && (
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <ModeCard
                active={mode === "exam"}
                onClick={() => setMode("exam")}
                title="Imtihon rejimi"
                icon={<Lock className="h-5 w-5" />}
                points={[
                  isListening ? "Audio faqat bir marta, to'xtatib bo'lmaydi" : "60 daqiqa, vaqt tugasa avtomatik topshiriladi",
                  "Javoblar faqat oxirida ko'rsatiladi",
                  "To'liq ekran, boshqa oynaga o'tish qayd etiladi",
                  "Lug'at va AI yordami o'chirilgan",
                ]}
              />
              <ModeCard
                active={mode === "practice"}
                onClick={() => setMode("practice")}
                title="Mashq rejimi"
                icon={<GraduationCap className="h-5 w-5" />}
                points={[
                  "Vaqt cheklovi yo'q",
                  "Har bo'limni alohida tekshirish",
                  "AI ustoz izohlari va lug'at yoqilgan",
                  isListening ? "Audioni to'xtatish, qayta eshitish, skript" : "Matnni belgilash va so'zlarni saqlash",
                ]}
              />
            </div>
          )}

          {mode === "exam" && cfg.isMock && (
            <div className="mt-5 flex gap-3 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">
              <ShieldAlert className="h-5 w-5 shrink-0" />
              <div>Imtihon boshlangandan so&apos;ng uni to&apos;xtatib bo&apos;lmaydi. Tinch joyda, {isListening ? "quloqchin bilan, " : ""}vaqtingiz yetarli bo&apos;lganda boshlang.</div>
            </div>
          )}
          {isListening && (
            <p className="mt-4 text-xs text-ink-500">Ovoz balandligini oldindan sozlang. Audio tugmani bosganingizdan so&apos;ng boshlanadi.</p>
          )}

          <button onClick={onStart} className="btn-primary mt-6 w-full py-3 text-base">
            <PlayCircle className="h-5 w-5" /> Boshlash
          </button>
        </div>
      </div>
    </div>
  );
}

function ModeCard({ active, onClick, title, icon, points }: { active: boolean; onClick: () => void; title: string; icon: React.ReactNode; points: string[] }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "rounded-2xl border-2 p-4 text-left transition",
        active ? "border-ink-900 bg-white shadow-md" : "border-ink-900/10 bg-white/40 hover:bg-white/70",
      )}
    >
      <div className={cn("mb-2 flex items-center gap-2 font-semibold", "text-ink-900")}>
        {icon} {title}
      </div>
      <ul className="space-y-1 text-sm text-ink-600">
        {points.map((p) => (
          <li key={p}>• {p}</li>
        ))}
      </ul>
    </button>
  );
}

// ================= Natija oynasi =================
function Summary({
  cfg,
  mode,
  result,
  total,
  elapsed,
  violations,
  onClose,
}: {
  cfg: RunnerConfig;
  mode: Mode;
  result: { score: number; band: number; byType: Record<string, { correct: number; total: number }>; byPart: { label: string; correct: number; total: number }[]; wrong: ReviewInput["wrong"] };
  total: number;
  elapsed: number;
  violations: number;
  onClose: () => void;
}) {
  const pct = Math.round((result.score / Math.max(total, 1)) * 100);
  const weakest = Object.entries(result.byType)
    .map(([t, v]) => ({ t, pct: v.correct / v.total, ...v }))
    .sort((a, b) => a.pct - b.pct);
  return (
    <Modal onClose={onClose}>
      <div className="text-center">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-amber-400/40">
          <Trophy className="h-7 w-7" />
        </div>
        <div className="mt-3 text-sm text-ink-500">{cfg.title}</div>
        {cfg.isMock ? (
          <>
            <div className="mt-1 num text-7xl num text-ink-900">{formatBand(result.band)}</div>
            <div className="text-sm text-ink-500">Taxminiy band · {result.score}/{total} to&apos;g&apos;ri</div>
          </>
        ) : (
          <div className="mt-1 text-4xl font-semibold text-ink-900">
            {result.score}/{total} <span className="text-lg font-semibold text-ink-500">({pct}%)</span>
          </div>
        )}
        <div className="mt-1 text-xs text-ink-400">
          Sarflangan vaqt: {fmtTime(elapsed)} · {mode === "exam" ? "Imtihon rejimi" : "Mashq rejimi"}
        </div>
      </div>
      {cfg.parts.length > 1 && (
        <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {result.byPart.map((p) => (
            <div key={p.label} className="rounded-xl bg-ink-50 p-2.5 text-center">
              <div className="text-[11px] text-ink-500">{p.label}</div>
              <div className="font-bold">
                {p.correct}/{p.total}
              </div>
            </div>
          ))}
        </div>
      )}
      <div className="mt-5">
        <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-500">Savol turlari bo&apos;yicha</div>
        <div className="space-y-2">
          {weakest.map((w) => (
            <div key={w.t} className="text-sm">
              <div className="flex justify-between">
                <span>{QUESTION_TYPE_LABELS[w.t] ?? w.t}</span>
                <span className="font-semibold">
                  {w.correct}/{w.total}
                </span>
              </div>
              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-ink-100">
                <div className={cn("h-full", w.pct >= 0.75 ? "bg-emerald-500" : w.pct >= 0.5 ? "bg-amber-400" : "bg-red-400")} style={{ width: `${w.pct * 100}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>
      {weakest[0] && weakest[0].pct < 0.7 && (
        <div className="mt-4 rounded-xl bg-brand-50 p-3 text-sm text-brand-900">
          Tavsiya: <b>{QUESTION_TYPE_LABELS[weakest[0].t]}</b> savollarini &quot;Savol turlari&quot; bo&apos;limida alohida mashq qiling.
        </div>
      )}
      <VideoAdvice topics={weakest.filter((w) => w.pct < 0.7).slice(0, 2).map((w) => w.t)} />
      <AiReview
        input={{
          exam: "ielts", title: cfg.title, wrong: result.wrong,
          score: `${result.score}/${total}${cfg.isMock ? ` (Band ${formatBand(result.band)})` : ""}`,
          byType: weakest.map((w) => ({ type: QUESTION_TYPE_LABELS[w.t] ?? w.t, correct: w.correct, total: w.total })),
        }}
      />
      {violations > 0 && (
        <div className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-700">
          Imtihon vaqtida {violations} marta boshqa oynaga o&apos;tildi yoki to&apos;liq ekrandan chiqildi.
        </div>
      )}
      <button onClick={onClose} className="btn-primary mt-5 w-full">
        Javoblar va izohlarni ko&apos;rish
      </button>
    </Modal>
  );
}

export type { Question, QuestionGroup };
