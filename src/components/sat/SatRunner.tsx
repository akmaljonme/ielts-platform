"use client";
import { AiReview, type ReviewInput } from "../AiReview";
import { ThemeToggle } from "../ThemeToggle";
import { VideoAdvice } from "../VideoLessons";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft, ArrowRight, Bookmark, Calculator, Check, ChevronUp, Clock, Coffee, Eye, EyeOff, FileText, Loader2, Lock,
  MessageSquareText, PlayCircle, ShieldAlert, Sigma, Strikethrough, Target, X, GraduationCap,
} from "lucide-react";
import type { SatModule, SatQuestion } from "@/content/sat/types";
import { isSatCorrect, sectionScore } from "@/lib/sat";
import { gradeRemote, hydrateSat, satGradeItems, satIsSecure } from "@/lib/grade";
import { addAttempt, type Attempt } from "@/lib/storage";
import { cn, fmtTime } from "@/lib/utils";
import { Markdown } from "../Markdown";
import { useAIStream } from "../useAIStream";
import { SAT_DOMAIN_LABELS } from "../skills";
import { SelectionTools } from "../runner/SelectionTools";
import { useCandidate } from "../runner/ExamBriefing";
import { useExamGuard } from "../runner/useExamGuard";
import { SaveButton } from "../SaveButton";
import { MathText } from "./MathText";

export interface SatRunnerConfig {
  kind: Extract<Attempt["kind"], "sat-drill" | "sat-module" | "sat-mock">;
  refId: string;
  title: string;
  modules: SatModule[];
  backHref: string;
  strategy?: string[];
}

type Phase = "intro" | "running" | "check" | "break" | "review";
type Mode = "exam" | "practice";
const BREAK_SEC = 10 * 60;

/** Natija: ball, bo'limlar va yo'nalishlar bo'yicha, xatolar ro'yxati */
function calcSat(modules: SatModule[], answers: Record<string, string>) {
  const all = modules.flatMap((m) => m.questions);
  const sec = { rw: { c: 0, t: 0 }, math: { c: 0, t: 0 } };
  const byType: Record<string, { correct: number; total: number }> = {};
  let score = 0;
  const wrong: ReviewInput["wrong"] = [];
  all.forEach((qq, i) => {
    const ok = isSatCorrect(qq, answers[qq.id]);
    if (!ok) wrong.push({ n: i + 1, type: SAT_DOMAIN_LABELS[qq.domain] ?? qq.domain, prompt: qq.prompt, yours: answers[qq.id]?.trim() ?? "", correct: qq.kind === "choice" ? `${qq.answer[0]}) ${qq.options?.find((o) => o.value === qq.answer[0])?.label ?? ""}` : qq.answer.join(" / ") });
    sec[qq.section].t++;
    byType[qq.domain] ??= { correct: 0, total: 0 };
    byType[qq.domain].total++;
    if (ok) {
      score++;
      sec[qq.section].c++;
      byType[qq.domain].correct++;
    }
  });
  const rw = sec.rw.t ? sectionScore(sec.rw.c, sec.rw.t) : undefined;
  const math = sec.math.t ? sectionScore(sec.math.c, sec.math.t) : undefined;
  return { score, sec, byType, rw, math, wrong, total: (rw ?? 0) + (math ?? 0) };
}

export function SatRunner(base: SatRunnerConfig) {
  // Yopiq testda javoblar serverdan tekshiruvdan keyin keladi va shu yerga joylanadi
  const [modules, setModules] = useState(base.modules);
  const cfg = useMemo(() => ({ ...base, modules }), [base, modules]);
  const [secure] = useState(() => satIsSecure(base.modules));
  const [grading, setGrading] = useState(false);
  const [gradeError, setGradeError] = useState<string | null>(null);
  const gradingRef = useRef(false);
  const isDrill = cfg.kind === "sat-drill";
  const isMock = cfg.kind === "sat-mock";
  const [phase, setPhase] = useState<Phase>("intro");
  const [mode, setMode] = useState<Mode>(isDrill ? "practice" : "exam");
  const [mi, setMi] = useState(0);
  const [qi, setQi] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [marked, setMarked] = useState<Set<string>>(new Set());
  const [eliminated, setEliminated] = useState<Record<string, string[]>>({});
  const [checked, setChecked] = useState<Set<string>>(new Set());
  const [elimMode, setElimMode] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const [hideTimer, setHideTimer] = useState(false);
  const [left, setLeft] = useState(0); // modul yoki tanaffusda qolgan soniya
  const [elapsed, setElapsed] = useState(0);
  const [tool, setTool] = useState<"calc" | "ref" | null>(null);
  const [showSummary, setShowSummary] = useState(false);
  const endsAt = useRef(0);
  const startedAt = useRef(0);
  const passageRef = useRef<HTMLDivElement>(null);

  const exam = mode === "exam" && (phase === "running" || phase === "check");
  const guard = useExamGuard(exam);
  const candidate = useCandidate();
  const mod = cfg.modules[mi];
  const q = mod.questions[qi];
  const all = useMemo(() => cfg.modules.flatMap((m) => m.questions.map((qq) => ({ q: qq, m }))), [cfg.modules]);
  const total = all.length;

  // ---------- Natija ----------
  const result = useMemo(() => calcSat(cfg.modules, answers), [cfg.modules, answers]);

  const finish = useCallback(async () => {
    if (gradingRef.current) return;
    const durationSec = startedAt.current ? Math.round((Date.now() - startedAt.current) / 1000) : undefined;
    let finalModules = cfg.modules;
    if (secure) {
      // Javoblar serverga yuboriladi; u tekshirib, to'g'ri javob va yechimlarni qaytaradi
      gradingRef.current = true;
      setGrading(true);
      setGradeError(null);
      try {
        const res = await gradeRemote(satGradeItems(cfg.modules.flatMap((m) => m.questions), answers), { refId: cfg.refId, kind: cfg.kind, title: cfg.title, mode, durationSec });
        finalModules = hydrateSat(cfg.modules, res);
        setModules(finalModules);
      } catch (e) {
        // Tekshirib bo'lmadi: test ochiq qoladi, javoblar saqlangan — "Tekshirish" ekranidan qayta yuboriladi
        gradingRef.current = false;
        setGrading(false);
        setGradeError(e instanceof Error ? e.message : "Javoblarni tekshirib bo'lmadi.");
        setPhase("check");
        // Vaqt tugagan bo'lsa, taymer har yarim soniyada qayta urinmasin — keyingi avtomatik urinish 20 soniyadan so'ng
        if (endsAt.current <= Date.now()) endsAt.current = Date.now() + 20_000;
        return;
      }
      gradingRef.current = false;
      setGrading(false);
    }
    const final = calcSat(finalModules, answers);
    setPhase("review");
    setShowSummary(true);
    setMi(0);
    setQi(0);
    setTool(null);
    addAttempt({
      kind: cfg.kind,
      refId: cfg.refId,
      title: cfg.title,
      mode,
      score: final.score,
      total,
      satScore: isDrill ? undefined : final.total,
      satSections: isDrill ? undefined : { rw: final.rw, math: final.math },
      byType: final.byType,
      durationSec,
      wrong: final.wrong,
    });
  }, [cfg, mode, total, isDrill, secure, answers]);

  /** Mashq rejimi: bitta savolni tekshirish. Yopiq testda shu savolning javobi serverdan olinadi. */
  const checkOne = useCallback(
    async (qq: SatQuestion) => {
      if (gradingRef.current) return;
      if (secure) {
        gradingRef.current = true;
        setGrading(true);
        setGradeError(null);
        try {
          const res = await gradeRemote(satGradeItems([qq], answers));
          setModules((cur) => hydrateSat(cur, res));
        } catch (e) {
          gradingRef.current = false;
          setGrading(false);
          return setGradeError(e instanceof Error ? e.message : "Javobni tekshirib bo'lmadi.");
        }
        gradingRef.current = false;
        setGrading(false);
      }
      setChecked((s) => new Set(s).add(qq.id));
    },
    [secure, answers],
  );

  const startModule = useCallback(
    (index: number) => {
      setMi(index);
      setQi(0);
      setPhase("running");
      setNavOpen(false);
      endsAt.current = Date.now() + cfg.modules[index].minutes * 60_000;
      setLeft(cfg.modules[index].minutes * 60);
    },
    [cfg.modules],
  );

  /** Modulni yopish: keyingi modul, tanaffus yoki yakun. */
  const closeModule = useCallback(() => {
    const next = mi + 1;
    if (next >= cfg.modules.length) return finish();
    if (mode === "exam" && cfg.modules[next].section !== mod.section) {
      setPhase("break");
      endsAt.current = Date.now() + BREAK_SEC * 1000;
      setLeft(BREAK_SEC);
      return;
    }
    startModule(next);
  }, [mi, cfg.modules, mode, mod.section, finish, startModule]);

  const closeRef = useRef(closeModule);
  const startRef = useRef(startModule);
  useEffect(() => {
    closeRef.current = closeModule;
    startRef.current = startModule;
  }, [closeModule, startModule]);

  // ---------- Taymer ----------
  useEffect(() => {
    if (phase === "intro" || phase === "review") return;
    const t = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startedAt.current) / 1000));
      if (mode !== "exam" && phase !== "break") return;
      const l = Math.ceil((endsAt.current - Date.now()) / 1000);
      setLeft(Math.max(l, 0));
      if (l <= 0) {
        if (phase === "break") startRef.current(mi + 1);
        else closeRef.current();
      }
    }, 500);
    return () => clearInterval(t);
  }, [phase, mode, mi]);

  // ---------- Sahifa yangilansa: javoblar, modul va qolgan vaqt tiklanadi (shu vkladka ichida) ----------
  const saveKey = `bandup-sat:${cfg.refId}`;
  useEffect(() => {
    let on = true;
    void Promise.resolve().then(() => {
      if (!on) return;
      try {
        const raw = sessionStorage.getItem(saveKey);
        if (!raw) return;
        const sv = JSON.parse(raw) as { phase: Phase; mode: Mode; mi: number; qi: number; answers: Record<string, string>; marked: string[]; eliminated: Record<string, string[]>; endsAt: number; startedAt: number };
        if (sv.mi >= cfg.modules.length) return;
        setMode(sv.mode);
        setAnswers(sv.answers ?? {});
        setMarked(new Set(sv.marked ?? []));
        setEliminated(sv.eliminated ?? {});
        setMi(sv.mi);
        setQi(Math.min(sv.qi ?? 0, cfg.modules[sv.mi].questions.length - 1));
        endsAt.current = sv.endsAt;
        startedAt.current = sv.startedAt;
        setLeft(Math.max(Math.ceil((sv.endsAt - Date.now()) / 1000), 0));
        // Vaqt tashqarida ham ketgan: tugagan bo'lsa, taymer birinchi tekshiruvda modulni o'zi yopadi
        setPhase(sv.phase);
      } catch {}
    });
    return () => {
      on = false;
    };
    // faqat birinchi ochilishda
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [saveKey]);
  useEffect(() => {
    try {
      if (phase === "intro" || phase === "review") return void (phase === "review" && sessionStorage.removeItem(saveKey));
      sessionStorage.setItem(saveKey, JSON.stringify({ phase, mode, mi, qi, answers, marked: [...marked], eliminated, endsAt: endsAt.current, startedAt: startedAt.current }));
    } catch {}
  }, [saveKey, phase, mode, mi, qi, answers, marked, eliminated]);

  const begin = () => {
    startedAt.current = Date.now();
    if (mode === "exam") guard.enterFullscreen();
    startModule(0);
  };

  const setAnswer = (v: string) => setAnswers((a) => ({ ...a, [q.id]: v }));
  const toggleMark = () =>
    setMarked((s) => {
      const n = new Set(s);
      if (n.has(q.id)) n.delete(q.id);
      else n.add(q.id);
      return n;
    });
  const toggleElim = (v: string) =>
    setEliminated((e) => {
      const cur = e[q.id] ?? [];
      return { ...e, [q.id]: cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v] };
    });

  const goNext = () => {
    setTool((t) => t);
    if (qi < mod.questions.length - 1) return setQi(qi + 1);
    if (phase === "review") {
      if (mi < cfg.modules.length - 1) {
        setMi(mi + 1);
        setQi(0);
      }
      return;
    }
    if (cfg.modules.length === 1 && mode === "practice") return finish();
    setPhase("check");
  };
  const goBack = () => {
    if (qi > 0) return setQi(qi - 1);
    if (phase === "review" && mi > 0) {
      setMi(mi - 1);
      setQi(cfg.modules[mi - 1].questions.length - 1);
    }
  };

  // ============ INTRO ============
  if (phase === "intro") return <Intro cfg={cfg} mode={mode} setMode={setMode} total={total} onStart={begin} isDrill={isDrill} isMock={isMock} />;

  // ============ TANAFFUS ============
  if (phase === "break")
    return (
      <Centered>
        <div className="card max-w-md p-8 text-center">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-amber-400/40">
            <Coffee className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-3xl">Tanaffus</h1>
          <p className="mt-2 text-sm text-ink-600">Reading and Writing bo&apos;limi tugadi. Math bo&apos;limi oldidan 10 daqiqa dam oling.</p>
          <div className="my-6 num text-6xl tabular-nums">{fmtTime(left)}</div>
          <button onClick={() => startModule(mi + 1)} className="btn-primary w-full py-3">
            Math bo&apos;limini boshlash <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </Centered>
    );

  // ============ MODULNI TEKSHIRISH EKRANI ============
  if (phase === "check") {
    const unanswered = mod.questions.filter((x) => !answers[x.id]?.trim()).length;
    const last = mi === cfg.modules.length - 1;
    return (
      <Centered>
        <div className="card w-full max-w-2xl p-7">
          <div className="flex items-center justify-between">
            <div>
              <div className="eyebrow text-ink-500">Javoblarni tekshiring</div>
              <h1 className="mt-1 text-3xl">{mod.title}</h1>
            </div>
            {mode === "exam" && <TimerPill left={left} />}
          </div>
          <p className="mt-3 text-sm text-ink-600">
            {unanswered > 0 ? `${unanswered} ta savol javobsiz. ` : "Barcha savollarga javob berilgan. "}
            {mode === "exam" && "Keyingi modulga o'tgach, bu modulga qaytib bo'lmaydi."}
          </p>
          <QuestionGrid
            questions={mod.questions}
            answers={answers}
            marked={marked}
            current={-1}
            onPick={(i) => {
              setQi(i);
              setPhase("running");
            }}
          />
          <div className="mt-6 flex gap-2">
            <button onClick={() => setPhase("running")} className="btn-secondary flex-1">
              <ArrowLeft className="h-4 w-4" /> Savollarga qaytish
            </button>
            <button onClick={closeModule} className="btn-primary flex-1">
              {last ? "Testni yakunlash" : "Keyingi modul"} <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </Centered>
    );
  }

  // ============ SAVOL EKRANI (running / review) ============
  const review = phase === "review";
  const given = answers[q.id];
  const revealed = review || checked.has(q.id);
  const correct = isSatCorrect(q, given);
  const hasLeft = !!q.passage || !!q.table;
  const elim = eliminated[q.id] ?? [];

  return (
    <div className={cn("flex h-dvh flex-col", exam && "no-select exam-ui exam-sat")}>
      {/* ---------- Imtihon paneli (Bluebook uslubida): modul nomi, taymer, asboblar ---------- */}
      {exam && (
        <header className="exam-bar flex h-14 shrink-0 items-center gap-3 px-3 sm:px-5">
          <div className="min-w-0 flex-1">
            <div className="truncate text-[13px] font-extrabold">{cfg.modules.length > 1 ? mod.title : cfg.title}</div>
            <div className="hidden truncate text-[11px] opacity-70 sm:block">
              {candidate.name}
              {candidate.no ? ` — ${candidate.no}` : ""}
            </div>
          </div>
          <div className="flex shrink-0 flex-col items-center leading-none">
            <div className={cn("text-lg font-extrabold tabular-nums", left < 300 && !hideTimer && "text-red-400")}>{hideTimer ? <Clock className="h-5 w-5" /> : fmtTime(left)}</div>
            <button type="button" onClick={() => setHideTimer((h) => !h)} className="exam-tool mt-1 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider">
              {hideTimer ? "Ko'rsatish" : "Yashirish"}
            </button>
          </div>
          <div className="flex flex-1 items-center justify-end gap-1.5">
            <ThemeToggle />
            {q.section === "math" && (
              <>
                <button onClick={() => setTool(tool === "calc" ? null : "calc")} aria-label="Kalkulyator" className={cn("exam-tool flex items-center gap-1.5 px-2.5 py-1.5 text-[13px] font-bold", tool === "calc" && "is-on")}>
                  <Calculator className="h-4 w-4" /> <span className="hidden sm:inline">Kalkulyator</span>
                </button>
                <button onClick={() => setTool(tool === "ref" ? null : "ref")} aria-label="Formulalar" className={cn("exam-tool flex items-center gap-1.5 px-2.5 py-1.5 text-[13px] font-bold", tool === "ref" && "is-on")}>
                  <Sigma className="h-4 w-4" /> <span className="hidden sm:inline">Formulalar</span>
                </button>
              </>
            )}
          </div>
        </header>
      )}
      {/* ---------- Header (mashq va tahlil) ---------- */}
      <header className={cn("shrink-0 px-3 pt-3", exam && "hidden")}>
        <div className="glass mx-auto flex h-14 items-center gap-3 rounded-full px-4">
          {exam ? (
            <span className="chip bg-red-500/15 text-red-700">
              <Lock className="h-3 w-3" /> Imtihon
            </span>
          ) : (
            <Link href={cfg.backHref} aria-label="Orqaga" className="btn-ghost btn-sm !px-2">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          )}
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold">{cfg.modules.length > 1 ? mod.title : cfg.title}</div>
            <div className="truncate text-[11px] text-ink-500">
              {review ? "Natijalar tahlili" : mode === "exam" ? "Imtihon rejimi" : "Mashq rejimi"}
              {cfg.modules.length > 1 && ` · ${mi + 1}/${cfg.modules.length} modul`}
            </div>
          </div>
          <div className="mx-auto flex items-center gap-1.5">
            <ThemeToggle />
            {!review &&
              (mode === "exam" ? (
                <>
                  {!hideTimer && <TimerPill left={left} />}
                  <button onClick={() => setHideTimer((h) => !h)} className="btn-ghost btn-sm !px-2" title={hideTimer ? "Taymerni ko'rsatish" : "Taymerni yashirish"}>
                    {hideTimer ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                  </button>
                </>
              ) : (
                <span className="flex items-center gap-1.5 rounded-full bg-ink-900/[0.06] px-3 py-1.5 font-mono text-sm font-semibold tabular-nums">
                  <Clock className="h-4 w-4" /> {fmtTime(elapsed)}
                </span>
              ))}
            {review && (
              <button onClick={() => setShowSummary(true)} className="chip bg-ink-900 py-1.5 text-sm text-white">
                {isDrill ? `${result.score}/${total}` : `Ball: ${result.total}`}
              </button>
            )}
          </div>
          <div className="flex items-center gap-1.5">
            {q.section === "math" && (
              <>
                <button onClick={() => setTool(tool === "calc" ? null : "calc")} className={cn("btn-sm", tool === "calc" ? "btn-primary" : "btn-secondary")}>
                  <Calculator className="h-4 w-4" /> <span className="hidden sm:inline">Kalkulyator</span>
                </button>
                <button onClick={() => setTool(tool === "ref" ? null : "ref")} className={cn("btn-sm", tool === "ref" ? "btn-primary" : "btn-secondary")}>
                  <Sigma className="h-4 w-4" /> <span className="hidden sm:inline">Formulalar</span>
                </button>
              </>
            )}
            {review && (
              <Link href={cfg.backHref} className="btn-secondary btn-sm">
                Chiqish
              </Link>
            )}
          </div>
        </div>
      </header>

      {grading && (
        <div role="status" className="mx-3 mt-2 flex items-center gap-2 rounded-full bg-ink-900 px-4 py-2 text-sm font-bold text-white">
          <span className="loader-bar h-1.5 w-24 overflow-hidden rounded-full bg-white/25" /> Javoblar tekshirilmoqda…
        </div>
      )}
      {gradeError && (
        <div role="alert" className="mx-3 mt-2 flex items-center gap-3 rounded-2xl bg-red-600 px-4 py-2 text-sm text-white">
          <ShieldAlert className="h-4 w-4 shrink-0" /> <span className="min-w-0 flex-1">{gradeError}</span>
          <button onClick={() => setGradeError(null)} aria-label="Yopish">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
      {guard.warning && exam && (
        <div className="mx-3 mt-2 flex items-center gap-3 rounded-full bg-red-500 px-4 py-2 text-sm text-white">
          <ShieldAlert className="h-4 w-4 shrink-0" /> {guard.warning}
          <button onClick={guard.dismissWarning} className="ml-auto">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* ---------- Asosiy qism ---------- */}
      <div className={cn("exam-main mx-auto grid min-h-0 w-full flex-1 gap-3 p-3", hasLeft ? "lg:grid-cols-2" : "max-w-3xl")}>
        {hasLeft && (
          <div ref={passageRef} className="glass min-h-0 overflow-y-auto rounded-3xl !bg-[var(--glass-strong)] p-6 sm:p-8">
            {q.passage2 && <div className="eyebrow mb-2 text-ink-500">1-matn</div>}
            {q.passage && <Passage text={q.passage} evidence={revealed ? q.evidence : undefined} />}
            {q.passage2 && (
              <>
                <div className="eyebrow mb-2 mt-6 text-ink-500">2-matn</div>
                <Passage text={q.passage2} evidence={revealed ? q.evidence : undefined} />
              </>
            )}
            {q.table && <DataTable table={q.table} />}
            <SelectionTools containerRef={passageRef} allowLookup={!exam} source={`SAT: ${cfg.title}`} />
          </div>
        )}

        <div className="glass min-h-0 overflow-y-auto rounded-3xl !bg-[var(--glass-strong)] p-6 sm:p-8">
          <div className="mb-5 flex items-center gap-2">
            <span className="grid h-8 min-w-8 place-items-center rounded-full bg-ink-900 px-2 text-sm font-semibold text-white">{qi + 1}</span>
            <span className="chip bg-ink-900/[0.06] text-ink-600">{SAT_DOMAIN_LABELS[q.domain]}</span>
            {!review && (
              <>
                <button onClick={toggleMark} className={cn("btn-sm ml-auto", marked.has(q.id) ? "btn bg-yellow-400/50 text-ink-900" : "btn-ghost")}>
                  <Bookmark className="h-4 w-4" fill={marked.has(q.id) ? "currentColor" : "none"} /> <span className="hidden sm:inline">Belgilash</span>
                </button>
                {q.kind === "choice" && (
                  <button onClick={() => setElimMode((e) => !e)} className={cn("btn-sm", elimMode ? "btn-primary" : "btn-ghost")} title="Variantlarni chizib tashlash">
                    <Strikethrough className="h-4 w-4" />
                  </button>
                )}
              </>
            )}
          </div>

          <div className={cn("leading-relaxed text-ink-900", q.section === "math" ? "text-[17px]" : "text-[16px]")}>
            <MathText>{q.prompt}</MathText>
          </div>

          {q.kind === "choice" ? (
            <div className="mt-5 grid gap-2.5">
              {q.options!.map((o) => {
                const chosen = given === o.value;
                const isAns = q.answer.includes(o.value);
                const out = elim.includes(o.value) && !revealed;
                return (
                  <div key={o.value} className="flex items-center gap-2">
                    <button
                      disabled={revealed || out}
                      onClick={() => setAnswer(o.value)}
                      className={cn(
                        "flex flex-1 items-center gap-3 rounded-2xl border px-4 py-3 text-left text-[15px] transition",
                        !revealed && chosen && "border-brand-500 bg-brand-500/10 ring-2 ring-brand-500/25",
                        !revealed && !chosen && "border-ink-900/10 bg-white/70 hover:border-ink-900/30 hover:bg-white",
                        out && "opacity-40 line-through",
                        revealed && isAns && "border-emerald-500 bg-emerald-500/10",
                        revealed && chosen && !isAns && "border-red-400 bg-red-500/10",
                        revealed && !chosen && !isAns && "border-ink-900/10 bg-white/50 opacity-70",
                      )}
                    >
                      <span
                        className={cn(
                          "grid h-7 w-7 shrink-0 place-items-center rounded-full border text-xs font-semibold",
                          revealed && isAns ? "border-emerald-500 bg-emerald-500 text-white" : revealed && chosen ? "border-red-500 bg-red-500 text-white" : chosen ? "border-brand-500 bg-brand-500 text-white" : "border-ink-900/25",
                        )}
                      >
                        {revealed && isAns ? <Check className="h-4 w-4" /> : o.value}
                      </span>
                      <span>
                        <MathText>{o.label}</MathText>
                      </span>
                    </button>
                    {elimMode && !revealed && (
                      <button onClick={() => toggleElim(o.value)} className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-ink-900/15 text-xs font-semibold text-ink-500 hover:bg-white" title="Chizib tashlash">
                        {out ? "↺" : <Strikethrough className="h-3.5 w-3.5" />}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="mt-5">
              <input
                value={given ?? ""}
                disabled={revealed}
                onChange={(e) => setAnswer(e.target.value.replace(/[^0-9./\-]/g, "").slice(0, 6))}
                inputMode="decimal"
                placeholder="Javobingiz"
                className={cn("input max-w-48 text-center text-lg font-semibold", revealed && (correct ? "!border-emerald-500" : "!border-red-400"))}
              />
              <p className="mt-2 text-xs text-ink-500">Butun son, o&apos;nli kasr (0.75) yoki oddiy kasr (3/4) yozing.</p>
            </div>
          )}

          {!review && mode === "practice" && !revealed && (
            <button onClick={() => void checkOne(q)} disabled={!given?.trim() || grading} className="btn-secondary mt-5">
              <Check className="h-4 w-4" /> Tekshirish
            </button>
          )}

          {revealed && <Explanation key={q.id} q={q} given={given} correct={correct} />}
        </div>
      </div>

      {/* ---------- Pastki panel ---------- */}
      <footer className={cn("relative shrink-0 px-3 pb-3", exam && "exam-nav")}>
        {navOpen && (
          <div className="glass absolute bottom-[72px] left-1/2 z-20 w-[min(560px,calc(100vw-1.5rem))] -translate-x-1/2 rounded-3xl !bg-[var(--glass-strong)] p-5 animate-fade-up">
            <div className="mb-3 flex items-center justify-between">
              <div className="font-semibold">{mod.title}</div>
              <button onClick={() => setNavOpen(false)} className="btn-ghost btn-sm !px-2">
                <X className="h-4 w-4" />
              </button>
            </div>
            {review && cfg.modules.length > 1 && (
              <div className="mb-3 flex flex-wrap gap-1.5">
                {cfg.modules.map((m, i) => (
                  <button key={m.id} onClick={() => { setMi(i); setQi(0); }} className={cn("chip py-1", i === mi ? "bg-ink-900 text-white" : "bg-ink-900/[0.06] text-ink-600")}>
                    {m.section === "rw" ? "R&W" : "Math"} {m.index}
                  </button>
                ))}
              </div>
            )}
            <QuestionGrid
              questions={mod.questions}
              answers={answers}
              marked={marked}
              current={qi}
              review={review}
              onPick={(i) => {
                setQi(i);
                setNavOpen(false);
              }}
            />
          </div>
        )}
        <div className="glass mx-auto flex h-14 items-center justify-between rounded-full px-3">
          <button onClick={goBack} disabled={qi === 0 && !(review && mi > 0)} className="btn-secondary btn-sm">
            <ArrowLeft className="h-4 w-4" /> <span className="hidden sm:inline">Orqaga</span>
          </button>
          <button onClick={() => setNavOpen((o) => !o)} className="flex items-center gap-1.5 rounded-full bg-ink-900 px-4 py-2 text-sm font-semibold text-white">
            Savol {qi + 1} / {mod.questions.length} <ChevronUp className={cn("h-4 w-4 transition", navOpen && "rotate-180")} />
          </button>
          <button onClick={goNext} disabled={review && qi === mod.questions.length - 1 && mi === cfg.modules.length - 1} className="btn-primary btn-sm">
            <span className="hidden sm:inline">{!review && qi === mod.questions.length - 1 ? (cfg.modules.length === 1 && mode === "practice" ? "Yakunlash" : "Tekshirish") : "Keyingi"}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </footer>

      {tool === "calc" && <CalculatorPanel onClose={() => setTool(null)} />}
      {tool === "ref" && <ReferencePanel onClose={() => setTool(null)} />}
      {showSummary && <Summary cfg={cfg} result={result} total={total} isDrill={isDrill} elapsed={elapsed} violations={mode === "exam" ? guard.violations : 0} onClose={() => setShowSummary(false)} />}
    </div>
  );
}

// ================= Yordamchi komponentlar =================

function Centered({ children }: { children: React.ReactNode }) {
  return <div className="grid min-h-screen place-items-center p-4">{children}</div>;
}

function TimerPill({ left }: { left: number }) {
  return (
    <span className={cn("flex items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-sm font-semibold tabular-nums", left < 300 ? "bg-red-500/15 text-red-700" : "bg-ink-900/[0.06]")}>
      <Clock className="h-4 w-4" /> {fmtTime(left)}
    </span>
  );
}

function Passage({ text, evidence }: { text: string; evidence?: string }) {
  return (
    <div className="passage">
      {text.split(/\n\n+/).map((para, i) => {
        const lines = para.split("\n");
        const isNotes = lines.every((l) => l.trim().startsWith("•"));
        if (isNotes)
          return (
            <ul key={i} className="mb-4 list-disc space-y-1.5 pl-5 font-sans text-[15px]">
              {lines.map((l, j) => (
                <li key={j}>
                  <Marked text={l.replace(/^\s*•\s*/, "")} evidence={evidence} />
                </li>
              ))}
            </ul>
          );
        return (
          <p key={i}>
            <Marked text={para} evidence={evidence} />
          </p>
        );
      })}
    </div>
  );
}

function Marked({ text, evidence }: { text: string; evidence?: string }) {
  const i = evidence ? text.indexOf(evidence) : -1;
  if (i < 0 || !evidence) return <MathText>{text}</MathText>;
  return (
    <>
      <MathText>{text.slice(0, i)}</MathText>
      <mark className="evidence">
        <MathText>{evidence}</MathText>
      </mark>
      <MathText>{text.slice(i + evidence.length)}</MathText>
    </>
  );
}

function DataTable({ table }: { table: NonNullable<SatQuestion["table"]> }) {
  return (
    <div className="mt-4 overflow-x-auto">
      {table.title && <div className="mb-2 text-center text-sm font-semibold">{table.title}</div>}
      <table className="w-full border-collapse overflow-hidden rounded-xl text-sm">
        <thead>
          <tr>
            {table.headers.map((h) => (
              <th key={h} className="border border-ink-900/15 bg-ink-900/[0.05] px-3 py-2 text-left font-semibold">
                <MathText>{h}</MathText>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((r, i) => (
            <tr key={i}>
              {r.map((c, j) => (
                <td key={j} className="border border-ink-900/15 px-3 py-2 tabular-nums">
                  <MathText>{c}</MathText>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function QuestionGrid({
  questions, answers, marked, current, onPick, review,
}: {
  questions: SatQuestion[];
  answers: Record<string, string>;
  marked: Set<string>;
  current: number;
  onPick: (i: number) => void;
  review?: boolean;
}) {
  return (
    <>
      <div className="mt-4 grid grid-cols-9 gap-2 sm:grid-cols-10">
        {questions.map((x, i) => {
          const ans = !!answers[x.id]?.trim();
          const ok = review && isSatCorrect(x, answers[x.id]);
          return (
            <button
              key={x.id}
              onClick={() => onPick(i)}
              className={cn(
                "relative grid aspect-square place-items-center rounded-xl border text-sm font-semibold transition",
                review
                  ? ok
                    ? "border-emerald-500 bg-emerald-500 text-white"
                    : "border-red-400 bg-red-500/10 text-red-700"
                  : ans
                    ? "border-ink-900 bg-ink-900 text-white"
                    : "border-dashed border-ink-900/30 text-ink-700 hover:bg-white",
                i === current && "ring-2 ring-brand-500 ring-offset-2",
              )}
            >
              {i + 1}
              {marked.has(x.id) && !review && <Bookmark className="absolute -right-1 -top-1.5 h-3.5 w-3.5 fill-amber-400 text-amber-500" />}
            </button>
          );
        })}
      </div>
      {!review && (
        <div className="mt-3 flex flex-wrap gap-4 text-xs text-ink-500">
          <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-ink-900" /> Javob berilgan</span>
          <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded border border-dashed border-ink-900/40" /> Javobsiz</span>
          <span className="flex items-center gap-1.5"><Bookmark className="h-3 w-3 fill-amber-400 text-amber-500" /> Belgilangan</span>
        </div>
      )}
    </>
  );
}

function Explanation({ q, given, correct }: { q: SatQuestion; given?: string; correct: boolean }) {
  const ai = useAIStream("/api/ai/explain");
  return (
    <div className="mt-5 space-y-3 animate-fade-up">
      <div className="flex flex-wrap gap-2 text-sm">
        {correct ? (
          <span className="chip bg-emerald-500/15 py-1 text-emerald-700"><Check className="h-3.5 w-3.5" /> To&apos;g&apos;ri</span>
        ) : (
          <>
            <span className="chip bg-red-500/15 py-1 text-red-700"><X className="h-3.5 w-3.5" /> {given ? `Sizning javob: ${given}` : "Javob berilmagan"}</span>
            <span className="chip bg-emerald-500/15 py-1 text-emerald-700">To&apos;g&apos;ri javob: {q.answer[0]}</span>
          </>
        )}
      </div>
      <SaveButton item={{ key: `sat:${q.id}`, exam: "sat", type: SAT_DOMAIN_LABELS[q.domain] ?? q.domain, prompt: q.prompt, yours: correct ? undefined : given, correct: q.kind === "choice" ? `${q.answer[0]}) ${q.options?.find((o) => o.value === q.answer[0])?.label ?? ""}` : q.answer.join(" yoki "), title: "SAT" }} />
      <div className="rounded-2xl border border-ink-900/10 bg-white/70 p-4 text-sm leading-relaxed text-ink-800">
        <div className="eyebrow mb-1.5 text-ink-500">Izoh</div>
        <MathText>{q.explanation}</MathText>
      </div>
      {!ai.text && !ai.loading && (
        <button
          className="btn-secondary btn-sm"
          onClick={() =>
            ai.run({
              skill: q.section === "rw" ? "sat-rw" : "sat-math",
              questionType: `${SAT_DOMAIN_LABELS[q.domain]} — ${q.skill}`,
              instructions: "Digital SAT, one best answer.",
              question: q.prompt,
              options: q.options?.map((o) => `${o.value}. ${o.label}`),
              correct: q.answer,
              given,
              context: [q.passage, q.passage2 && `Text 2: ${q.passage2}`, q.table && `Table: ${q.table.headers.join(" | ")}\n${q.table.rows.map((r) => r.join(" | ")).join("\n")}`]
                .filter(Boolean)
                .join("\n\n"),
            })
          }
        >
          <MessageSquareText className="h-3.5 w-3.5" /> AI ustoz batafsil tushuntirsin
        </button>
      )}
      {(ai.text || ai.loading) && (
        <div className="rounded-2xl border border-brand-500/20 bg-brand-500/[0.06] p-4">
          <div className="eyebrow mb-2 flex items-center gap-1.5 text-brand-700">
            AI ustoz {ai.loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          </div>
          {ai.text ? <Markdown>{ai.text}</Markdown> : <div className="text-sm text-ink-400">Tahlil qilinmoqda...</div>}
        </div>
      )}
      {ai.error && <div className="rounded-2xl bg-red-500/10 p-3 text-sm text-red-700">{ai.error}</div>}
    </div>
  );
}

function FloatingPanel({ title, onClose, children, wide }: { title: string; onClose: () => void; children: React.ReactNode; wide?: boolean }) {
  return (
    <div className={cn("glass fixed bottom-24 left-3 z-30 flex max-h-[70vh] flex-col overflow-hidden rounded-3xl !bg-[var(--glass-strong)] animate-fade-up", wide ? "h-[520px] w-[min(520px,calc(100vw-1.5rem))]" : "w-[min(440px,calc(100vw-1.5rem))]")}>
      <div className="flex items-center justify-between border-b border-ink-900/10 px-4 py-2.5">
        <div className="text-sm font-semibold">{title}</div>
        <button onClick={onClose} className="btn-ghost btn-sm !px-2">
          <X className="h-4 w-4" />
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
    </div>
  );
}

function CalculatorPanel({ onClose }: { onClose: () => void }) {
  return (
    <FloatingPanel title="Grafik kalkulyator (Desmos)" onClose={onClose} wide>
      <iframe src="https://www.desmos.com/calculator" title="Desmos" className="h-full w-full" />
      <a href="https://www.desmos.com/calculator" target="_blank" rel="noreferrer" className="absolute bottom-2 right-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] text-ink-600 shadow-sm">
        Yangi oynada ochish ↗
      </a>
    </FloatingPanel>
  );
}

const FORMULAS: [string, string][] = [
  ["Doira yuzi", "$A = \\pi r^2$"],
  ["Aylana uzunligi", "$C = 2\\pi r$"],
  ["To'g'ri to'rtburchak yuzi", "$A = \\ell w$"],
  ["Uchburchak yuzi", "$A = \\frac{1}{2}bh$"],
  ["Pifagor teoremasi", "$c^2 = a^2 + b^2$"],
  ["Maxsus uchburchak 30°–60°–90°", "$x,\\; x\\sqrt{3},\\; 2x$"],
  ["Maxsus uchburchak 45°–45°–90°", "$s,\\; s,\\; s\\sqrt{2}$"],
  ["Parallelepiped hajmi", "$V = \\ell w h$"],
  ["Silindr hajmi", "$V = \\pi r^2 h$"],
  ["Shar hajmi", "$V = \\frac{4}{3}\\pi r^3$"],
  ["Konus hajmi", "$V = \\frac{1}{3}\\pi r^2 h$"],
  ["Piramida hajmi", "$V = \\frac{1}{3}\\ell w h$"],
];

function ReferencePanel({ onClose }: { onClose: () => void }) {
  return (
    <FloatingPanel title="Formulalar varag'i" onClose={onClose}>
      <div className="divide-y divide-ink-900/10 px-4">
        {FORMULAS.map(([name, f]) => (
          <div key={name} className="flex items-center justify-between gap-4 py-2.5 text-sm">
            <span className="text-ink-600">{name}</span>
            <span className="text-base"><MathText>{f}</MathText></span>
          </div>
        ))}
      </div>
      <p className="px-4 py-3 text-xs leading-relaxed text-ink-500">
        Aylanadagi yoy gradus o&apos;lchovi 360°, radian o&apos;lchovi 2π. Uchburchak burchaklari yig&apos;indisi 180°.
      </p>
    </FloatingPanel>
  );
}

// ================= Kirish ekrani =================
function Intro({
  cfg, mode, setMode, total, onStart, isDrill, isMock,
}: {
  cfg: SatRunnerConfig;
  mode: Mode;
  setMode: (m: Mode) => void;
  total: number;
  onStart: () => void;
  isDrill: boolean;
  isMock: boolean;
}) {
  const minutes = cfg.modules.reduce((s, m) => s + m.minutes, 0);
  return (
    <div className="min-h-screen px-4 py-10">
      <div className="mx-auto max-w-3xl">
        <Link href={cfg.backHref} className="btn-ghost btn-sm -ml-2 mb-6">
          <ArrowLeft className="h-4 w-4" /> Orqaga
        </Link>
        <div className="card p-7 sm:p-9">
          <div className="eyebrow text-ink-500">Digital SAT {isMock ? "· to'liq mock" : isDrill ? "· ko'nikma mashqi" : "· modul"}</div>
          <h1 className="mt-2 text-4xl sm:text-5xl">{cfg.title}</h1>
          <div className="mt-5 flex flex-wrap gap-2 text-sm">
            <span className="chip bg-ink-900/[0.06] py-1 text-ink-700"><FileText className="h-3.5 w-3.5" /> {total} savol</span>
            {!isDrill && <span className="chip bg-ink-900/[0.06] py-1 text-ink-700"><Clock className="h-3.5 w-3.5" /> {minutes} daqiqa{isMock ? " + 10 daqiqa tanaffus" : ""}</span>}
            {cfg.modules.length > 1 && <span className="chip bg-ink-900/[0.06] py-1 text-ink-700"><GraduationCap className="h-3.5 w-3.5" /> {cfg.modules.length} modul</span>}
          </div>

          {cfg.strategy && (
            <div className="mt-7 rounded-3xl border border-brand-500/20 bg-brand-500/[0.07] p-5">
              <div className="mb-2 flex items-center gap-2 font-semibold"><Target className="h-4 w-4" /> Strategiya</div>
              <ol className="list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-ink-700">
                {cfg.strategy.map((s, i) => (
                  <li key={i}><MathText>{s}</MathText></li>
                ))}
              </ol>
            </div>
          )}

          {!isDrill && (
            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              {(
                [
                  ["exam", "Imtihon rejimi", ["Har modul uchun alohida taymer", "Vaqt tugasa modul avtomatik yopiladi", "Oldingi modulga qaytib bo'lmaydi", "Javoblar faqat oxirida"]],
                  ["practice", "Mashq rejimi", ["Vaqt cheklovi yo'q", "Har savolni darhol tekshirish", "Izoh va AI ustoz yordami", "Lug'atga so'z saqlash"]],
                ] as const
              ).map(([k, title, points]) => (
                <button
                  key={k}
                  onClick={() => setMode(k)}
                  className={cn("rounded-3xl border p-5 text-left transition", mode === k ? "border-ink-900 bg-white shadow-md" : "border-ink-900/10 bg-white/40 hover:bg-white/70")}
                >
                  <div className="mb-2 flex items-center gap-2 font-semibold">
                    {k === "exam" ? <Lock className="h-4 w-4" /> : <GraduationCap className="h-4 w-4" />} {title}
                    {mode === k && <Check className="ml-auto h-4 w-4" />}
                  </div>
                  <ul className="space-y-1 text-sm text-ink-600">
                    {points.map((p) => (
                      <li key={p}>• {p}</li>
                    ))}
                  </ul>
                </button>
              ))}
            </div>
          )}

          {isMock && (
            <p className="mt-5 text-xs leading-relaxed text-ink-500">
              Eslatma: haqiqiy Digital SAT adaptiv — ikkinchi modul qiyinligi birinchisidagi natijaga bog&apos;liq. Bu mock adaptiv emas, ball esa taxminiy hisoblanadi.
            </p>
          )}

          <button onClick={onStart} className="btn-primary mt-7 w-full py-3.5 text-base">
            <PlayCircle className="h-5 w-5" /> Boshlash
          </button>
        </div>
      </div>
    </div>
  );
}

// ================= Natija oynasi =================
function Summary({
  cfg, result, total, isDrill, elapsed, violations, onClose,
}: {
  cfg: SatRunnerConfig;
  result: { score: number; rw?: number; math?: number; total: number; sec: Record<"rw" | "math", { c: number; t: number }>; byType: Record<string, { correct: number; total: number }>; wrong: ReviewInput["wrong"] };
  total: number;
  isDrill: boolean;
  elapsed: number;
  violations: number;
  onClose: () => void;
}) {
  const both = result.rw !== undefined && result.math !== undefined;
  return (
    <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4" onClick={onClose}>
      <div className="card max-h-[92vh] w-full max-w-lg overflow-y-auto p-7 animate-fade-up" onClick={(e) => e.stopPropagation()}>
        <div className="text-center">
          <div className="eyebrow text-ink-500">{cfg.title}</div>
          {isDrill ? (
            <div className="mt-2 num text-7xl">{result.score}<span className="text-3xl text-ink-400">/{total}</span></div>
          ) : (
            <>
              <div className="mt-2 num text-7xl tabular-nums">{both ? result.total : (result.rw ?? result.math)}</div>
              <div className="text-sm text-ink-500">Taxminiy ball {both ? "(400–1600)" : "(200–800)"} · {result.score}/{total} to&apos;g&apos;ri</div>
            </>
          )}
          <div className="mt-1 text-xs text-ink-400">Sarflangan vaqt: {fmtTime(elapsed)}</div>
        </div>
        {both && (
          <div className="mt-5 grid grid-cols-2 gap-2">
            {(
              [
                ["Reading & Writing", result.rw, result.sec.rw],
                ["Math", result.math, result.sec.math],
              ] as const
            ).map(([label, score, s]) => (
              <div key={label} className="rounded-2xl bg-ink-900/[0.05] p-3 text-center">
                <div className="text-[11px] text-ink-500">{label}</div>
                <div className="num text-3xl tabular-nums">{score}</div>
                <div className="text-[11px] text-ink-500">{s.c}/{s.t}</div>
              </div>
            ))}
          </div>
        )}
        <div className="mt-5 space-y-2.5">
          {Object.entries(result.byType)
            .map(([d, v]) => ({ d, pct: v.correct / v.total, ...v }))
            .sort((a, b) => a.pct - b.pct)
            .map((w) => (
              <div key={w.d} className="text-sm">
                <div className="flex justify-between">
                  <span>{SAT_DOMAIN_LABELS[w.d] ?? w.d}</span>
                  <span className="font-semibold">{w.correct}/{w.total}</span>
                </div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-ink-900/10">
                  <div className={cn("h-full rounded-full", w.pct >= 0.75 ? "bg-emerald-500" : w.pct >= 0.5 ? "bg-amber-500" : "bg-red-500")} style={{ width: `${w.pct * 100}%` }} />
                </div>
              </div>
            ))}
        </div>
        <VideoAdvice topics={Object.entries(result.byType).map(([d, v]) => ({ d, pct: v.correct / v.total })).filter((w) => w.pct < 0.7).sort((a, b) => a.pct - b.pct).slice(0, 2).map((w) => w.d)} />
        <AiReview
          input={{
            exam: "sat", title: cfg.title, wrong: result.wrong,
            score: isDrill ? `${result.score}/${total}` : `${result.total} (${result.score}/${total} to'g'ri)`,
            byType: Object.entries(result.byType).map(([d, v]) => ({ type: SAT_DOMAIN_LABELS[d] ?? d, ...v })),
          }}
        />
        {violations > 0 && <div className="mt-4 rounded-2xl bg-red-500/10 p-3 text-sm text-red-700">Imtihon vaqtida {violations} marta boshqa oynaga o&apos;tildi yoki to&apos;liq ekrandan chiqildi.</div>}
        <button onClick={onClose} className="btn-primary mt-6 w-full py-3">Javoblar va izohlarni ko&apos;rish</button>
      </div>
    </div>
  );
}
