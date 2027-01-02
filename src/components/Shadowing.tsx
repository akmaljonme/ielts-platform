"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Mic, Play, Square, Volume2, Save, Check, Repeat, Lightbulb } from "lucide-react";
import type { ShadowingClip } from "@/content/types";
import { ACCENT_LANG, loadVoices, pickVoice, speak } from "@/lib/tts";
import { saveRecording } from "@/lib/recordings";
import { cn, fmtTime, isVideoFile, toEmbed } from "@/lib/utils";
import { useRecorder } from "./useRecorder";

type Take = { url: string; blob: Blob; durationSec: number; saved?: boolean };

export function Shadowing({ clip }: { clip: ShadowingClip }) {
  const rec = useRecorder();
  const [active, setActive] = useState<number | "all" | null>(null); // hozir yozilayotgan qator
  const [takes, setTakes] = useState<Record<string, Take>>({});
  const [speaking, setSpeaking] = useState<number | "all" | null>(null);
  const [rate, setRate] = useState(0.9);
  const voice = useRef<SpeechSynthesisVoice | undefined>(undefined);
  const audio = useRef<HTMLAudioElement | null>(null);

  const playback = useRef(0);

  function cancelPlayback() {
    playback.current++;
    window.speechSynthesis?.cancel();
    audio.current?.pause();
  }

  function stop() {
    cancelPlayback();
    setSpeaking(null);
  }

  useEffect(() => {
    loadVoices().then((v) => (voice.current = pickVoice(v, clip.accent, "female")));
    return cancelPlayback;
  }, [clip.accent, clip.id]);

  async function listen(i: number | "all") {
    cancelPlayback();
    const run = playback.current;
    setSpeaking(i);
    const lines = i === "all" ? clip.script : [clip.script[i]];
    for (const line of lines) {
      await speak(line, { voice: voice.current, lang: ACCENT_LANG[clip.accent], rate });
      if (run !== playback.current) return false;
    }
    setSpeaking(null);
    return true;
  }

  async function toggleRecord(i: number | "all") {
    if (rec.recording) {
      const r = await rec.stop();
      if (r && active !== null) setTakes((t) => ({ ...t, [String(active)]: { ...r, url: URL.createObjectURL(r.blob) } }));
      setActive(null);
      return;
    }
    stop();
    if (await rec.start()) setActive(i);
  }

  function playTake(key: string) {
    stop();
    audio.current = new Audio(takes[key].url);
    audio.current.play();
  }

  async function compare(i: number) {
    if (await listen(i)) playTake(String(i));
  }

  async function save(key: string) {
    const t = takes[key];
    await saveRecording({
      id: crypto.randomUUID(),
      kind: "shadowing",
      refId: clip.id,
      title: clip.title,
      label: key === "all" ? "To'liq matn" : `${Number(key) + 1}-gap`,
      blob: t.blob,
      durationSec: t.durationSec,
      at: Date.now(),
    });
    setTakes((x) => ({ ...x, [key]: { ...t, saved: true } }));
  }

  const recBtn = (k: number | "all") => {
    const on = rec.recording && active === k;
    return (
      <button
        onClick={() => toggleRecord(k)}
        disabled={rec.recording && !on}
        className={cn("btn btn-sm", on ? "rec-pulse bg-red-500 text-white" : "border border-ink-200 bg-white text-ink-700 hover:bg-ink-50")}
      >
        {on ? <Square className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />} {on ? fmtTime(rec.seconds) : "Yozish"}
      </button>
    );
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <Link href="/shadowing" className="btn-ghost btn-sm -ml-2 mb-4">
        <ArrowLeft className="h-4 w-4" /> Shadowing
      </Link>
      <div className="mb-1 flex items-center gap-2">
        <span className="chip bg-teal-50 text-teal-700">{clip.accent === "american" ? "🇺🇸 American" : "🇬🇧 British"}</span>
        <span className="chip bg-ink-100 text-ink-600">{clip.level}</span>
      </div>
      <h1 className="h-section">{clip.title}</h1>
      <p className="mt-1 text-sm text-ink-500">{clip.speaker}</p>

      <div className="mt-6 overflow-hidden rounded-2xl bg-ink-900">
        {clip.videoUrl ? (
          <div className="aspect-video">
            {isVideoFile(clip.videoUrl) ? (
              <video src={clip.videoUrl} controls className="h-full w-full" />
            ) : (
              <iframe src={toEmbed(clip.videoUrl)} className="h-full w-full" allowFullScreen title={clip.title} />
            )}
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-4 p-5 text-white">
            <button aria-label={speaking === "all" ? "Namunani to‘xtatish" : "Namunani tinglash"} onClick={() => speaking === "all" ? stop() : listen("all")} className="grid h-14 w-14 place-items-center rounded-full bg-teal-500 hover:bg-teal-400">
              {speaking === "all" ? <Square className="h-5 w-5" /> : <Play className="ml-0.5 h-6 w-6" />}
            </button>
            <div className="flex-1">
              <div className="font-semibold">Namunani tinglash</div>
              <div className="text-sm text-white/60">Video hali yuklanmagan — hozircha AI ovoz ({clip.accent === "american" ? "en-US" : "en-GB"}) o&apos;qiydi</div>
            </div>
            <label className="text-xs text-white/70">
              Tezlik{" "}
              <select value={rate} onChange={(e) => setRate(Number(e.target.value))} className="ml-1 rounded bg-white/10 px-2 py-1 text-white">
                <option value={0.7}>0.7x</option>
                <option value={0.9}>1x</option>
                <option value={1.05}>1.2x</option>
              </select>
            </label>
          </div>
        )}
      </div>

      {rec.error && <div className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{rec.error}</div>}

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_280px]">
        <div className="card divide-y divide-ink-100">
          <div className="flex items-center justify-between p-4">
            <div className="font-semibold">Skript — gapma-gap</div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-ink-500">To&apos;liq matn:</span>
              {recBtn("all")}
              {takes.all && (
                <>
                  <button onClick={() => playTake("all")} className="btn-secondary btn-sm">
                    <Play className="h-3.5 w-3.5" /> Mening
                  </button>
                  <SaveBtn saved={takes.all.saved} onClick={() => save("all")} />
                </>
              )}
            </div>
          </div>
          {clip.script.map((line, i) => {
            const take = takes[String(i)];
            return (
              <div key={i} className={cn("p-4 transition", (speaking === i || (rec.recording && active === i)) && "bg-teal-50/60")}>
                <div className="flex gap-3">
                  <span className="mt-1 text-xs font-bold text-ink-400">{i + 1}</span>
                  <p className="flex-1 font-serif text-lg leading-relaxed text-ink-900">{line}</p>
                </div>
                <div className="ml-6 mt-2 flex flex-wrap items-center gap-2">
                  {!clip.videoUrl && (
                    <button onClick={() => speaking === i ? stop() : listen(i)} className="btn-secondary btn-sm">
                      {speaking === i ? <><Square className="h-3.5 w-3.5" /> To‘xtatish</> : <><Volume2 className="h-3.5 w-3.5" /> Tinglash</>}
                    </button>
                  )}
                  {recBtn(i)}
                  {take && (
                    <>
                      <button onClick={() => playTake(String(i))} className="btn-secondary btn-sm">
                        <Play className="h-3.5 w-3.5" /> Mening ({fmtTime(take.durationSec)})
                      </button>
                      {!clip.videoUrl && (
                        <button onClick={() => compare(i)} className="btn-secondary btn-sm border-teal-200 text-teal-700">
                          <Repeat className="h-3.5 w-3.5" /> Solishtirish
                        </button>
                      )}
                      <SaveBtn saved={take.saved} onClick={() => save(String(i))} />
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
        <div className="space-y-4">
          <div className="card p-5">
            <div className="mb-2 flex items-center gap-2 font-semibold">
              <Lightbulb className="h-4 w-4 text-amber-500" /> Nimaga e&apos;tibor berish kerak
            </div>
            <ul className="list-disc space-y-2 pl-5 text-sm text-ink-700">
              {clip.focus.map((f, i) => (
                <li key={i}>{f}</li>
              ))}
            </ul>
          </div>
          <div className="card p-5 text-sm text-ink-600">
            <div className="mb-2 font-semibold text-ink-900">Shadowing tartibi</div>
            <ol className="list-decimal space-y-1 pl-5">
              <li>Avval butun namunani 2 marta tinglang.</li>
              <li>Har bir gapni tinglab, darhol takrorlang va yozib oling.</li>
              <li>&quot;Solishtirish&quot; bilan namunani va o&apos;zingizni ketma-ket eshiting.</li>
              <li>Urg&apos;u, ohang va bog&apos;lanishlar o&apos;xshaguncha qaytaring.</li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}

function SaveBtn({ saved, onClick }: { saved?: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick} disabled={saved} className="btn-ghost btn-sm">
      {saved ? <Check className="h-3.5 w-3.5 text-teal-600" /> : <Save className="h-3.5 w-3.5" />} {saved ? "Saqlandi" : "Saqlash"}
    </button>
  );
}
