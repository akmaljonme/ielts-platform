"use client";
import { useEffect, useRef } from "react";

/**
 * Qishki mavsumda (html[data-season=winter]) sahifa ustida siyrak, xira qor yog'adi (matn o'qilishiga xalaqit bermaydigan darajada).
 * Bitta canvas, ekranga qarab 12–32 ta parcha; tab yashirilganda to'xtaydi,
 * "kamroq harakat" sozlamasi yoqilgan bo'lsa umuman chizilmaydi.
 * Imtihon sahifalarida ishlatilmaydi — diqqatni chalg'itmasligi uchun.
 */
export function Snowfall() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv || document.documentElement.dataset.season !== "winter") return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let w = 0;
    let h = 0;
    type Flake = { x: number; y: number; r: number; vy: number; sway: number; ph: number; a: number };
    let flakes: Flake[] = [];
    const make = (top: boolean): Flake => {
      const r = 0.8 + Math.random() * 1.6;
      return { x: Math.random() * w, y: top ? -10 : Math.random() * h, r, vy: 0.25 + r * 0.22, sway: 0.3 + Math.random() * 0.8, ph: Math.random() * 6.28, a: 0.25 + Math.random() * 0.35 };
    };
    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      cv.style.width = `${w}px`;
      cv.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(32, Math.max(12, (w * h) / 42000)));
      flakes = Array.from({ length: n }, () => make(false));
    };
    resize();

    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 16.7, 3);
      last = now;
      ctx.clearRect(0, 0, w, h);
      const dark = document.documentElement.dataset.theme === "dark";
      ctx.fillStyle = dark ? "#e9fff6" : "#ffffff";
      // Soya (shadowBlur) ishlatilmaydi: u har parcha uchun xiralashtirish hisoblaydi va sahifani qotiradi.
      // Yorug' fonda oq parcha ko'rinishi uchun ingichka, xira halqa chiziladi.
      ctx.strokeStyle = "rgba(11,61,44,0.22)";
      ctx.lineWidth = 0.6;
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.ph += 0.012 * dt;
        f.y += f.vy * dt;
        f.x += Math.sin(f.ph) * f.sway * 0.35 * dt;
        if (f.y > h + 8 || f.x < -10 || f.x > w + 10) flakes[i] = make(true);
        ctx.globalAlpha = f.a;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, 6.283);
        ctx.fill();
        if (!dark) ctx.stroke();
      }
      raf = requestAnimationFrame(tick);
    };
    const start = () => {
      cancelAnimationFrame(raf);
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };
    const onVis = () => (document.hidden ? cancelAnimationFrame(raf) : start());
    start();
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className="snowfall" />;
}
