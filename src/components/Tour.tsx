"use client";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { supabase, useUser } from "@/lib/account";
import { needsOnboarding, needsProPromo } from "@/lib/onboarding";
import { useProfile } from "@/lib/storage";
import { useExam } from "./AppShell";

interface Step {
  /** `data-tour` qiymatlari: ekranda ko'rinib turgan birinchisi yoritiladi; hech biri bo'lmasa — o'rtada chiqadi */
  targets?: string[];
  title: string;
  text: string;
  /** Telefonda bo'lim pastki qatorda bo'lmasa qo'shiladigan izoh */
  viaMenu?: boolean;
}

function steps(exam: "ielts" | "sat", name: string): Step[] {
  const sat = exam === "sat";
  const hi = name ? `Salom, ${name}!` : "Salom!";
  return [
    { title: `${hi} Men AI ustozman`, text: "Bir daqiqada platformani ko'rsatib chiqaman: qayerda nima borligini bilib olasiz. Xohlasangiz, istalgan payt o'tkazib yuborishingiz mumkin." },
    { targets: ["exam"], title: "IELTS yoki SAT", text: "Qaysi imtihonga tayyorlanayotganingizni shu yerdan almashtirasiz. Menyu va mashqlar tanlovingizga qarab o'zgaradi." },
    { targets: ["plan"], title: "Bugungi reja", text: "Har kuni uchta aniq vazifa. Natijalaringiz to'plangach, rejani men zaif joylaringizga qarab tuzaman. Bajarganingizni belgilab boring." },
    { targets: ["level"], title: "Hozirgi darajangiz", text: sat ? "Oxirgi mock ballingiz va maqsadgacha qancha qolgani. Maqsad ballni Profil sahifasida o'zgartirasiz." : "Oxirgi natijalaringiz o'rtachasi va maqsad bandgacha qancha qolgani. Maqsadni Profil sahifasida o'zgartirasiz." },
    {
      targets: ["skills"],
      title: "Bo'limlar",
      text: sat
        ? "Reading & Writing va Math: avval ko'nikmalar bo'yicha mashq, keyin taymerli modullar. Har bir savolning yechimi qadamma-qadam tushuntiriladi."
        : "Reading, Listening, Writing va Speaking. Har birida avval savol turlari, keyin alohida bo'limlar. Writing'ni AI baholaydi, Speaking javoblaringiz yozib olinadi.",
    },
    {
      targets: [sat ? "nav:/sat/mock" : "nav:/mocks"],
      title: "Mock testlar",
      text: "Haqiqiy imtihondek to'liq test: taymer bilan, pauzasiz. Tugatgach ballingiz chiqadi va har bir xato tushuntiriladi. Birinchi kuni bittasini yechib ko'ring — darajangiz aniqlanadi.",
    },
    { targets: ["nav:/videos"], title: "Video darslar", text: "Ustozlarning tushuntirishlari. Har bir video yonida men turaman: konspekt yozib beraman, savolingizga javob beraman va kichik test o'tkazaman." },
    { targets: ["nav:/vocab", "menu"], viaMenu: true, title: "Lug'at", text: "Matnda uchragan notanish so'zni bir bosishda saqlaysiz. Keyin u shu yerda kartochka bo'lib, takrorlash uchun chiqadi." },
    { targets: ["nav:/progress", "menu"], viaMenu: true, title: "Natijalar", text: "Barcha urinishlaringiz, ball grafigi va qaysi savol turida ko'proq xato qilayotganingiz. O'sishingizni shu yerdan kuzatasiz." },
    { targets: ["nav:/tutor"], title: "AI Ustoz — bu men", text: "Istalgan savolni o'zbek tilida so'rang: grammatika, esse rejasi, Math masalasi yoki o'quv reja. Kechayu kunduz shu yerdaman." },
    { targets: ["nav:/pro", "menu"], viaMenu: true, title: "Pro obuna", text: "Pro bilan barcha video darslar va ularning AI yordamchisi ochiladi. Mashqlar va mock testlarni bepul ham boshlashingiz mumkin." },
    { title: "Tayyor! Boshlaymizmi?", text: "Eng yaxshi birinchi qadam — bitta mock test: darajangizni bilib olamiz va reja tuzamiz. Bu yo'riqnomani keyin Profil sahifasidan qayta ko'rishingiz mumkin." },
  ];
}

type Rect = { x: number; y: number; w: number; h: number };

function findTarget(targets?: string[]): { el: HTMLElement; key: string } | null {
  for (const key of targets ?? []) {
    for (const el of document.querySelectorAll<HTMLElement>(`[data-tour="${key}"]`)) {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) return { el, key };
    }
  }
  return null;
}

/**
 * Birinchi marta kirgan o'quvchiga platforma bo'ylab qisqa sayohat: har bir qism yoritiladi va
 * yonida nima ekani tushuntiriladi. Bir marta ko'rsatiladi (hisobning user_metadata.tour_seen belgisi),
 * Profil sahifasidagi tugma (?tour=1) bilan qayta ochiladi.
 */
export function Tour() {
  const user = useUser();
  const path = usePathname();
  const [exam] = useExam();
  const [profile] = useProfile();
  const home = exam === "sat" ? "/sat" : "/dashboard";
  const [forced, setForced] = useState(false);
  const [closed, setClosed] = useState(false);
  const [i, setI] = useState(0);
  const [rect, setRect] = useState<Rect | null>(null);
  const [hitMenu, setHitMenu] = useState(false);
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null);
  const card = useRef<HTMLDivElement>(null);

  // Profil sahifasidan qayta ko'rish: /dashboard?tour=1
  useEffect(() => {
    if (!new URLSearchParams(window.location.search).get("tour")) return;
    let on = true;
    void Promise.resolve().then(() => {
      if (!on) return;
      setForced(true);
      setClosed(false);
      setI(0);
    });
    window.history.replaceState(null, "", window.location.pathname);
    return () => {
      on = false;
    };
  }, [path]);

  const seen = Boolean(user?.user_metadata?.tour_seen);
  const open = Boolean(user) && !closed && path === home && (forced || (!seen && !needsOnboarding(user) && !needsProPromo(user)));
  const list = steps(exam, profile.name.trim());
  const step = list[Math.min(i, list.length - 1)];
  const last = i >= list.length - 1;

  const finish = useCallback(() => {
    setClosed(true);
    setForced(false);
    setI(0);
    if (!seen) void supabase().auth.updateUser({ data: { tour_seen: true } });
  }, [seen]);
  const next = useCallback(() => (last ? finish() : setI((n) => n + 1)), [last, finish]);
  const back = useCallback(() => setI((n) => Math.max(0, n - 1)), []);

  // Qadam almashganda nishonni ekranga olib kelamiz
  useEffect(() => {
    if (!open) return;
    const t = findTarget(step.targets);
    if (!t) return;
    const r = t.el.getBoundingClientRect();
    const vh = window.innerHeight;
    // Baland bloklar tepadan boshlab ko'rsatiladi (izoh pastda turadi), qolganlari o'rtaga olinadi
    if (r.height > vh * 0.55) window.scrollTo({ top: window.scrollY + r.top - 76, behavior: "smooth" });
    else if (r.top < 70 || r.bottom > vh - 90) t.el.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [open, i, step.targets]);

  // Nishon joyini har kadrda kuzatamiz (surish, o'lcham o'zgarishi, animatsiyalar)
  useEffect(() => {
    if (!open) return;
    let raf = 0;
    let prev = "";
    const tick = () => {
      const t = findTarget(step.targets);
      let r: Rect | null = null;
      if (t) {
        const b = t.el.getBoundingClientRect();
        // Juda baland bloklar ekranga sig'adigan qismi bilan yoritiladi
        const y = Math.max(b.top, 8);
        const bottom = Math.min(b.bottom, window.innerHeight - 8);
        r = { x: Math.round(b.left), y: Math.round(y), w: Math.round(b.width), h: Math.round(Math.max(bottom - y, 0)) };
      }
      const key = r ? `${r.x},${r.y},${r.w},${r.h},${t?.key}` : "none";
      if (key !== prev) {
        prev = key;
        setRect(r);
        setHitMenu(t?.key === "menu");
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [open, i, step.targets]);

  // Izoh kartasining joyi: yon menyu yonida o'ngda, boshqa joyda nishon ostida yoki ustida
  useLayoutEffect(() => {
    if (!open) return;
    const place = () => {
      const c = card.current;
      if (!c) return;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const cw = c.offsetWidth;
      const ch = c.offsetHeight;
      const m = 12;
      const gap = 18;
      let left = (vw - cw) / 2;
      let top = (vh - ch) / 2;
      if (rect) {
        const cx = rect.x + rect.w / 2;
        if (rect.x + rect.w + gap + cw + m <= vw && rect.w < vw * 0.4 && rect.x < vw * 0.3) {
          left = rect.x + rect.w + gap;
          top = rect.y + rect.h / 2 - ch / 2;
        } else if (rect.y + rect.h + gap + ch + m <= vh) {
          left = cx - cw / 2;
          top = rect.y + rect.h + gap;
        } else if (rect.y - gap - ch >= m) {
          left = cx - cw / 2;
          top = rect.y - gap - ch;
        } else {
          // Nishon ekranni to'ldirgan: izoh pastda (telefonda pastki menyudan yuqorida) turadi
          left = cx - cw / 2;
          top = vh - ch - (vw < 1024 ? 84 : m);
        }
      }
      setPos({ left: Math.round(Math.min(Math.max(left, m), vw - cw - m)), top: Math.round(Math.min(Math.max(top, m), vh - ch - m)) });
    };
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [open, rect, i]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") finish();
      else if (e.key === "ArrowRight" || e.key === "Enter") next();
      else if (e.key === "ArrowLeft") back();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, finish, next, back]);

  if (!open) return null;
  const pad = 8;
  return (
    <div role="dialog" aria-modal="true" aria-label="Platforma bilan tanishuv" className="fixed inset-0 z-[70]">
      {/* Sahifani bosishdan to'sadi; nishon yo'q bo'lsa butun ekranni xiralashtiradi */}
      <div className="absolute inset-0" style={{ background: rect ? "transparent" : "rgba(6,30,22,0.62)" }} />
      {rect && (
        <div
          className="tour-spot pointer-events-none absolute rounded-[22px]"
          style={{ left: rect.x - pad, top: rect.y - pad, width: rect.w + pad * 2, height: rect.h + pad * 2 }}
        />
      )}
      <div
        ref={card}
        className="tour-card glass-4 absolute w-[min(380px,calc(100vw-24px))] rounded-[26px] p-5 sm:p-6"
        style={{ left: pos?.left ?? 0, top: pos?.top ?? 0, visibility: pos ? "visible" : "hidden" }}
      >
        <div className="flex items-start gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/icons/ai-tutor.webp" alt="" className="h-14 w-14 shrink-0 object-contain" />
          <div className="min-w-0 flex-1">
            <div className="eyebrow text-brand-600">
              {i + 1} / {list.length}
            </div>
            <h2 className="mt-0.5 text-xl leading-tight sm:text-2xl">{step.title}</h2>
          </div>
          <button onClick={finish} aria-label="Yo'riqnomani yopish" className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[var(--glass-strong)] text-ink-600 hover:text-ink-900">
            <X className="h-4 w-4" />
          </button>
        </div>
        <p className="mt-3 text-[15px] leading-relaxed text-ink-700">
          {step.text}
          {step.viaMenu && hitMenu && <b className="mt-1.5 block text-ink-900">Telefonda bu bo&apos;lim “Menyu” tugmasi ichida.</b>}
        </p>
        <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-ink-200">
          <div className="h-full rounded-full transition-all duration-300" style={{ width: `${((i + 1) / list.length) * 100}%`, backgroundImage: "var(--btn-grad)" }} />
        </div>
        <div className="mt-4 flex items-center justify-between gap-2">
          {i === 0 ? (
            <button onClick={finish} className="btn-ghost px-3 py-2 text-sm">O&apos;tkazib yuborish</button>
          ) : (
            <button onClick={back} className="btn-secondary px-4 py-2.5 text-sm">
              <ArrowLeft className="h-4 w-4" /> Orqaga
            </button>
          )}
          <button onClick={next} autoFocus className="btn-primary px-5 py-2.5 text-sm">
            {last ? "Boshlash" : i === 0 ? "Ko'rsating" : "Keyingi"} <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
