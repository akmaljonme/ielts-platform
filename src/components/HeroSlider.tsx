"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

// 5.5 s: slayddagi matnni (≈25 so'z) o'qib ulgurish uchun
const DURATION = 5500;

/**
 * Bosh sahifa slayderi: har bir slayd — to'liq rang maydoni.
 * Avtomatik almashadi (kursor ustida yoki fokusda to'xtaydi); strelkalar, nuqtalar,
 * klaviatura (← →) va barmoq bilan surish ishlaydi.
 */
export function HeroSlider({ slides, className }: { slides: { key: string; label: string; node: React.ReactNode; dark?: boolean }[]; className?: string }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [auto, setAuto] = useState(true);
  const n = slides.length;
  const go = useCallback((k: number) => setI(((k % n) + n) % n), [n]);
  const startX = useRef<number | null>(null);
  const dark = !!slides[i].dark;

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
    <div
      className={cn("relative", className)}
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
      {/* Slaydlar bitta katakda ustma-ust; faoli ustida va yon tomondan "artib" ochiladi */}
      <div className="grid h-full">
        {slides.map((s, k) => (
          <div
            key={s.key}
            role="group"
            aria-roledescription="slide"
            aria-label={`${k + 1} / ${n}: ${s.label}`}
            aria-hidden={k !== i}
            inert={k !== i}
            className={cn("slide col-start-1 row-start-1", k === i ? "is-active z-10" : "z-0")}
          >
            {s.node}
          </div>
        ))}
      </div>

      {/* Boshqaruv: rang maydonining pastki o'ng burchagida */}
      <div className="absolute bottom-6 right-6 z-20 flex items-center gap-3 sm:bottom-9 sm:right-9">
        <div className="hidden items-center gap-1.5 sm:flex">
          {slides.map((s, k) => (
            <button key={s.key} onClick={() => go(k)} aria-label={`${s.label} slaydiga o'tish`} aria-current={k === i} className="group py-2">
              <span className={cn("relative block h-1.5 overflow-hidden rounded-full transition-all duration-300", k === i ? "w-10" : "w-4", dark ? "bg-white/30" : "bg-ink-900/25")}>
                {k === i &&
                  (auto && !paused ? (
                    <span key={i} className={cn("slide-bar absolute inset-0", dark ? "bg-white" : "bg-ink-900")} style={{ "--dur": `${DURATION}ms` } as React.CSSProperties} />
                  ) : (
                    <span className={cn("absolute inset-0", dark ? "bg-white" : "bg-ink-900")} />
                  ))}
              </span>
            </button>
          ))}
        </div>
        <button onClick={() => go(i - 1)} aria-label="Oldingi slayd" className={cn("grid h-11 w-11 place-items-center rounded-full transition-colors", dark ? "bg-white text-ink-900 hover:bg-amber-500" : "bg-ink-900 text-white hover:bg-white hover:text-ink-900")}>
          <ArrowLeft className="h-5 w-5" />
        </button>
        <button onClick={() => go(i + 1)} aria-label="Keyingi slayd" className={cn("grid h-11 w-11 place-items-center rounded-full transition-colors", dark ? "bg-white text-ink-900 hover:bg-amber-500" : "bg-ink-900 text-white hover:bg-white hover:text-ink-900")}>
          <ArrowRight className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
