"use client";
import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";
import { Pause, Play, RotateCcw, Volume2, Gauge } from "lucide-react";
import { ACCENT_LANG, loadVoices, pickVoice, speak } from "@/lib/tts";
import { cn } from "@/lib/utils";
import type { RunnerPart } from "./types";

export interface PlayerHandle {
  startExam: () => void;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Listening audio. Haqiqiy audio fayl bo'lsa — <audio>, bo'lmasa brauzer TTS skriptni rollar bo'yicha o'qiydi.
 * Exam: butun test bir marta, to'xtovsiz, har bo'lim oldidan 30 soniya savollarni o'qish vaqti.
 * Practice: joriy bo'limni to'xtatish/qayta boshlash/tezlik.
 */
export const ListeningPlayer = forwardRef<
  PlayerHandle,
  {
    parts: RunnerPart[];
    mode: "exam" | "practice";
    current: number;
    onPartChange: (i: number) => void;
    onFinished: () => void;
    onLine?: (partIdx: number, line: number) => void;
    /** Barcha qismlar uchun bitta umumiy audio */
    commonAudio?: string;
  }
>(function ListeningPlayer({ parts, mode, current, onPartChange, onFinished, onLine, commonAudio }, ref) {
  const token = useRef(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [line, setLine] = useState(0);
  const [prep, setPrep] = useState<number | null>(null);
  const [rate, setRate] = useState(0.95);
  const [status, setStatus] = useState<string>("");
  const [examDone, setExamDone] = useState(false);
  const rateRef = useRef(rate);
  rateRef.current = rate;

  const stopAll = useCallback(() => {
    token.current++;
    if (typeof speechSynthesis !== "undefined") speechSynthesis.cancel();
    audioRef.current?.pause();
    setPlaying(false);
  }, []);

  useEffect(() => stopAll, [stopAll]);

  const playPart = useCallback(
    async (i: number, from: number, my: number) => {
      const L = parts[i].listening!;
      if (L.audioUrl) {
        const a = audioRef.current ?? new Audio();
        audioRef.current = a;
        a.src = L.audioUrl;
        a.playbackRate = mode === "practice" ? rateRef.current / 0.95 : 1;
        // Audio ochilmasa yoki yuklanmasa, test "eshittirilmoqda" holatida qotib qolmasin — keyingi qismga o'tiladi
        const played = await a.play().then(() => true).catch(() => false);
        if (!played) return;
        await new Promise<void>((res) => {
          a.onended = () => res();
          a.onerror = () => res();
          const iv = setInterval(() => {
            if (my !== token.current) {
              clearInterval(iv);
              res();
            }
          }, 300);
        });
        return;
      }
      const voices = await loadVoices();
      const genderCount: Record<string, number> = {};
      const map: Record<string, SpeechSynthesisVoice | undefined> = {};
      for (const [sp, g] of Object.entries(L.voices)) {
        const k = genderCount[g] ?? 0;
        genderCount[g] = k + 1;
        map[sp] = pickVoice(voices, L.accent, g, k);
      }
      for (let li = from; li < L.script.length; li++) {
        if (my !== token.current) return;
        setLine(li);
        onLine?.(i, li);
        const s = L.script[li];
        const g = L.voices[s.speaker] ?? "female";
        await speak(s.text, {
          voice: map[s.speaker],
          lang: ACCENT_LANG[L.accent],
          rate: mode === "exam" ? 0.95 : rateRef.current,
          pitch: g === "male" ? 0.9 : 1.05,
        });
        await sleep(250);
      }
    },
    [parts, mode, onLine],
  );

  const startExam = useCallback(async () => {
    stopAll();
    const my = token.current;
    setPlaying(true);
    if (commonAudio) {
      // Umumiy audio: yozuvning o'zida ko'rsatmalar va pauzalar bor — boshidan oxirigacha bir marta eshittiriladi
      setStatus("Audio eshittirilmoqda — qismlar orasida o'zingiz o'ting");
      const a = audioRef.current ?? new Audio();
      audioRef.current = a;
      a.src = commonAudio;
      await a.play().catch(() => {});
      await new Promise<void>((res) => {
        a.onended = () => res();
        a.onerror = () => res();
        const iv = setInterval(() => {
          if (my !== token.current) {
            clearInterval(iv);
            res();
          }
        }, 300);
      });
      if (my !== token.current) return;
      setPlaying(false);
      setExamDone(true);
      setStatus("Audio tugadi");
      onFinished();
      return;
    }
    for (let i = 0; i < parts.length; i++) {
      if (my !== token.current) return;
      onPartChange(i);
      setStatus(`${parts[i].label}: savollarni o'qib chiqing`);
      const first = parts[i].groups[0]?.questions[0]?.number;
      const last = parts[i].groups.at(-1)?.questions.at(-1)?.number;
      await speak(`${parts[i].label}. ${parts[i].listening!.context} First, you have some time to look at questions ${first} to ${last}.`, {
        lang: "en-GB",
        rate: 0.95,
      });
      for (let s = 30; s > 0; s--) {
        if (my !== token.current) return;
        setPrep(s);
        await sleep(1000);
      }
      setPrep(null);
      setStatus(`${parts[i].label} eshittirilmoqda`);
      await playPart(i, 0, my);
    }
    if (my !== token.current) return;
    setPlaying(false);
    setExamDone(true);
    setStatus("Audio tugadi");
    await speak("That is the end of the listening test. You now have two minutes to check your answers.", { lang: "en-GB", rate: 0.95 });
    onFinished();
  }, [parts, playPart, onPartChange, onFinished, stopAll, commonAudio]);

  useImperativeHandle(ref, () => ({ startExam }), [startExam]);

  // Practice: bo'lim almashsa — to'xtatamiz
  useEffect(() => {
    if (mode === "practice" && !commonAudio) {
      stopAll();
      setLine(0);
    }
  }, [current, mode, stopAll, commonAudio]);

  const practicePlay = async (from: number) => {
    stopAll();
    const my = token.current;
    setPlaying(true);
    await playPart(current, from, my);
    if (my === token.current) setPlaying(false);
  };

  const L = parts[current]?.listening;
  const total = L?.script.length ?? 1;
  const pct = Math.round(((line + (playing ? 0.5 : 0)) / total) * 100);

  if (mode === "exam")
    return (
      <div className="flex items-center gap-3 rounded-xl border border-violet-200 bg-violet-50 px-4 py-2.5 text-sm">
        <Volume2 className={cn("h-5 w-5 text-violet-600", playing && "animate-pulse")} />
        <div className="font-medium text-violet-900">
          {prep !== null ? `Savollarni o'qish vaqti: ${prep} s` : status || "Audio tayyor"}
        </div>
        {!examDone && <div className="ml-auto text-xs text-violet-600">Audio faqat bir marta eshittiriladi</div>}
      </div>
    );

  // Mashq rejimi, umumiy audio: oddiy pleyer — istalgan joyga surish mumkin
  if (commonAudio)
    return (
      <div className="rounded-xl border border-violet-200 bg-violet-50 px-3 py-2">
        <audio controls src={commonAudio} className="w-full" />
        <div className="mt-1 text-[11px] text-violet-700">Barcha qismlar bitta audioda. Kerakli joyga surib tinglang.</div>
      </div>
    );

  // Mashq rejimi, qismning o'z audiosi: oddiy pleyer — to'xtatish, orqaga qaytarish va surish mumkin
  if (L?.audioUrl)
    return (
      <div className="rounded-xl border border-violet-200 bg-violet-50 px-3 py-2">
        <div className="mb-1 text-xs font-semibold text-violet-800">{parts[current]?.label}</div>
        <audio key={L.audioUrl} controls preload="metadata" src={L.audioUrl} className="w-full" />
      </div>
    );

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-violet-200 bg-violet-50 px-3 py-2">
      <button
        onClick={() => (playing ? stopAll() : practicePlay(line >= total - 1 ? 0 : line))}
        className="grid h-10 w-10 place-items-center rounded-full bg-violet-600 text-white hover:bg-violet-700"
        title={playing ? "To'xtatish" : "Eshittirish"}
      >
        {playing ? <Pause className="h-5 w-5" /> : <Play className="ml-0.5 h-5 w-5" />}
      </button>
      <button onClick={() => practicePlay(0)} className="btn-ghost btn-sm" title="Boshidan">
        <RotateCcw className="h-4 w-4" />
      </button>
      <div className="min-w-[120px] flex-1">
        <div className="mb-1 flex justify-between text-xs text-violet-800">
          <span className="font-semibold">{parts[current]?.label}</span>
          <span>
            {Math.min(line + 1, total)}/{total} replika
          </span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-violet-200">
          <div className="h-full bg-violet-600 transition-all" style={{ width: `${pct}%` }} />
        </div>
      </div>
      <label className="flex items-center gap-1 text-xs text-violet-800">
        <Gauge className="h-4 w-4" />
        <select value={rate} onChange={(e) => setRate(Number(e.target.value))} className="rounded-md border border-violet-200 bg-white px-1.5 py-1">
          <option value={0.75}>0.75x</option>
          <option value={0.95}>1x</option>
          <option value={1.15}>1.2x</option>
        </select>
      </label>
      {!L?.audioUrl && <div className="w-full text-[11px] text-violet-500">Namuna ovoz: brauzer TTS (haqiqiy audio yuklanganda avtomatik almashadi)</div>}
    </div>
  );
});
