"use client";
import { ThemeToggle } from "./ThemeToggle";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CheckCircle2, Loader2, Mic, PlayCircle, Sparkles, Square, Volume2 } from "lucide-react";
import type { SpeakingMock } from "@/content/types";
import { loadVoices, pickVoice, speak } from "@/lib/tts";
import { saveRecording } from "@/lib/recordings";
import { aiFetch } from "@/lib/account";
import { addAttempt } from "@/lib/storage";
import { formatBand } from "@/lib/scoring";
import type { SpeakingAssessmentT } from "@/app/api/ai/speaking/assess/route";
import { cn, fmtTime } from "@/lib/utils";
import { useRecorder } from "./useRecorder";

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
  const steps = useMemo<Step[]>(() => {
    const s: Step[] = [];
    mock.part1.forEach((t) => t.questions.forEach((q, i) => s.push({ part: 1, label: `Part 1 · ${t.topic} · ${i + 1}`, question: q, maxSec: 45 })));
    s.push({ part: 2, label: "Part 2 · Cue card", question: mock.part2.cue, cue: mock.part2, maxSec: 120, prepSec: 60 });
    if (mock.part2.followUp) s.push({ part: 2, label: "Part 2 · Follow-up", question: mock.part2.followUp, maxSec: 30 });
    mock.part3.questions.forEach((q, i) => s.push({ part: 3, label: `Part 3 · ${mock.part3.topic} · ${i + 1}`, question: q, maxSec: 75 }));
    return s;
  }, [mock]);

  const [idx, setIdx] = useState(-1); // -1 = kirish, steps.length = yakun
  const [prep, setPrep] = useState<number | null>(null);
  const [asking, setAsking] = useState(false);
  const [done, setDone] = useState<{ label: string; question: string; url: string; sec: number; blob: Blob }[]>([]);
  const [ai, setAi] = useState<SpeakingAssessmentT | null>(null);
  const [aiBusy, setAiBusy] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const session = useRef("");
  const [showText, setShowText] = useState(false);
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
      setShowText(false);
      if (step.lead) await speak(step.lead, { voice: voice.current, lang: "en-GB", rate: 0.95 });
      if (cancelled) return;
      await speak(step.question, { voice: voice.current, lang: "en-GB", rate: 0.95 });
      if (cancelled) return;
      setAsking(false);
      if (step.prepSec) {
        for (let s = step.prepSec; s > 0; s--) {
          if (cancelled) return;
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
      // Juda qisqa (1 soniyadan kam) yozuvlar tashlab yuboriladi
      const items = done.filter((d) => d.sec >= 1);
      if (!items.length) throw new Error("Baholash uchun yozuv yo'q.");
      const answers = await Promise.all(items.map(async (d) => ({ label: d.label, question: d.question, mime: d.blob.type || "audio/webm", audio: await toBase64(d.blob) })));
      const res = await aiFetch("/api/ai/speaking/assess", { title: mock.title, answers });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error ?? "Xatolik");
      setAi(j as SpeakingAssessmentT);
      addAttempt({ kind: "speaking", refId: refId ?? mock.id, title: mock.title, band: j.overall, feedback: j });
    } catch (e) {
      setAiError((e as Error).message);
    } finally {
      setAiBusy(false);
    }
  }

  // Imtihon tugadi: imtihonchi xayrlashadi va AI darhol baholashni boshlaydi
  const finished = idx >= steps.length && idx !== -1;
  const autoRan = useRef(false);
  useEffect(() => {
    if (!finished || autoRan.current) return;
    autoRan.current = true;
    void speak("Thank you. That is the end of the speaking test.", { voice: voice.current, lang: "en-GB", rate: 0.95 });
    if (done.some((d) => d.sec >= 1)) void Promise.resolve().then(() => assess());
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
            <li>• <b>Haqiqiy imtihondagidek:</b> imtihonchi savolni faqat ovoz bilan beradi — matni ko&apos;rinmaydi (kerak bo&apos;lsa, qayta eshitishingiz yoki matnini ochishingiz mumkin).</li>
            <li>• Savoldan so&apos;ng yozuv o&apos;zi boshlanadi. Ortga qaytib bo&apos;lmaydi, vaqt tugasa keyingi savolga o&apos;tiladi.</li>
            <li>• Tinch xona tanlang, mikrofonni yaqin tuting. Imtihon taxminan 11–14 daqiqa.</li>
            <li>• Tugagach, AI javoblaringizni tinglab, IELTS&apos;ning 4 mezoni bo&apos;yicha band qo&apos;yadi.</li>
          </ul>
          {rec.error && <div className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{rec.error}</div>}
          <button
            onClick={() => {
              session.current = `${mock.id}:${Date.now()}`;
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
              <p className="text-sm text-ink-500">{done.length} ta javob yozib olindi va saqlandi.</p>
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
                AI yozuvlarni tinglaydi, aytganlaringizni matnga aylantiradi va IELTS&apos;ning to&apos;rt mezoni bo&apos;yicha band qo&apos;yadi. Bu 1–2 daqiqa olishi mumkin — sahifani yopmang.
              </p>
              {aiError && <div className="mt-3 rounded-xl bg-red-500/15 p-3 text-sm font-medium text-red-700">{aiError}</div>}
              <button onClick={() => void assess()} disabled={aiBusy || done.length === 0} className="btn-primary mt-4">
                {aiBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                {aiBusy ? "AI tinglayapti..." : "Qayta baholash"}
              </button>
            </div>
          )}

          <div className="mt-5 space-y-2">
            {(() => {
              const judged = done.filter((d) => d.sec >= 1);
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
            <Link href={backHref} className="btn-primary flex-1">Davom etish</Link>
          </div>
        </div>
      </Shell>
    );

  return (
    <Shell backHref={backHref}>
      <div className="mb-4 flex items-center gap-3">
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-ink-200">
          <div className="h-full bg-teal-500 transition-all" style={{ width: `${(idx / steps.length) * 100}%` }} />
        </div>
        <span className="text-xs font-semibold text-ink-500">
          {idx + 1}/{steps.length}
        </span>
      </div>
      <div className="card p-6 sm:p-8">
        <div className="chip bg-teal-50 text-teal-700">{step.label}</div>
        {step.cue ? (
          <div className="mt-4 rounded-3xl border border-amber-500/40 bg-amber-400/20 p-6">
            <div className="font-serif text-lg font-semibold">{step.cue.cue}</div>
            <div className="mt-2 text-sm text-ink-600">You should say:</div>
            <ul className="mt-1 list-disc space-y-1 pl-5 font-serif">
              {step.cue.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="mt-4 rounded-3xl bg-ink-900 p-6 text-white">
            <div className="flex items-center gap-4">
              <span className={cn("grid h-14 w-14 shrink-0 place-items-center rounded-full bg-amber-500 text-lg font-extrabold text-ink-900", asking && "animate-pulse")}>S</span>
              <div className="min-w-0">
                <div className="text-sm font-extrabold">Examiner</div>
                <div className="text-sm text-white/65">{asking ? "Savol bermoqda — tinglang" : "Javobingizni kutmoqda"}</div>
              </div>
            </div>
            {showText ? (
              <p className="mt-4 font-serif text-xl leading-snug">{step.question}</p>
            ) : (
              <p className="mt-4 text-sm text-white/55">Savol matni yashirilgan — haqiqiy imtihonda ham faqat eshitasiz.</p>
            )}
            {!asking && (
              <div className="mt-4 flex flex-wrap gap-2">
                <button onClick={() => void speak(step.question, { voice: voice.current, lang: "en-GB", rate: 0.9 })} className="rounded-full bg-white/10 px-4 py-2 text-xs font-bold hover:bg-white/20">
                  <Volume2 className="mr-1.5 inline h-3.5 w-3.5" /> Qayta eshitish
                </button>
                <button onClick={() => setShowText(!showText)} className="rounded-full bg-white/10 px-4 py-2 text-xs font-bold hover:bg-white/20">{showText ? "Matnni yashirish" : "Matnini ko'rsatish"}</button>
              </div>
            )}
          </div>
        )}
        {step.cue && (prep !== null || rec.recording) && (
          <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={4} placeholder="Qoralama: kalit so'zlarni yozib oling (imtihonda qog'oz va qalam beriladi)" className="input mt-3 resize-y text-sm leading-relaxed" />
        )}

        <div className="mt-8 flex flex-col items-center gap-3">
          {asking && (
            <div className="flex items-center gap-2 text-sm text-ink-500">
              <Volume2 className="h-4 w-4 animate-pulse" /> Imtihonchi savol bermoqda...
            </div>
          )}
          {prep !== null && (
            <div className="text-center">
              <div className="text-5xl font-semibold tabular-nums text-amber-500">{prep}</div>
              <div className="text-sm text-ink-500">Tayyorgarlik vaqti — yuqoridagi maydonga qoralama yozing</div>
              <button onClick={() => setPrep(0)} className="btn-ghost btn-sm mt-2 hidden">O&apos;tkazib yuborish</button>
            </div>
          )}
          {rec.recording && (
            <>
              <div className="rec-pulse grid h-20 w-20 place-items-center rounded-full bg-red-500 text-white">
                <Mic className="h-8 w-8" />
              </div>
              <div className={cn("font-mono text-lg font-semibold tabular-nums", step.maxSec - rec.seconds <= 10 ? "text-red-600" : "text-ink-800")}>
                {fmtTime(rec.seconds)} / {fmtTime(step.maxSec)}
              </div>
              <button onClick={next} className="btn-primary">
                {idx === steps.length - 1 ? <Square className="h-4 w-4" /> : <ArrowRight className="h-4 w-4" />}
                {idx === steps.length - 1 ? "Yakunlash" : "Javob tugadi — keyingi savol"}
              </button>
            </>
          )}
          {rec.error && (
            <div className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
              {rec.error}
              <button onClick={() => rec.start()} className="ml-2 underline">Qayta urinish</button>
            </div>
          )}
        </div>
      </div>
    </Shell>
  );
}

function Shell({ children, backHref = "/speaking" }: { children: React.ReactNode; backHref?: string }) {
  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <div className="mb-4 flex items-center justify-between">
        <Link href={backHref} className="btn-ghost btn-sm -ml-2">
          <ArrowLeft className="h-4 w-4" /> Orqaga
        </Link>
        <ThemeToggle />
      </div>
      {children}
    </div>
  );
}
