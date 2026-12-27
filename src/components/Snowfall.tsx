"use client";
import { useEffect, useRef, useState } from "react";

/**
 * Qishki mavsum: yog'ayotgan qor, element ustida to'planadigan qor, yoqish/o'chirish tugmasi va qorbobo yasash.
 * Qor faqat bitta canvas'da chiziladi (bosishga xalaqit bermaydi). Imtihon oynalari buning ustidan ochiladi.
 */
const SURFACES = '.glass-nav, .card, [class*="rounded-[32px]"], [class*="rounded-[36px]"], [class*="rounded-[30px]"], .btn-primary';
const STEP = 6; // qor uyumining bitta ustuni, px
const MAX = 11; // eng baland qor, px
const PARTS = ["Pastki to'p", "O'rta to'p", "Bosh", "Ko'z va burun", "Qo'llar", "Sharf va qalpoq"];

const read = (k: string) => {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
};
const save = (k: string, v: string) => {
  try {
    localStorage.setItem(k, v);
  } catch {}
};

export function Snowfall() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [on, setOn] = useState(true);
  const [parts, setParts] = useState(0);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    // localStorage faqat brauzerda o'qiladi
    const id = requestAnimationFrame(() => {
      setOn(read("snow") !== "off");
      setParts(Math.min(Number(read("snowman")) || 0, PARTS.length));
    });
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    const cv = ref.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx || !on) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let w = 0;
    let h = 0;
    type Flake = { x: number; y: number; r: number; vy: number; ph: number; a: number };
    let flakes: Flake[] = [];
    const make = (top: boolean): Flake => {
      const r = 1 + Math.random() * 2.4;
      return { x: Math.random() * w, y: top ? -10 : Math.random() * h, r, vy: 0.45 + r * 0.32, ph: Math.random() * 6.28, a: 0.45 + Math.random() * 0.45 };
    };
    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      cv.style.width = `${w}px`;
      cv.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      flakes = Array.from({ length: Math.round(Math.min(160, Math.max(50, (w * h) / 9000))) }, () => make(false));
    };
    resize();

    const piles = new WeakMap<Element, number[]>();
    let surfaces: Element[] = [];
    let scanned = 0;
    let raf = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 16.7, 3);
      last = now;
      if (now - scanned > 1000) {
        surfaces = Array.from(document.querySelectorAll(SURFACES)).filter((el) => !el.closest("[data-no-snow]"));
        scanned = now;
      }
      const boxes: { b: DOMRect; pile: number[]; pad: number }[] = [];
      for (const el of surfaces) {
        const b = el.getBoundingClientRect();
        if (b.width < 40 || b.bottom < 0 || b.top > h) continue;
        // yumaloq burchaklarda qor havoda turib qolmasin
        const pad = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, b.height / 2, b.width / 2) * 0.6;
        const n = Math.max(Math.floor((b.width - pad * 2) / STEP), 1);
        let pile = piles.get(el);
        if (!pile || pile.length !== n) piles.set(el, (pile = new Array<number>(n).fill(0)));
        // asta-sekin o'z-o'zidan qalinlashadi
        for (let i = 0; i < n / 25; i++) {
          const c = Math.floor(Math.random() * n);
          pile[c] = Math.min(pile[c] + 0.35 * dt, MAX);
        }
        boxes.push({ b, pile, pad });
      }

      ctx.clearRect(0, 0, w, h);
      const dark = document.documentElement.dataset.theme === "dark";
      ctx.fillStyle = dark ? "#eefcff" : "#ffffff";
      ctx.strokeStyle = "rgba(40,80,110,0.28)";
      ctx.lineWidth = 0.7;

      ctx.globalAlpha = 0.95;
      for (const { b, pile, pad } of boxes) {
        const x0 = b.left + pad;
        ctx.beginPath();
        ctx.moveTo(x0 - 6, b.top + 3);
        for (let i = 0; i < pile.length; i++) {
          const soft = ((pile[i - 1] ?? 0) + pile[i] * 2 + (pile[i + 1] ?? 0)) / 4;
          // chetlari yupqalashadi, usti notekis — haqiqiy qor uyumidek
          const edge = Math.min(1, (i + 1) / 5, (pile.length - i) / 5);
          const bump = 0.75 + 0.25 * Math.abs(Math.sin(i * 0.9) * Math.cos(i * 0.37));
          ctx.lineTo(x0 + i * STEP + STEP / 2, b.top + 2 - soft * edge * bump);
        }
        ctx.lineTo(x0 + pile.length * STEP + 6, b.top + 3);
        ctx.closePath();
        ctx.fill();
        if (!dark) ctx.stroke();
      }

      const wind = Math.sin(now / 4000) * 0.5;
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        const prev = f.y;
        f.ph += 0.02 * dt;
        f.y += f.vy * dt;
        f.x += (Math.sin(f.ph) * 0.6 + wind) * dt;
        let landed = false;
        for (const { b, pile, pad } of boxes) {
          const c = Math.floor((f.x - b.left - pad) / STEP);
          if (c < 0 || c >= pile.length) continue;
          const surface = b.top - pile[c];
          if (prev < surface && f.y >= surface && pile[c] < MAX) {
            pile[c] = Math.min(pile[c] + f.r, MAX);
            landed = true;
            break;
          }
        }
        if (landed || f.y > h + 8 || f.x < -20 || f.x > w + 20) {
          flakes[i] = make(true);
          continue;
        }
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
      ctx.clearRect(0, 0, w, h);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [on]);

  const toggle = () => {
    save("snow", on ? "off" : "on");
    setOn(!on);
  };
  const build = (n: number) => {
    save("snowman", String(n));
    setParts(n);
  };

  return (
    <>
      <canvas ref={ref} aria-hidden className="snowfall" />
      <div className="snow-ui" data-no-snow>
        {parts > 0 && <Snowman parts={parts} />}
        {open && (
          <div className="snow-panel">
            <b>{parts < PARTS.length ? `Keyingisi: ${PARTS[parts]}` : "Qorbobo tayyor!"}</b>
            <div className="flex gap-2">
              {parts < PARTS.length && (
                <button type="button" className="snow-btn" onClick={() => build(parts + 1)}>
                  Qo&apos;shish
                </button>
              )}
              {parts > 0 && (
                <button type="button" className="snow-btn" onClick={() => build(0)}>
                  Buzish
                </button>
              )}
            </div>
          </div>
        )}
        <div className="flex gap-2">
          <button type="button" className="snow-btn" onClick={() => setOpen(!open)} aria-expanded={open}>
            ⛄ Qorbobo
          </button>
          <button type="button" className="snow-btn" onClick={toggle} aria-pressed={on}>
            ❄ Qor: {on ? "yoniq" : "o'chiq"}
          </button>
        </div>
      </div>
    </>
  );
}

function Snowman({ parts }: { parts: number }) {
  return (
    <svg width="120" height="160" viewBox="0 0 120 160" role="img" aria-label="Qorbobo" fill="#fff" stroke="#8fb3c9" strokeWidth="1.5">
      <circle cx="60" cy="124" r="34" />
      {parts > 1 && <circle cx="60" cy="80" r="24" />}
      {parts > 2 && <circle cx="60" cy="46" r="18" />}
      {parts > 3 && (
        <g stroke="none">
          <circle cx="53" cy="41" r="2.6" fill="#1c2b33" />
          <circle cx="67" cy="41" r="2.6" fill="#1c2b33" />
          <path d="M60 46l18 4-18 3z" fill="#f08a24" />
          <circle cx="60" cy="76" r="2.6" fill="#1c2b33" />
          <circle cx="60" cy="88" r="2.6" fill="#1c2b33" />
        </g>
      )}
      {parts > 4 && <path d="M38 76L10 58M20 64l-9 3M82 76l28-18M100 64l9 3" stroke="#7a5230" strokeWidth="3.5" strokeLinecap="round" fill="none" />}
      {parts > 5 && (
        <g stroke="none">
          <path d="M42 58q18 10 36 0v9q-18 10-36 0z" fill="#d8433b" />
          <rect x="68" y="62" width="9" height="22" rx="3" fill="#d8433b" />
          <rect x="44" y="28" width="32" height="6" rx="2" fill="#1c2b33" />
          <rect x="49" y="10" width="22" height="20" rx="3" fill="#1c2b33" />
        </g>
      )}
    </svg>
  );
}
