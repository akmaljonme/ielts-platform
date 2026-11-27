// Natijalar tahlili: ketma-ket kunlar, faollik, yutuqlar. Hammasi brauzerdagi ma'lumotdan hisoblanadi.
import type { Attempt, SavedWord } from "./storage";

export type Exam = "ielts" | "sat";
export const isSat = (a: Attempt) => a.kind.startsWith("sat");
export const forExam = (attempts: Attempt[], exam: Exam) => attempts.filter((a) => isSat(a) === (exam === "sat"));

/** Kun -> shu kundagi mashqlar soni. */
export function dailyCounts(attempts: Attempt[]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const a of attempts) {
    const k = new Date(a.at).toDateString();
    out[k] = (out[k] ?? 0) + 1;
  }
  return out;
}

/** Bugundan (yoki kechadan) orqaga ketma-ket faol kunlar soni. */
export function streak(attempts: Attempt[], now: number): number {
  if (!now) return 0;
  const days = dailyCounts(attempts);
  const d = new Date(now);
  if (!days[d.toDateString()]) d.setDate(d.getDate() - 1); // bugun hali mashq qilinmagan bo'lsa, zanjir uzilmaydi
  let n = 0;
  while (days[d.toDateString()]) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

export const doneToday = (attempts: Attempt[], now: number, pred: (a: Attempt) => boolean) =>
  !!now && attempts.some((a) => pred(a) && new Date(a.at).toDateString() === new Date(now).toDateString());

/** Savol turi / yo'nalish bo'yicha aniqlik (eng zaifi birinchi). */
export function accuracyByType(attempts: Attempt[]) {
  const stats: Record<string, { c: number; t: number }> = {};
  for (const a of attempts)
    for (const [k, v] of Object.entries(a.byType ?? {})) {
      stats[k] ??= { c: 0, t: 0 };
      stats[k].c += v.correct;
      stats[k].t += v.total;
    }
  return Object.entries(stats)
    .map(([type, v]) => ({ type, correct: v.c, total: v.t, pct: v.c / Math.max(v.t, 1) }))
    .sort((a, b) => a.pct - b.pct);
}

export interface Achievement {
  id: string;
  title: string;
  desc: string;
  icon: "flame" | "rocket" | "trophy" | "book" | "pen" | "target" | "star" | "zap";
  /** 0..1 */
  progress: number;
  done: boolean;
}

export function achievements(attempts: Attempt[], words: SavedWord[], now: number): Achievement[] {
  const s = streak(attempts, now);
  const mocks = attempts.filter((a) => a.kind.endsWith("mock")).length;
  const essays = attempts.filter((a) => a.kind === "writing").length;
  const bestBand = Math.max(0, ...attempts.map((a) => a.band ?? 0));
  const bestSat = Math.max(0, ...attempts.map((a) => a.satScore ?? 0));
  const perfect = attempts.some((a) => a.total && a.score === a.total && a.total >= 5);
  const mk = (id: string, title: string, desc: string, icon: Achievement["icon"], cur: number, goal: number): Achievement => ({
    id, title, desc, icon, progress: Math.min(cur / goal, 1), done: cur >= goal,
  });
  return [
    mk("first", "Birinchi qadam", "Birinchi mashqni bajaring", "rocket", attempts.length, 1),
    mk("streak3", "Uch kun ketma-ket", "3 kun uzluksiz mashq qiling", "flame", s, 3),
    mk("streak7", "Bir hafta olovda", "7 kun uzluksiz mashq qiling", "flame", s, 7),
    mk("ten", "O'nlik", "10 ta mashq bajaring", "zap", attempts.length, 10),
    mk("mock", "Imtihon sinovi", "Birinchi to'liq mock testni yeching", "trophy", mocks, 1),
    mk("perfect", "Bexato", "Biror mashqda barcha savolga to'g'ri javob bering", "star", perfect ? 1 : 0, 1),
    mk("words", "So'z boyligi", "Lug'atga 25 ta so'z saqlang", "book", words.length, 25),
    mk("essay", "Qalam egasi", "3 ta esseni AI'ga tekshirtiring", "pen", essays, 3),
    mk("band7", "Band 7.0+", "IELTS mock yoki esseda 7.0 va undan yuqori oling", "target", bestBand >= 7 ? 1 : 0, 1),
    mk("sat1400", "SAT 1400+", "SAT mock testda 1400 va undan yuqori oling", "target", bestSat >= 1400 ? 1 : 0, 1),
  ];
}
