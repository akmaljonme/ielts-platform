"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

const DURATION = 7000;

/**
 * Bosh sahifa slayderi. Slaydlar avtomatik almashadi (kursor ustida yoki fokusda to'xtaydi),
 * strelkalar, nuqtalar, klaviatura (← →) va barmoq bilan surish ishlaydi.
 */
export function HeroSlider({ slides }: { slides: { key: string; label: string; node: React.ReactNode }[] }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [auto, setAuto] = useState(true);
  const n = slides.length;
  const go = useCallback((k: number) => setI(((k % n) + n) % n), [n]);
  const startX = useRef<number | null>(null);

  useEffect(() => {
    // Harakatni kamaytirish yoqilgan bo'lsa avtomatik almashmaydi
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
      className="relative mx-auto max-w-6xl px-4 pb-16 pt-12 sm:px-6 lg:pt-16"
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
      onPointerMove={(e) => {
        // Parallaks: kursorning markazdan og'ishi (-1..1)
        if (e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty("--px", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
        e.currentTarget.style.setProperty("--py", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
      }}
      onPointerDown={(e) => (startX.current = e.clientX)}
      onPointerUp={(e) => {
        if (startX.current === null) return;
        const dx = e.clientX - startX.current;
        startX.current = null;
        if (Math.abs(dx) > 60) go(i + (dx < 0 ? 1 : -1));
      }}
    >
      {/* Slaydlar bitta katakda ustma-ust turadi: faoli yon tomondan sirg'alib kiradi.
          Kesuvchi (overflow) qobiq yo'q — shunda nur dog'lari chetidan kesilmaydi. */}
      <div className="grid">
        {slides.map((s, k) => (
          <div
            key={s.key}
            role="group"
            aria-roledescription="slide"
            aria-label={`${k + 1} / ${n}: ${s.label}`}
            aria-hidden={k !== i}
            inert={k !== i}
            className={cn(
              "slide col-start-1 row-start-1 transition-[opacity,transform,filter] duration-500 ease-out",
              k === i ? "is-active opacity-100" : "pointer-events-none scale-[0.97] opacity-0 blur-sm",
            )}
          >
            {s.node}
          </div>
        ))}
      </div>

      {/* Boshqaruv: yorliqli nuqtalar (progress bilan) + strelkalar */}
      <div className="mt-10 flex items-center gap-3">
        <div className="flex flex-1 flex-wrap gap-2">
          {slides.map((s, k) => (
            <button
              key={s.key}
              onClick={() => go(k)}
              aria-label={`${s.label} slaydiga o'tish`}
              aria-current={k === i}
              className={cn(
                "group relative overflow-hidden rounded-full border px-4 py-2 text-xs font-semibold transition",
                k === i ? "border-ink-900/30 bg-ink-900/10 text-ink-900" : "border-ink-900/10 text-ink-500 hover:border-ink-900/25 hover:text-ink-800",
              )}
            >
              {k === i && auto && !paused && <span key={i} className="slide-bar absolute inset-0 bg-ink-900/15" style={{ "--dur": `${DURATION}ms` } as React.CSSProperties} />}
              <span className="relative">{s.label}</span>
            </button>
          ))}
        </div>
        <button onClick={() => go(i - 1)} aria-label="Oldingi slayd" className="btn-secondary !h-11 !w-11 !p-0">
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button onClick={() => go(i + 1)} aria-label="Keyingi slayd" className="btn-secondary !h-11 !w-11 !p-0">
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
    </section>
  );
}
