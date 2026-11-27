"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CheckCircle2, Mic, PlayCircle, Square, Volume2 } from "lucide-react";
import type { SpeakingMock } from "@/content/types";
import { loadVoices, pickVoice, speak } from "@/lib/tts";
import { saveRecording } from "@/lib/recordings";
import { cn, fmtTime } from "@/lib/utils";
import { useRecorder } from "./useRecorder";

interface Step {
  part: 1 | 2 | 3;
  label: string;
  question: string;
  cue?: { cue: string; points: string[] };
  maxSec: number;
  prepSec?: number;
}

export function SpeakingMockRunner({ mock }: { mock: SpeakingMock }) {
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
  const [done, setDone] = useState<{ label: string; url: string; sec: number }[]>([]);
  const session = useRef("");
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
      const intro = step.cue ? "Now I'm going to give you a topic. You have one minute to prepare. " : "";
      await speak(intro + step.question, { voice: voice.current, lang: "en-GB", rate: 0.95 });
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
        await speak("Please start speaking now.", { voice: voice.current, lang: "en-GB" });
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
      setDone((d) => [...d, { label: cur.label, url: URL.createObjectURL(r.blob), sec: r.durationSec }]);
    }
    setPrep(null);
    setIdx((i) => i + 1);
  }

  if (idx === -1)
    return (
      <Shell>
        <div className="card p-8">
          <div className="text-xs font-semibold uppercase tracking-wider text-speaking">Speaking mock</div>
          <h1 className="mt-1 text-2xl font-bold">{mock.title}</h1>
          <ul className="mt-4 space-y-2 text-sm text-ink-700">
            <li>• <b>Part 1</b> — tanishuv savollari ({mock.part1.reduce((n, t) => n + t.questions.length, 0)} ta savol)</li>
            <li>• <b>Part 2</b> — cue card: 1 daqiqa tayyorgarlik, 2 daqiqagacha gapirish</li>
            <li>• <b>Part 3</b> — muhokama savollari ({mock.part3.questions.length} ta)</li>
            <li>• Imtihonchi savolni ovoz chiqarib o&apos;qiydi, so&apos;ng yozuv avtomatik boshlanadi.</li>
            <li>• Barcha javoblaringiz &quot;Yozuvlarim&quot; bo&apos;limida saqlanadi.</li>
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
      <Shell>
        <div className="card p-8">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-8 w-8 text-teal-500" />
            <div>
              <h1 className="text-xl font-bold">Mock yakunlandi!</h1>
              <p className="text-sm text-ink-500">{done.length} ta javob yozib olindi va saqlandi.</p>
            </div>
          </div>
          <div className="mt-5 space-y-2">
            {done.map((d, i) => (
              <div key={i} className="flex flex-wrap items-center gap-3 rounded-xl border border-ink-200 p-3">
                <div className="min-w-0 flex-1 text-sm font-medium">{d.label}</div>
                <audio controls src={d.url} className="h-9" />
              </div>
            ))}
          </div>
          <div className="mt-6 flex gap-2">
            <Link href="/speaking/recordings" className="btn-primary flex-1">Yozuvlarim</Link>
            <Link href="/speaking" className="btn-secondary flex-1">Speaking bo&apos;limi</Link>
          </div>
        </div>
      </Shell>
    );

  return (
    <Shell>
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
          <p className="mt-4 font-serif text-2xl leading-snug text-ink-900">{step.question}</p>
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
              <div className="text-sm text-ink-500">Tayyorgarlik vaqti — qoralama qiling</div>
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

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <Link href="/speaking" className="btn-ghost btn-sm -ml-2 mb-4">
        <ArrowLeft className="h-4 w-4" /> Speaking
      </Link>
      {children}
    </div>
  );
}
