"use client";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Loader2, Maximize2, Pause, Play, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

export interface LessonSlide {
  title: string;
  points: string[];
  /** Misol: "xato → to'g'ri" yoki namuna gap (bo'sh bo'lishi mumkin) */
  example: string;
  /** Ustozning shu slayddagi gapi (subtitr) */
  say: string;
}

const ACCENT = ["#f5b800", "#1296f8", "#ff5d47", "#10b981", "#8b5cf6", "#ec4899"];
/** Slayd ekranda qancha turadi: matn uzunligiga qarab, 7–20 soniya */
const duration = (s: LessonSlide) => Math.min(20, Math.max(7, `${s.title} ${s.points.join(" ")} ${s.example} ${s.say}`.split(/\s+/).length * 0.42));

/**
 * AI ustozning animatsion darsi: slaydlar o'zi almashadi (video kabi), har bir band
 * ketma-ket chiqadi, pastda ustozning gapi turadi. To'xtatish, orqaga qaytish va to'liq ekran bor.
 */
export function LessonPlayer({ slides, onRedo, busy }: { slides: LessonSlide[]; onRedo: () => void; busy: boolean }) {
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [t, setT] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const idx = Math.min(i, slides.length - 1);
  const slide = slides[idx];
  const total = duration(slide);
  const done = idx === slides.length - 1 && t >= total;

  useEffect(() => {
    if (!playing || done) return;
    const timer = setInterval(() => {
      setT((prev) => {
        if (prev + 0.1 < total) return prev + 0.1;
        if (idx < slides.length - 1) {
          setI(idx + 1);
          return 0;
        }
        return total;
      });
    }, 100);
    return () => clearInterval(timer);
  }, [playing, done, total, idx, slides.length]);

  const go = (n: number) => {
    setI(Math.max(0, Math.min(slides.length - 1, n)));
    setT(0);
  };
  const color = ACCENT[idx % ACCENT.length];

  return (
    <div>
      <div ref={stage} className="relative flex min-h-[460px] flex-col overflow-y-auto rounded-[28px] p-6 sm:min-h-[560px] sm:p-10" style={{ backgroundColor: "#22292b", color: "#ffffff" }}>
        {/* Qismlar chizig'i */}
        <div className="flex gap-1.5">
          {slides.map((_, k) => (
            <button key={k} onClick={() => go(k)} aria-label={`${k + 1}-qism`} className="h-1.5 flex-1 overflow-hidden rounded-full" style={{ backgroundColor: "rgba(255,255,255,0.18)" }}>
              <span className="block h-full rounded-full" style={{ width: `${k < idx ? 100 : k === idx ? Math.min(100, (t / total) * 100) : 0}%`, backgroundColor: color, transition: k === idx ? "width 100ms linear" : undefined }} />
            </button>
          ))}
        </div>

        <div key={idx} className="flex flex-1 flex-col justify-center py-6">
          <div className="lesson-in text-sm font-extrabold uppercase tracking-[0.16em]" style={{ color }}>{idx + 1} / {slides.length}</div>
          <h3 className="lesson-in plain-heading mt-2 max-w-4xl text-3xl font-extrabold leading-tight sm:text-[2.6rem]" style={{ color: "#ffffff", animationDelay: "120ms" }}>{slide.title}</h3>
          <ul className="mt-6 max-w-4xl space-y-3 sm:mt-8 sm:space-y-4">
            {slide.points.map((p, k) => (
              <li key={k} className="lesson-in flex gap-4 text-lg font-semibold leading-snug sm:text-2xl" style={{ animationDelay: `${500 + k * 900}ms` }}>
                <span className="mt-1 grid h-7 w-7 shrink-0 place-items-center rounded-full text-sm font-extrabold sm:h-8 sm:w-8" style={{ backgroundColor: color, color: "#22292b" }}>{k + 1}</span>
                <span>{p}</span>
              </li>
            ))}
          </ul>
          {slide.example && (
            <div className="lesson-in mt-6 max-w-4xl rounded-2xl px-5 py-4 text-base font-semibold leading-relaxed sm:mt-8 sm:text-xl" style={{ backgroundColor: "rgba(255,255,255,0.1)", borderLeft: `5px solid ${color}`, animationDelay: `${700 + slide.points.length * 900}ms` }}>
              {slide.example}
            </div>
          )}
        </div>

        {slide.say && <p className="mx-auto max-w-3xl text-center text-sm font-medium leading-relaxed sm:text-base" style={{ color: "rgba(255,255,255,0.75)" }}>{slide.say}</p>}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button onClick={() => go(idx - 1)} disabled={idx === 0} className="btn-secondary px-3" title="Oldingi"><ChevronLeft className="h-5 w-5" /></button>
          {done ? (
            <button onClick={() => { go(0); setPlaying(true); }} className="btn-primary px-6"><RotateCcw className="h-4 w-4" /> Boshidan</button>
          ) : (
            <button onClick={() => setPlaying(!playing)} className="btn-primary px-6">{playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />} {playing ? "To'xtatish" : "Davom etish"}</button>
          )}
          <button onClick={() => go(idx + 1)} disabled={idx === slides.length - 1} className="btn-secondary px-3" title="Keyingi"><ChevronRight className="h-5 w-5" /></button>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => void stage.current?.requestFullscreen?.()} className="btn-secondary btn-sm"><Maximize2 className="h-3.5 w-3.5" /> To&apos;liq ekran</button>
          <button onClick={onRedo} disabled={busy} className={cn("btn-ghost btn-sm", busy && "opacity-60")}>{busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />} Boshqacha tushuntir</button>
        </div>
      </div>
    </div>
  );
}
