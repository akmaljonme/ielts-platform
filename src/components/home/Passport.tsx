"use client";
import { useEffect } from "react";
import { BookOpen, CalendarCheck, Flame, Headphones, Library, Mic, PenLine, Rocket, Star, Target, Trophy, Zap, type LucideIcon } from "lucide-react";
import { formatBand } from "@/lib/scoring";
import { useStore } from "@/lib/storage";
import { cn } from "@/lib/utils";
import { Mascot } from "@/components/dash/Mascot";

export interface Stamp {
  id: string;
  title: string;
  /** Muhrni olish sharti (bir qator) */
  desc: string;
  icon: LucideIcon;
  /** 0..1 — shartning qancha qismi bajarilgan */
  progress: number;
}
export const STAMP_ICONS = { BookOpen, CalendarCheck, Flame, Headphones, Library, Mic, PenLine, Rocket, Star, Target, Trophy, Zap };

// Muhr siyohi ranglari va burilishi — haqiqiy pasportdagidek har xil
const INK = ["#f85737", "#b4442f", "#1f5fa8", "#7a4aa0", "#f85737", "#b4442f"];
const TILT = [-8, 5, -3, 9, -6, 4, 7, -5, 3, -9, 6, -4];

/**
 * "Pasport": bir betida o'quvchi ma'lumoti (ism, maqsad band, imtihon sanasi), ikkinchisida muhrlar —
 * haqiqiy yutuqlar uchun bosiladi. Maskot yangi muhrda xursand bo'ladi, bo'lmasa keyingi muhrni aytadi.
 */
export function Passport({ name, no, overall, target, examDate, daysLeft, stamps }: { name: string; no: string; overall: number | null; target: number; examDate: string; daysLeft: number | null; stamps: Stamp[] }) {
  const [seen, setSeen] = useStore<string[]>("ielts-stamps-seen", []);
  const earned = stamps.filter((s) => s.progress >= 1);
  const fresh = earned.filter((s) => !seen.includes(s.id));
  const next = stamps.filter((s) => s.progress < 1).sort((a, b) => b.progress - a.progress)[0];
  const freshKey = fresh.map((s) => s.id).join(",");
  // Yangi muhr bir marta nishonlanadi: bir necha soniyadan keyin "ko'rilgan" deb belgilanadi
  useEffect(() => {
    if (!freshKey) return;
    const t = setTimeout(() => setSeen((p) => [...new Set([...p, ...freshKey.split(",")])]), 6000);
    return () => clearTimeout(t);
  }, [freshKey, setSeen]);

  const date = examDate ? new Date(`${examDate}T00:00:00`).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }).toUpperCase() : "—";
  const mrz = `P<UZB<${(name || "STUDENT").toUpperCase().replace(/[^A-Z]+/g, "<")}`.padEnd(30, "<").slice(0, 30);
  const row = (label: string, value: React.ReactNode) => (
    <div>
      <div className="text-[10px] font-bold uppercase tracking-[0.14em] text-ink-500">{label}</div>
      <div className="mt-0.5 truncate text-[15px] font-bold leading-tight sm:text-base">{value}</div>
    </div>
  );

  return (
    <section data-tour="level" className="relative" aria-label="IELTS pasporti">
      {/* Maskot pasport chetida: yangi muhrda xursand, bo'lmasa keyingi muhrni ko'rsatadi */}
      <div className="pointer-events-none absolute -top-[74px] right-3 z-10 hidden items-end gap-1 sm:flex">
        <div className="mb-8"><div className="speech speech-side w-max max-w-[230px]">{fresh.length ? `Yangi muhr: ${fresh[0].title}! Barakalla!` : next ? `Keyingi muhr: ${next.title} — ${next.desc.toLowerCase()}` : "Hamma muhr yig'ildi. Zo'r!"}</div></div>
        <Mascot pose={fresh.length ? "cheer" : "point"} flip className="h-[104px] w-[104px]" />
      </div>

      <div className="passport grid overflow-hidden rounded-[28px] shadow-xl md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        {/* ---------- Ma'lumot beti ---------- */}
        <div className="passport-page relative flex flex-col gap-4 p-5 sm:p-6">
          <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.2em] text-ink-500">
            <span>Passport</span>
            <span>IELTS · IDROK</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="grid h-24 w-20 shrink-0 place-items-center overflow-hidden rounded-xl border-2 border-ink-900/15 bg-white/70">
              <Mascot pose="think" className="h-[86px] w-[86px]" />
            </div>
            <div className="grid min-w-0 flex-1 grid-cols-2 gap-x-4 gap-y-3">
              <div className="col-span-2">{row("Ism / Name", name || "O'quvchi")}</div>
              {row("ID raqam", no || "—")}
              {row("Imtihon / Exam date", date)}
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3 rounded-2xl bg-white/55 p-3 text-center">
            <div>
              <div className="num text-3xl leading-none">{overall === null ? "—" : formatBand(overall)}</div>
              <div className="eyebrow mt-1 text-ink-500">overall</div>
            </div>
            <div>
              <div className="num text-3xl leading-none text-brand-700">{formatBand(target)}</div>
              <div className="eyebrow mt-1 text-ink-500">target</div>
            </div>
            <div>
              <div className="num text-3xl leading-none">{daysLeft !== null && daysLeft >= 0 ? daysLeft : "—"}</div>
              <div className="eyebrow mt-1 text-ink-500">kun qoldi</div>
            </div>
          </div>
          <div className="mt-auto truncate font-mono text-[11px] tracking-[0.18em] text-ink-500" aria-hidden>{mrz}</div>
        </div>

        {/* ---------- Muhrlar beti ---------- */}
        <div className="passport-page passport-fold relative p-5 sm:p-6">
          <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.2em] text-ink-500">
            <span>Visas · Muhrlar</span>
            <span className="num text-sm tracking-normal text-ink-900">{earned.length}/{stamps.length}</span>
          </div>
          <ul className="mt-3 grid grid-cols-3 gap-x-2 gap-y-3 sm:grid-cols-4">
            {stamps.map((s, i) => {
              const done = s.progress >= 1;
              const ink = INK[i % INK.length];
              return (
                <li key={s.id} className="flex justify-center" title={`${s.title}: ${s.desc}${done ? " — olingan" : ` (${Math.round(s.progress * 100)}%)`}`}>
                  <div
                    className={cn("stamp grid aspect-square w-full max-w-[104px] place-items-center rounded-full text-center", done ? "stamp-on" : "stamp-off", done && !seen.includes(s.id) && "stamp-new")}
                    style={{ color: done ? ink : undefined, transform: `rotate(${TILT[i % TILT.length]}deg)` }}
                  >
                    <div className="px-1.5">
                      <s.icon className="mx-auto h-5 w-5 sm:h-6 sm:w-6" strokeWidth={2.4} />
                      <div className="mt-1 text-[10px] font-extrabold uppercase leading-[1.05] tracking-wide sm:text-[11px]">{s.title}</div>
                      {!done && <div className="mt-0.5 text-[9px] font-bold normal-case tracking-normal opacity-80">{Math.round(s.progress * 100)}%</div>}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
          <p className="mt-3 text-[12px] text-ink-600">Muhr faqat haqiqiy natija uchun bosiladi. Ustiga kursorni olib borsangiz, sharti ko&apos;rinadi.</p>
        </div>
      </div>
      {/* Telefonda maskot o'rniga bir qator */}
      <p className="mt-2 text-sm font-semibold text-brand-700 sm:hidden">{fresh.length ? `Yangi muhr: ${fresh[0].title}!` : next ? `Keyingi muhr: ${next.title} — ${next.desc.toLowerCase()}` : "Hamma muhr yig'ildi!"}</p>
    </section>
  );
}
