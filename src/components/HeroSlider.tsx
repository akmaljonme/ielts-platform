"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

const DURATION = 7000;

/**
 * Bosh sahifa slayderi. Avtomatik almashadi (kursor ustida yoki fokusda to'xtaydi);
 * strelkalar, yorliqlar, klaviatura (← →) va barmoq bilan surish ishlaydi.
 */
export function HeroSlider({ slides }: { slides: { key: string; label: string; node: React.ReactNode }[] }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [auto, setAuto] = useState(true);
  const n = slides.length;
  const go = useCallback((k: number) => setI(((k % n) + n) % n), [n]);
  const startX = useRef<number | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setAuto(!mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    if (paused || !auto) return;
    const t = setTimeout(() => go(i + 1), DURATION);
    return () => clearTimeout(t);
  }, [i, paused, auto, go]);

  return (
    <section
      className="mx-auto max-w-6xl px-4 pb-14 pt-10 sm:px-6 lg:pt-16"
      aria-roledescription="carousel"
      aria-label="Platforma imkoniyatlari"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(i + 1);
        if (e.key === "ArrowLeft") go(i - 1);
      }}
      onPointerDown={(e) => (startX.current = e.clientX)}
      onPointerUp={(e) => {
        if (startX.current === null) return;
        const dx = e.clientX - startX.current;
        startX.current = null;
        if (Math.abs(dx) > 60) go(i + (dx < 0 ? 1 : -1));
      }}
    >
      {/* Slaydlar bitta katakda ustma-ust: balandlik eng uzun slaydga teng, sahifa "sakramaydi" */}
      <div className="grid">
        {slides.map((s, k) => (
          <div
            key={s.key}
            role="group"
            aria-roledescription="slide"
            aria-label={`${k + 1} / ${n}: ${s.label}`}
            aria-hidden={k !== i}
            inert={k !== i}
            className={cn("slide col-start-1 row-start-1 transition-opacity duration-300", k === i ? "is-active opacity-100" : "pointer-events-none opacity-0")}
          >
            {s.node}
          </div>
        ))}
      </div>

      <div className="mt-8 flex items-center gap-3">
        <div className="flex flex-1 flex-wrap gap-1.5">
          {slides.map((s, k) => (
            <button
              key={s.key}
              onClick={() => go(k)}
              aria-label={`${s.label} slaydiga o'tish`}
              aria-current={k === i}
              className={cn(
                "relative overflow-hidden rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors",
                k === i ? "border-ink-900 bg-white text-ink-900" : "border-ink-200 bg-white text-ink-500 hover:border-ink-400 hover:text-ink-800",
              )}
            >
              {k === i && auto && !paused && <span key={i} className="slide-bar absolute inset-x-0 bottom-0 h-0.5 bg-red-500" style={{ "--dur": `${DURATION}ms` } as React.CSSProperties} />}
              {s.label}
            </button>
          ))}
        </div>
        <button onClick={() => go(i - 1)} aria-label="Oldingi slayd" className="btn-secondary h-10 w-10 !p-0">
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button onClick={() => go(i + 1)} aria-label="Keyingi slayd" className="btn-secondary h-10 w-10 !p-0">
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
    </section>
  );
}
