"use client";
import { readFlow } from "@/lib/exam-flow";
import { ThemeToggle } from "./ThemeToggle";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CheckCircle2, Lightbulb, Loader2, Mic, PlayCircle, Sparkles, Square, Volume2 } from "lucide-react";
import type { SpeakingMock } from "@/content/types";
import { loadVoices, pickVoice, speak } from "@/lib/tts";
import { saveRecording } from "@/lib/recordings";
import { aiFetch } from "@/lib/account";
import { addAttempt, updateAttempt } from "@/lib/storage";
import { formatBand } from "@/lib/scoring";
import type { SpeakingAssessmentT } from "@/app/api/ai/speaking/assess/route";
import { cn, fmtTime } from "@/lib/utils";
import { useRecorder } from "./useRecorder";
import { useCandidate } from "./runner/ExamBriefing";

interface Step {
  part: 1 | 2 | 3;
  label: string;
  question: string;
  cue?: { cue: string; points: string[] };
  maxSec: number;
  prepSec?: number;
  /** Savoldan oldin imtihonchi aytadigan gap (qismga kirish) */
  lead?: string;
}

const toBase64 = (blob: Blob) =>
  new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(",")[1] ?? "");
    r.onerror = () => reject(r.error);
    r.readAsDataURL(blob);
  });
const CRITERIA: [keyof SpeakingAssessmentT["criteria"], string][] = [
  ["fluency", "Fluency & Coherence"], ["lexical", "Lexical Resource"], ["grammar", "Grammar"], ["pronunciation", "Pronunciation"],
];

/** `refId` — natija qaysi test nomidan saqlanadi; `backHref` — orqaga qaytish manzili (standart: Speaking bo'limi). */
export function SpeakingMockRunner({ mock, refId, backHref = "/speaking" }: { mock: SpeakingMock; refId?: string; backHref?: string }) {
  const [flow] = useState(readFlow); // to'liq mock ichida ochilgan bo'lsa, yakunda natijalar sahifasiga
  const steps = useMemo<Step[]>(() => {
    const s: Step[] = [];
    // Haqiqiy imtihondagidek: salomlashuv va shaxsni aniqlash, so'ng har qismga rasmiy kirish
    s.push({ part: 1, label: "Part 1 · Tanishuv · 1", question: "Can you tell me your full name, please?", maxSec: 15, lead: "Good afternoon. My name is Sarah and I will be your examiner today." });
    s.push({ part: 1, label: "Part 1 · Tanishuv · 2", question: "And where are you from?", maxSec: 20, lead: "Thank you." });
    mock.part1.forEach((t, ti) =>
      t.questions.forEach((q, i) =>
        s.push({
          part: 1, label: `Part 1 · ${t.topic} · ${i + 1}`, question: q, maxSec: 45,
          lead: i !== 0 ? undefined : ti === 0
            ? `Thank you. Now, in this first part, I'd like to ask you some questions about yourself. Let's talk about ${t.topic.toLowerCase()}.`
            : `Now let's talk about ${t.topic.toLowerCase()}.`,
        }),
      ),
    );
    s.push({
      part: 2, label: "Part 2 · Cue card", question: mock.part2.cue, cue: mock.part2, maxSec: 120, prepSec: 60,
      lead: "Thank you. Now I'm going to give you a topic, and I'd like you to talk about it for one to two minutes. Before you talk, you have one minute to think about what you are going to say. You can make some notes if you wish. Here is your topic.",
    });
    if (mock.part2.followUp) s.push({ part: 2, label: "Part 2 · Follow-up", question: mock.part2.followUp, maxSec: 30, lead: "Thank you." });
    mock.part3.questions.forEach((q, i) =>
      s.push({
        part: 3, label: `Part 3 · ${mock.part3.topic} · ${i + 1}`, question: q, maxSec: 75,
        lead: i === 0 ? `We've been talking about your topic, and now I'd like to discuss one or two more general questions related to this. Let's consider ${mock.part3.topic.toLowerCase()}.` : undefined,
      }),
    );
    return s;
  }, [mock]);

  const [idx, setIdx] = useState(-1); // -1 = kirish, steps.length = yakun
  const [prep, setPrep] = useState<number | null>(null);
  const [asking, setAsking] = useState(false);
  const [done, setDone] = useState<{ label: string; question: string; url: string; sec: number; blob: Blob }[]>([]);
  const [ai, setAi] = useState<SpeakingAssessmentT | null>(null);
  const [aiBusy, setAiBusy] = useState(false);
  const [aiProgress, setAiProgress] = useState<string | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const session = useRef("");
  const attemptId = useRef<string | null>(null);
  const [showText, setShowText] = useState(true);
  /** Qat'iy rejim: savol matni ko'rsatilmaydi (haqiqiy imtihondagidek) */
  const [strict, setStrict] = useState(true);
  const skipPrep = useRef(false);
  const [notes, setNotes] = useState("");
  const rec = useRecorder();
  const voice = useRef<SpeechSynthesisVoice | undefined>(undefined);
  const step = steps[idx];

  useEffect(() => {
    loadVoices().then((v) => (voice.current = pickVoice(v, "british", "male")));
    return () => speechSynthesis.cancel();
  }, []);

  // Savolni o'qib berish -> (Part 2: tayyorgarlik) -> yozishni boshlash
  useEffect(() => {
    if (!step) return;
    let cancelled = false;
    (async () => {
      setAsking(true);
      setShowText(!strict);
      skipPrep.current = false;
      if (step.lead) await speak(step.lead, { voice: voice.current, lang: "en-GB", rate: 0.95 });
      if (cancelled) return;
      await speak(step.question, { voice: voice.current, lang: "en-GB", rate: 0.95 });
      if (cancelled) return;
      setAsking(false);
      if (step.prepSec) {
        for (let s = step.prepSec; s > 0; s--) {
          if (cancelled) return;
          if (skipPrep.current) break;
          setPrep(s);
          await new Promise((r) => setTimeout(r, 1000));
        }
        setPrep(null);
        if (cancelled) return;
        await speak("All right? Remember, you have one to two minutes for this, so don't worry if I stop you. I'll tell you when the time is up. Can you start speaking now, please?", { voice: voice.current, lang: "en-GB", rate: 0.95 });
      }
      if (!cancelled) await rec.start();
    })();
    return () => {
      cancelled = true;
      speechSynthesis.cancel();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx]);

  // Vaqt tugasa avtomatik keyingisiga
  useEffect(() => {
    if (step && rec.recording && rec.seconds >= step.maxSec) next();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rec.seconds]);

  async function next() {
    const cur = step;
    const r = await rec.stop();
    if (r && cur) {
      await saveRecording({
        id: crypto.randomUUID(),
        kind: "speaking-mock",
        refId: session.current,
        title: mock.title,
        label: `${cur.label}: ${cur.question.slice(0, 80)}`,
        blob: r.blob,
        durationSec: r.durationSec,
        at: Date.now(),
      });
      setDone((d) => [...d, { label: cur.label, question: cur.question, url: URL.createObjectURL(r.blob), sec: r.durationSec, blob: r.blob }]);
    }
    setPrep(null);
    setIdx((i) => i + 1);
  }

  async function assess() {
    setAiBusy(true);
    setAiError(null);
    try {
      type Graded = {
        label: string;
        question: string;
        transcript: string;
        comment: string;
        fluency: number;
        lexical: number;
        grammar: number;
        pronunciation: number;
        failed?: boolean;
      };
      // Baholanadigan yozuvlar: juda qisqa (1 soniyadan kam) yozuvlar va tanishuv savollari hisobga olinmaydi
      const items = done.filter((d) => d.sec >= 1 && !d.label.includes("Tanishuv"));
      let answers: Graded[];
      if (!items.length) {
        // Hech gapirilmagan bo'lsa ham imtihon baholanadi: har bir savolga "jim" javob sifatida qaraladi
        setAiProgress("Yozuv topilmadi. Jim javoblar asosida baho qo'yilmoqda…");
        answers = steps
          .filter((s) => !s.label.includes("Tanishuv"))
          .map((s) => ({ label: s.label, question: s.question, transcript: "", comment: "", fluency: 0, lexical: 0, grammar: 0, pronunciation: 0 }));
      } else {
        // Har bir yozuv alohida, kichik so'rovda baholanadi: so'rov tez qaytadi va
        // serverning vaqt chegarasiga urilmaydi. Keyin transkriptlar asosida yakuniy baho olinadi.
        const graded: (Graded | null)[] = new Array(items.length).fill(null);
        let firstError: Error | null = null;
        const BATCH = 4;
        for (let i = 0; i < items.length; i += BATCH) {
          setAiProgress(`Yozuvlar tinglanmoqda: ${Math.min(i + 1, items.length)}–${Math.min(i + BATCH, items.length)} / ${items.length}`);
          await Promise.all(
            items.slice(i, i + BATCH).map(async (d, k) => {
              try {
                const audio = await toBase64(d.blob);
                const res = await aiFetch(
                  "/api/ai/speaking/assess",
                  { mode: "answer", label: d.label, question: d.question, mime: d.blob.type || "audio/webm", audio },
                  AbortSignal.timeout(75_000),
                );
                const j = await res.json();
                if (!res.ok) throw new Error(j.error ?? "Xatolik");
                graded[i + k] = {
                  label: d.label,
                  question: d.question,
                  transcript: String(j.transcript ?? ""),
                  comment: String(j.comment ?? ""),
                  fluency: Number(j.fluency) || 0,
                  lexical: Number(j.lexical) || 0,
                  grammar: Number(j.grammar) || 0,
                  pronunciation: Number(j.pronunciation) || 0,
                };
              } catch (e) {
                firstError ??= e as Error;
              }
            }),
          );
        }
        const heard = graded.filter((g): g is Graded => g !== null);
        if (!heard.length) throw firstError ?? new Error("AI yozuvlarni baholay olmadi.");
        // Tushunilmagan yozuvlar ham ro'yxatda qoladi (tartib buzilmasin), lekin bahoga ta'sir qilmaydi
        answers = graded.map(
          (g, i) => g ?? { label: items[i].label, question: items[i].question, transcript: "", comment: "Yozuvni tinglab bo'lmadi.", failed: true, fluency: 0, lexical: 0, grammar: 0, pronunciation: 0 },
        );
      }
      setAiProgress("Yakuniy baho hisoblanmoqda…");
      const res = await aiFetch("/api/ai/speaking/assess", { mode: "overall", title: mock.title, answers }, AbortSignal.timeout(115_000));
      const j = await res.json();
      if (!res.ok) throw new Error(j.error ?? "Xatolik");
      const assessment = j as SpeakingAssessmentT;
      // Jim rejimda AI "silence" izohini transkript deb qaytarishi mumkin — bo'sh qoldiramiz
      if (!items.length) assessment.answers = assessment.answers.map((a) => ({ ...a, transcript: "" }));
      setAi(assessment);
      // Urinish imtihon tugashi bilan yozilgan — unga bahoni qo'shamiz
      if (attemptId.current) updateAttempt(attemptId.current, { band: assessment.overall, feedback: assessment });
      else attemptId.current = addAttempt({ kind: "speaking", refId: refId ?? mock.id, title: mock.title, band: assessment.overall, feedback: assessment });
    } catch (e) {
      // Baholash o'tmasa ham urinish tarixda qoladi — "Boshlash" bo'lib turmaydi
      attemptId.current ??= addAttempt({ kind: "speaking", refId: refId ?? mock.id, title: mock.title });
      setAiError(e instanceof Error && e.name === "TimeoutError" ? "AI 2 daqiqada javob bermadi. Qayta baholash tugmasini bosing." : (e as Error).message);
    } finally {
      setAiBusy(false);
      setAiProgress(null);
    }
  }

  // Imtihon tugadi: imtihonchi xayrlashadi va AI darhol baholashni boshlaydi.
  // Gapirilmagan bo'lsa ham baholanadi — jim javoblar ham tekshiriladi.
  const finished = idx >= steps.length && idx !== -1;
  const autoRan = useRef(false);
  useEffect(() => {
    if (!finished || autoRan.current) return;
    autoRan.current = true;
    // Imtihon tugagan zahoti urinish yoziladi: baholash kechiksa yoki odam sahifadan
    // chiqib ketsa ham mock'dagi bo'lim "topshirilgan" bo'lib turadi.
    attemptId.current ??= addAttempt({ kind: "speaking", refId: refId ?? mock.id, title: mock.title });
    void speak("Thank you. That is the end of the speaking test.", { voice: voice.current, lang: "en-GB", rate: 0.95 });
    void Promise.resolve().then(() => assess());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finished]);

  if (idx === -1)
    return (
      <Shell backHref={backHref}>
        <div className="card p-8">
          <div className="text-xs font-semibold uppercase tracking-wider text-speaking">Speaking mock</div>
          <h1 className="mt-1 text-2xl font-bold">{mock.title}</h1>
          <ul className="mt-4 space-y-2 text-sm text-ink-700">
            <li>• <b>Part 1</b> — tanishuv savollari ({mock.part1.reduce((n, t) => n + t.questions.length, 0)} ta savol)</li>
            <li>• <b>Part 2</b> — cue card: 1 daqiqa tayyorgarlik, 2 daqiqagacha gapirish</li>
            <li>• <b>Part 3</b> — muhokama savollari ({mock.part3.questions.length} ta)</li>
            <li>• Imtihonchi savolni ovoz chiqarib beradi, so&apos;ng yozuv o&apos;zi boshlanadi. Savolni qayta eshitishingiz mumkin.</li>
            <li>• Javobingiz tugagach &quot;keyingi savol&quot;ni bosasiz; vaqt tugasa o&apos;zi o&apos;tadi.</li>
            <li>• Tinch xona tanlang, mikrofonni yaqin tuting. Imtihon taxminan 11–14 daqiqa.</li>
            <li>• Tugagach, AI javoblaringizni tinglab, IELTS&apos;ning 4 mezoni bo&apos;yicha band qo&apos;yadi.</li>
          </ul>
          <div className="mt-5 grid gap-2 sm:grid-cols-2">
            {([[true, "Imtihon rejimi", "Haqiqiy imtihondagidek: savol faqat ovozda, tayyorgarlik to'liq 1 daqiqa, ortga qaytib bo'lmaydi."], [false, "Mashq rejimi", "Savol ekranda ham yozilib turadi, tayyorgarlikni o'tkazib yuborish mumkin."]] as const).map(([v, t, d]) => (
              <button key={t} type="button" onClick={() => setStrict(v)} className={cn("rounded-2xl border-2 p-4 text-left", strict === v ? "border-ink-900 bg-ink-100" : "border-ink-200")}>
                <div className="font-extrabold">{t}</div>
                <div className="mt-1 text-sm text-ink-600">{d}</div>
              </button>
            ))}
          </div>
          {rec.error && <div className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{rec.error}</div>}
          <button
            onClick={() => {
              session.current = `${mock.id}:${Date.now()}`;
              void document.documentElement.requestFullscreen?.().catch(() => {});
              setIdx(0);
            }}
            className="btn-primary mt-6 w-full py-3 text-base"
          >
            <PlayCircle className="h-5 w-5" /> Boshlash (mikrofon kerak)
          </button>
        </div>
      </Shell>
    );

  if (idx >= steps.length)
    return (
      <Shell backHref={backHref}>
        <div className="card p-8">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-8 w-8 text-teal-500" />
            <div>
              <h1 className="text-xl font-bold">Speaking yakunlandi!</h1>
              <p className="text-sm text-ink-500">{done.length ? `${done.length} ta javob yozib olindi va saqlandi.` : "Ovoz yozilmadi — AI jim javoblar asosida baho qo'yadi."}</p>
            </div>
          </div>
          {ai ? (
            <div className="mt-6 space-y-4">
              <div className="flex items-center gap-5 rounded-3xl bg-amber-500 p-5 text-ink-900">
                <div className="num text-6xl">{formatBand(ai.overall)}</div>
                <div>
                  <div className="eyebrow">Taxminiy band</div>
                  <p className="mt-1 text-sm font-semibold leading-snug">{ai.summary}</p>
                </div>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                {CRITERIA.map(([k, label]) => (
                  <div key={k} className="rounded-2xl bg-ink-100 p-4">
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="text-sm font-bold">{label}</span>
                      <span className="num text-2xl">{formatBand(ai.criteria[k].band)}</span>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-ink-700">{ai.criteria[k].comment}</p>
                  </div>
                ))}
              </div>
              {ai.improvements.length > 0 && (
                <div className="rounded-2xl bg-ink-100 p-4">
                  <div className="text-sm font-bold">Nimani yaxshilash kerak</div>
                  <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-ink-700">
                    {ai.improvements.map((t) => (
                      <li key={t}>{t.replace(/\*\*/g, "")}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ) : (
            <div className="mt-6 rounded-3xl bg-ink-100 p-5">
              <div className="font-bold">{aiBusy ? "AI javoblaringizni tinglamoqda…" : "AI bahosi"}</div>
              <p className="mt-1 text-sm leading-relaxed text-ink-600">
                {aiBusy && aiProgress
                  ? aiProgress
                  : "AI yozuvlarni tinglaydi, aytganlaringizni matnga aylantiradi va IELTS'ning to'rt mezoni bo'yicha band qo'yadi. Bu 1–2 daqiqa olishi mumkin — sahifani yopmang."}
              </p>
              {aiError && <div className="mt-3 rounded-xl bg-red-500/15 p-3 text-sm font-medium text-red-700">{aiError}</div>}
              <button onClick={() => void assess()} disabled={aiBusy} className="btn-primary mt-4">
                {aiBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                {aiBusy ? "AI tinglayapti..." : "Qayta baholash"}
              </button>
            </div>
          )}

          <div className="mt-5 space-y-2">
            {(() => {
              const judged = done.filter((d) => d.sec >= 1 && !d.label.includes("Tanishuv"));
              return done.map((d, i) => {
                const a = ai?.answers[judged.indexOf(d)];
                return (
                  <div key={i} className="rounded-2xl border-2 border-ink-200 p-3">
                    <div className="flex flex-wrap items-center gap-3">
                      <div className="min-w-0 flex-1 text-sm font-bold">{d.label}</div>
                      <audio controls src={d.url} className="h-9" />
                    </div>
                    {a && (
                      <div className="mt-2 text-sm leading-relaxed">
                        <p className="font-serif italic text-ink-700">{a.transcript ? `“${a.transcript}”` : "(nutq eshitilmadi)"}</p>
                        {a.comment && <p className="mt-1 text-ink-600">{a.comment}</p>}
                      </div>
                    )}
                  </div>
                );
              });
            })()}
          </div>
          <div className="mt-6 flex gap-2">
            <Link href="/speaking/recordings" className="btn-secondary flex-1">Yozuvlarim</Link>
            <Link href={flow.next ?? backHref} className="btn-primary flex-1">Davom etish</Link>
          </div>
          {aiBusy && (
            <p className="mt-2 text-center text-xs font-semibold text-ink-500">
              Baholash orqa fonda davom etadi: bo&apos;lim mock sahifasida &quot;topshirilgan&quot; holatda qoladi, band esa hisoblangach paydo bo&apos;ladi.
            </p>
          )}
        </div>
      </Shell>
    );

  const part = step.part;
  const left = Math.max(step.maxSec - rec.seconds, 0);
  const TIP = { 1: "Qisqa va tabiiy javob bering: 2–3 gap yetarli.", 2: "1–2 daqiqa to'xtamay gapiring. Kartadagi bandlarni ketma-ket yoriting.", 3: "Fikringizni ayting, sababini tushuntiring va bitta misol keltiring." } as const;

  return (
    <Shell backHref={backHref} wide guard exam={strict}>
      {/* Qismlar va jarayon */}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {([1, 2, 3] as const).map((n) => (
          <span key={n} className={cn("flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-extrabold", n === part ? "bg-ink-900 text-white" : n < part ? "bg-emerald-500/15 text-emerald-700" : "bg-white text-ink-500")}>
            {n < part && <CheckCircle2 className="h-4 w-4" />} Part {n}
          </span>
        ))}
        <span className="ml-auto text-sm font-bold text-ink-500">Savol {idx + 1} / {steps.length}</span>
      </div>
      <div className="mb-4 h-2 overflow-hidden rounded-full bg-ink-200">
        <div className="h-full rounded-full bg-emerald-500 transition-all duration-500" style={{ width: `${((idx + (rec.recording ? 0.5 : 0)) / steps.length) * 100}%` }} />
      </div>

      <div className="card p-5 sm:p-8">
        {/* Imtihonchi */}
        <div className="flex items-center gap-4">
          <span className="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-full p-1.5" style={{ backgroundColor: "#ffffff", boxShadow: asking ? "0 0 0 4px #ff7a5f" : "0 0 0 2px rgba(0, 0, 0,0.08)" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/sections/speaking.webp" alt="" className="h-full w-full object-contain" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-bold uppercase tracking-wider text-ink-500">{step.label.split(" · ").slice(0, 2).join(" · ")}</div>
            <div className="text-lg font-extrabold">{asking ? "Imtihonchi savol bermoqda" : prep !== null ? "Tayyorlanish vaqti" : rec.recording ? "Sizning navbatingiz — gapiring" : "Tayyorlanmoqda…"}</div>
          </div>
          {asking && (
            <span className="flex h-8 items-end gap-1" aria-hidden>
              {[0, 1, 2, 3].map((k) => (
                <span key={k} className="w-1.5 animate-pulse rounded-full bg-amber-500" style={{ height: `${[60, 100, 75, 45][k]}%`, animationDelay: `${k * 140}ms` }} />
              ))}
            </span>
          )}
        </div>

        {/* Savol */}
        {step.cue ? (
          <div className="mt-5 rounded-3xl border-2 border-amber-500/50 bg-amber-500/15 p-5 sm:p-6">
            <div className="text-xs font-extrabold uppercase tracking-wider text-ink-600">Cue card</div>
            <div className="mt-1 font-serif text-xl font-semibold leading-snug sm:text-2xl">{step.cue.cue}</div>
            <div className="mt-3 text-sm font-bold text-ink-600">You should say:</div>
            <ul className="mt-1 list-disc space-y-1 pl-5 font-serif text-[17px]">
              {step.cue.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </div>
        ) : showText ? (
          <p className="mt-5 rounded-3xl bg-ink-100 p-5 font-serif text-2xl leading-snug sm:p-6 sm:text-3xl">{step.question}</p>
        ) : (
          <div className="mt-5 rounded-3xl bg-ink-100 p-5 text-center sm:p-6">
            <div className="text-[15px] font-semibold text-ink-600">Savolni tinglang. Eshitmay qolsangiz, imtihonchidan qayta so&apos;rashingiz mumkin (&quot;Savolni qayta eshitish&quot;).</div>
          </div>
        )}
        {!step.cue && !asking && (
          <div className="mt-3 flex flex-wrap gap-2">
            <button onClick={() => void speak(step.question, { voice: voice.current, lang: "en-GB", rate: 0.9 })} className="btn-secondary btn-sm"><Volume2 className="h-3.5 w-3.5" /> Savolni qayta eshitish</button>
            {!strict && <button onClick={() => setShowText(!showText)} className="btn-ghost btn-sm">{showText ? "Matnni yashirish" : "Matnini ko'rsatish"}</button>}
          </div>
        )}

        {/* Part 2: qoralama */}
        {step.cue && (prep !== null || rec.recording) && (
          <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} placeholder="Qoralama: kalit so'zlarni yozib oling" className="input mt-3 resize-y text-sm leading-relaxed" />
        )}

        {/* Harakat zonasi */}
        <div className="mt-6 flex flex-col items-center gap-4 rounded-3xl bg-ink-100 p-6 text-center">
          {asking && <div className="flex items-center gap-2 text-[15px] font-bold text-ink-600"><Volume2 className="h-5 w-5 animate-pulse" /> Tinglang… savol tugagach, yozuv o&apos;zi boshlanadi</div>}
          {prep !== null && (
            <>
              <div className="num text-6xl text-amber-600">{fmtTime(prep)}</div>
              <div className="text-sm font-semibold text-ink-600">O&apos;ylab oling va qoralama yozing. {strict ? "Vaqt tugagach, imtihonchi gapirishni so'raydi." : "Tayyor bo'lsangiz, kutmasdan boshlashingiz mumkin."}</div>
              {!strict && <button onClick={() => (skipPrep.current = true)} className="btn-primary">Tayyorman — gapirishni boshlash <ArrowRight className="h-4 w-4" /></button>}
            </>
          )}
          {rec.recording && (
            <>
              <div className="rec-pulse grid h-24 w-24 place-items-center rounded-full bg-red-500 text-white">
                <Mic className="h-10 w-10" />
              </div>
              <div className="w-full max-w-sm">
                <div className={cn("num text-3xl", left <= 10 ? "text-red-600" : "text-ink-900")}>{fmtTime(left)}</div>
                <div className="text-xs font-bold text-ink-500">vaqt qoldi · yozib olinmoqda</div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-ink-200">
                  <div className={cn("h-full rounded-full transition-all", left <= 10 ? "bg-red-500" : "bg-emerald-500")} style={{ width: `${(rec.seconds / step.maxSec) * 100}%` }} />
                </div>
              </div>
              <button onClick={next} className="btn-primary px-7 py-3 text-base">
                {idx === steps.length - 1 ? "Imtihonni yakunlash" : "Javobim tugadi — keyingi savol"} {idx === steps.length - 1 ? <Square className="h-4 w-4" /> : <ArrowRight className="h-4 w-4" />}
              </button>
            </>
          )}
          {!asking && prep === null && !rec.recording && !rec.error && <Loader2 className="h-6 w-6 animate-spin text-ink-500" />}
          {rec.error && (
            <div className="rounded-xl bg-red-500/15 p-3 text-sm font-medium text-red-700">
              {rec.error}
              <button onClick={() => rec.start()} className="ml-2 underline">Qayta urinish</button>
              <div className="mt-3">
                <button onClick={() => void next()} className="btn-secondary btn-sm">Yozuvsiz davom etish</button>
              </div>
            </div>
          )}
        </div>
        <p className="mt-4 flex items-center justify-center gap-2 text-center text-sm font-medium text-ink-500"><Lightbulb className="h-4 w-4 shrink-0" aria-hidden /> {TIP[part]}</p>
      </div>
    </Shell>
  );
}

/** Alohida, to'liq ekranli imtihon oynasi (yon menyusiz). */
function Shell({ children, backHref = "/speaking", wide, guard, exam }: { children: React.ReactNode; backHref?: string; wide?: boolean; guard?: boolean; exam?: boolean }) {
  const candidate = useCandidate();
  return (
    <div className={cn("flex min-h-dvh flex-col", exam && "exam-ui")}>
      {exam && (
        <header className="exam-bar flex h-12 shrink-0 items-center gap-3 px-3 sm:px-5">
          <div className="min-w-0 flex-1 truncate text-[13px] font-semibold">
            <span className="font-extrabold uppercase tracking-wider">Speaking</span>
            <span className="mx-2 opacity-50">|</span>
            <span>{candidate.name}</span>
            {candidate.no && <span className="opacity-80"> — {candidate.no}</span>}
          </div>
          <Link
            href={backHref}
            onClick={(e) => {
              if (!window.confirm("Imtihondan chiqasizmi? Tugallanmagan javoblar baholanmaydi.")) return e.preventDefault();
              if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
            }}
            className="exam-tool whitespace-nowrap px-3 py-1.5 text-[13px] font-bold"
          >
            Chiqish
          </Link>
        </header>
      )}
      <header className={cn("flex h-14 shrink-0 items-center justify-between gap-3 border-b-2 border-ink-200 bg-white px-3 sm:px-5", exam && "hidden")}>
        <Link
          href={backHref}
          onClick={(e) => {
            if (guard && !window.confirm("Imtihondan chiqasizmi? Tugallanmagan javoblar baholanmaydi.")) return e.preventDefault();
            if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
          }}
          className="btn-ghost btn-sm"
        >
          <ArrowLeft className="h-4 w-4" /> Chiqish
        </Link>
        <div className="min-w-0 truncate text-sm font-extrabold">IELTS Speaking Test</div>
        <ThemeToggle />
      </header>
      <div className={cn("mx-auto my-auto w-full px-4 py-6 sm:py-8", wide ? "max-w-3xl" : "max-w-2xl")}>{children}</div>
    </div>
  );
}
