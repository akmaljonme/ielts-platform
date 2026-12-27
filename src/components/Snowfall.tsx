"use client";
import { useEffect, useRef, useState } from "react";

/**
 * Qishki mavsum: yog'ayotgan qor, element ustida to'planadigan qor, yoqish/o'chirish tugmasi va qorbobo yasash.
 * Qor faqat bitta canvas'da chiziladi (bosishga xalaqit bermaydi). Imtihon oynalari buning ustidan ochiladi.
 */
const SURFACES = '.glass-nav, .card, [class*="rounded-[32px]"], [class*="rounded-[36px]"], [class*="rounded-[30px]"], .btn-primary';
const STEP = 4; // qor uyumining bitta ustuni, px
const MAX = 9; // element ustidagi eng qalin qor, px
const GROUND = 24; // ekran pastidagi qor, px

type Pile = { left: number; top: number; width: number; radius: number; max: number; snow: number[] };
type Ball = { x: number; y: number; r: number; angle: number; vy: number; on: Ball | null };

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

/** Burchak yumaloqligi bo'yicha sirt balandligi: qor kartochka shaklini o'rab turadi */
function baseY(p: Pile, x: number) {
  const d = Math.min(x - p.left, p.left + p.width - x);
  if (d >= p.radius) return p.top;
  return p.top + p.radius - Math.sqrt(Math.max(p.radius ** 2 - (p.radius - d) ** 2, 0));
}
/** i-ustundagi ko'rinadigan qalinlik: silliqlangan, chetlarga qarab yupqalashadi */
function depth(p: Pile, i: number) {
  const s = p.snow;
  const soft = ((s[i - 2] ?? 0) + (s[i - 1] ?? 0) * 2 + (s[i] ?? 0) * 3 + (s[i + 1] ?? 0) * 2 + (s[i + 2] ?? 0)) / 9;
  if (p.radius === 0) return soft;
  const edge = Math.max(0, Math.min(1, Math.min(i * STEP, p.width - i * STEP) / (p.radius * 0.7 + 8) - 0.2));
  return soft * Math.sqrt(edge);
}

export function Snowfall() {
  const ref = useRef<HTMLCanvasElement>(null);
  const balls = useRef<Ball[]>([]);
  const [on, setOn] = useState(true);
  const [count, setCount] = useState(0);

  useEffect(() => {
    // localStorage faqat brauzerda o'qiladi
    const id = requestAnimationFrame(() => setOn(read("snow") !== "off"));
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    const cv = ref.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx || !on || document.documentElement.dataset.season !== "winter") return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let w = 0;
    let h = 0;
    type Flake = { x: number; y: number; r: number; vy: number; ph: number; a: number };
    let flakes: Flake[] = [];
    const ground: Pile = { left: 0, top: 0, width: 0, radius: 0, max: GROUND, snow: [] };
    const make = (top: boolean): Flake => {
      const r = 0.7 + Math.random() ** 2 * 2;
      return { x: Math.random() * w, y: top ? -10 : Math.random() * h, r, vy: 0.3 + r * 0.35, ph: Math.random() * 6.28, a: 0.35 + Math.random() * 0.5 };
    };
    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      cv.style.width = `${w}px`;
      cv.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ground.top = h;
      ground.width = w;
      ground.snow = Array.from({ length: Math.ceil(w / STEP) + 1 }, (_, i) => 10 + Math.sin(i / 17) * 2);
      flakes = Array.from({ length: Math.round(Math.min(170, Math.max(50, (w * h) / 8500))) }, () => make(false));
    };
    resize();

    const piles = new WeakMap<Element, Pile>();
    let surfaces: Element[] = [];
    let visible: Pile[] = [ground];
    let scanned = 0;
    let raf = 0;
    let last = performance.now();
    let held: Ball | null = null;

    // ---------- Sichqonchaning chap tugmasi bilan qorni dumalatish ----------
    const roll = (ball: Ball, x: number, y: number) => {
      const moved = Math.hypot(x - ball.x, y - ball.y);
      const steps = Math.max(Math.ceil(moved / 6), 1);
      for (let k = 1; k <= steps; k++) {
        const px = ball.x + ((x - ball.x) * k) / steps;
        const py = ball.y + ((y - ball.y) * k) / steps;
        for (const p of visible) {
          const from = Math.max(Math.floor((px - ball.r - p.left) / STEP), 0);
          const to = Math.min(Math.ceil((px + ball.r - p.left) / STEP), p.snow.length - 1);
          for (let i = from; i <= to; i++) {
            const cx = p.left + i * STEP;
            const top = baseY(p, cx) - p.snow[i];
            // shar qorga tegsagina yig'adi
            if (p.snow[i] < 0.2 || py + ball.r < top - 4 || py - ball.r > baseY(p, cx) + 4) continue;
            ball.r = Math.min(Math.sqrt(ball.r ** 2 + p.snow[i] * STEP * 0.16), 48);
            p.snow[i] = 0;
          }
        }
      }
      ball.angle += ((x >= ball.x ? 1 : -1) * moved) / ball.r;
      ball.x = x;
      ball.y = y;
    };
    /** Bosildi, lekin hali surilmadi: oddiy bosish (havola, tugma) ishlayverishi uchun shar surilgandagina olinadi */
    let pending: { x: number; y: number; ball: Ball | null } | null = null;
    let rolled = false;
    const down = (e: PointerEvent) => {
      pending = null;
      rolled = false;
      if (e.button !== 0 || e.pointerType === "touch") return;
      const x = e.clientX;
      const y = e.clientY;
      const ball = [...balls.current].reverse().find((b) => Math.hypot(b.x - x, b.y - y) <= b.r + 4) ?? null;
      if (!ball) {
        const target = e.target as Element;
        if (target.closest?.("button,input,textarea,select,[data-no-snow]")) return;
        // ekran pasti — o'yin maydoni: qori yig'ib olingan joydan ham boshlash mumkin (matn belgilanmaydi)
        const onSnow = y >= h - GROUND - 12 || visible.some((p) => {
          const i = Math.round((x - p.left) / STEP);
          if (i < 0 || i >= p.snow.length || p.snow[i] < 1) return false;
          return y >= baseY(p, x) - p.snow[i] - 14 && y <= baseY(p, x) + 8;
        });
        if (!onSnow) return;
      }
      pending = { x, y, ball };
    };
    // matn belgilanib ketmasin va havola "sudralmasin"
    const mouseDown = (e: MouseEvent) => {
      if (pending) e.preventDefault();
    };
    const move = (e: PointerEvent) => {
      if (!(e.buttons & 1)) return up();
      if (pending && Math.hypot(e.clientX - pending.x, e.clientY - pending.y) > 4) {
        let ball = pending.ball;
        if (!ball) {
          ball = { x: pending.x, y: pending.y, r: 6, angle: 0, vy: 0, on: null };
          balls.current.push(ball);
          setCount(balls.current.length);
        }
        // ustidagi sharlar bo'shab, pastga tushadi
        for (const b of balls.current) if (b.on === ball) b.on = null;
        ball.on = null;
        held = ball;
        rolled = true;
        pending = null;
        window.getSelection()?.removeAllRanges();
      }
      if (held) roll(held, e.clientX, Math.min(e.clientY, h - held.r * 0.8));
    };
    const up = () => {
      pending = null;
      if (!held) return;
      const ball = held;
      held = null;
      ball.vy = 0;
      // boshqa shar ustiga qo'yilsa — ustma-ust turadi
      const below = balls.current
        .filter((b) => b !== ball && b.r >= ball.r * 0.5 && Math.abs(b.x - ball.x) < b.r && ball.y < b.y && !balls.current.some((t) => t.on === b))
        .sort((a, b) => a.y - b.y)[0];
      if (below) ball.on = below;
    };
    // dumalatishdan keyingi "click" havolani ochib yubormasin
    const click = (e: MouseEvent) => {
      if (!rolled) return;
      rolled = false;
      e.preventDefault();
      e.stopPropagation();
    };

    const drawBall = (b: Ball, dark: boolean) => {
      const g = ctx.createRadialGradient(b.x - b.r * 0.35, b.y - b.r * 0.4, b.r * 0.1, b.x, b.y, b.r);
      g.addColorStop(0, "#ffffff");
      g.addColorStop(1, dark ? "#c3d3de" : "#d7e4ee");
      ctx.globalAlpha = 1;
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, 6.283);
      ctx.fill();
      if (!dark) ctx.stroke();
      ctx.fillStyle = "rgba(120,150,175,0.28)";
      for (let i = 0; i < 5; i++) {
        const a = b.angle + i * 1.9;
        const d = b.r * (0.25 + (i % 3) * 0.22);
        ctx.beginPath();
        ctx.arc(b.x + Math.cos(a) * d, b.y + Math.sin(a) * d, b.r * 0.06, 0, 6.283);
        ctx.fill();
      }
    };
    /** Uchta shar ustma-ust turganda yuz, qo'l, sharf va qalpoq paydo bo'ladi */
    const dress = (head: Ball) => {
      const { x, y, r } = head;
      const body = head.on!;
      const dot = (dx: number, dy: number, size: number) => {
        ctx.beginPath();
        ctx.arc(dx, dy, size, 0, 6.283);
        ctx.fill();
      };
      ctx.fillStyle = "#1c2b33";
      dot(x - r * 0.32, y - r * 0.18, r * 0.1);
      dot(x + r * 0.32, y - r * 0.18, r * 0.1);
      dot(body.x, body.y - body.r * 0.15, body.r * 0.08);
      dot(body.x, body.y + body.r * 0.3, body.r * 0.08);
      ctx.fillRect(x - r * 0.95, y - r * 0.95, r * 1.9, r * 0.22);
      ctx.fillRect(x - r * 0.55, y - r * 1.75, r * 1.1, r * 0.85);
      ctx.fillStyle = "#f08a24";
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + r * 1.1, y + r * 0.2);
      ctx.lineTo(x, y + r * 0.3);
      ctx.fill();
      ctx.fillStyle = "#d8433b";
      ctx.fillRect(x - r * 0.8, y + r * 0.72, r * 1.6, r * 0.32);
      ctx.fillRect(x + r * 0.35, y + r * 0.8, r * 0.32, r * 0.95);
      ctx.strokeStyle = "#7a5230";
      ctx.lineWidth = Math.max(body.r * 0.12, 2);
      ctx.lineCap = "round";
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(body.x + side * body.r * 0.85, body.y - body.r * 0.1);
        ctx.lineTo(body.x + side * body.r * 1.9, body.y - body.r * 0.75);
        ctx.stroke();
      }
    };

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 16.7, 3);
      last = now;
      if (now - scanned > 1000) {
        surfaces = Array.from(document.querySelectorAll(SURFACES)).filter((el) => !el.closest("[data-no-snow]"));
        scanned = now;
      }
      visible = [ground];
      for (const el of surfaces) {
        const b = el.getBoundingClientRect();
        if (b.width < 40 || b.bottom < 0 || b.top > h) continue;
        let p = piles.get(el);
        const n = Math.ceil(b.width / STEP) + 1;
        if (!p || p.snow.length !== n) {
          const radius = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, b.height / 2, b.width / 2);
          piles.set(el, (p = { left: 0, top: 0, width: 0, radius: Math.max(radius, 1), max: MAX, snow: new Array<number>(n).fill(0) }));
        }
        p.left = b.left;
        p.top = b.top;
        p.width = b.width;
        visible.push(p);
      }
      // yig'ib olingan joylar asta-sekin qayta to'ladi
      for (const p of visible) for (let i = 0; i < p.snow.length; i++) if (p.snow[i] < p.max) p.snow[i] += Math.random() * 0.016 * dt;

      ctx.clearRect(0, 0, w, h);
      const dark = document.documentElement.dataset.theme === "dark";
      const white = dark ? "#e9eef1" : "#ffffff";
      ctx.strokeStyle = "rgba(60,95,125,0.25)";
      ctx.lineWidth = 0.8;
      ctx.globalAlpha = 1;
      ctx.fillStyle = white;
      for (const p of visible) {
        const n = Math.floor(p.width / STEP);
        // har bir uzluksiz bo'lak alohida chiziladi (dumalatilgan joy bo'sh qoladi)
        let start = -1;
        for (let i = 0; i <= n + 1; i++) {
          const has = i <= n && depth(p, i) > 0.4;
          if (has && start < 0) start = i;
          if (has || start < 0) continue;
          ctx.beginPath();
          for (let j = start; j < i; j++) {
            const x = p.left + j * STEP;
            const y = baseY(p, x) - depth(p, j);
            if (j === start) ctx.moveTo(x - 2, baseY(p, x) + 1);
            ctx.lineTo(x, y);
          }
          for (let j = i - 1; j >= start; j--) {
            const x = p.left + j * STEP;
            ctx.lineTo(j === i - 1 ? x + 2 : x, baseY(p, x) + 1.5);
          }
          ctx.closePath();
          ctx.fill();
          if (!dark) ctx.stroke();
          start = -1;
        }
      }

      const wind = Math.sin(now / 4000) * 0.4;
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        const prev = f.y;
        f.ph += 0.02 * dt;
        f.y += f.vy * dt;
        f.x += (Math.sin(f.ph) * 0.45 + wind) * dt;
        let landed = false;
        for (const p of visible) {
          const c = Math.round((f.x - p.left) / STEP);
          if (c < 0 || c >= p.snow.length || f.x > p.left + p.width) continue;
          const surface = baseY(p, f.x) - p.snow[c];
          if (prev < surface && f.y >= surface && p.snow[c] < p.max) {
            p.snow[c] = Math.min(p.snow[c] + f.r * 0.8, p.max);
            landed = true;
            break;
          }
        }
        if (landed || f.y > h + 8 || f.x < -20 || f.x > w + 20) {
          flakes[i] = make(true);
          continue;
        }
        ctx.globalAlpha = f.a;
        ctx.fillStyle = white;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, 6.283);
        ctx.fill();
        if (!dark) ctx.stroke();
      }

      // sharlar: qo'yib yuborilgani pastga tushadi
      for (const b of balls.current) {
        if (b === held) continue;
        if (b.on) {
          b.x += (b.on.x - b.x) * 0.2;
          b.y = b.on.y - b.on.r - b.r * 0.72;
          continue;
        }
        const floor = h - b.r * 0.85;
        b.vy += 0.6 * dt;
        b.y = Math.min(b.y + b.vy * dt, floor);
        if (b.y === floor) b.vy = 0;
        // yerdagi sharlar bir-birining ichiga kirmaydi
        for (const o of balls.current) {
          if (o === b || o.on || o === held) continue;
          const dx = b.x - o.x;
          const overlap = b.r + o.r - Math.hypot(dx, b.y - o.y);
          if (overlap > 0 && b.r <= o.r) b.x += (dx >= 0 ? 1 : -1) * Math.min(overlap, 4 * dt);
        }
      }
      for (const b of balls.current) {
        ctx.strokeStyle = "rgba(60,95,125,0.35)";
        ctx.lineWidth = 0.8;
        drawBall(b, dark);
      }
      for (const b of balls.current) if (b !== held && b.on?.on && !balls.current.some((t) => t.on === b)) dress(b);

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
    window.addEventListener("pointerdown", down);
    window.addEventListener("mousedown", mouseDown);
    window.addEventListener("click", click, true);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("blur", up);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      cancelAnimationFrame(raf);
      ctx.clearRect(0, 0, w, h);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("mousedown", mouseDown);
      window.removeEventListener("click", click, true);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("blur", up);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [on]);

  const toggle = () => {
    save("snow", on ? "off" : "on");
    setOn(!on);
  };

  return (
    <>
      <canvas ref={ref} aria-hidden className="snowfall" />
      <div className="snow-ui" data-no-snow>
        {on && count > 0 && (
          <button
            type="button"
            className="snow-btn"
            onClick={() => {
              balls.current.length = 0;
              setCount(0);
            }}
          >
            Sharlarni tozalash
          </button>
        )}
        <button type="button" className="snow-btn" onClick={toggle} aria-pressed={on}>
          ❄ Qor: {on ? "yoniq" : "o'chiq"}
        </button>
      </div>
    </>
  );
}
