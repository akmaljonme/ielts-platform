import type { SatDrill, SatModule, SatQuestion } from "@/content/sat/types";

/** Mashqni "modul" ko'rinishiga keltirish (test dvigateli bitta formatda ishlaydi). */
export function drillAsModule(d: SatDrill): SatModule {
  return { id: d.id, section: d.section, index: 1, title: d.title, minutes: 0, questions: d.questions };
}

/** "3/4", "0.75", ".75", "-1.5" kabi yozuvni songa aylantiradi. */
function toNumber(s: string): number | null {
  const t = s.trim().replace(/\s+/g, "").replace(",", ".");
  if (/^-?\d*\.?\d+$/.test(t)) return Number(t);
  const m = t.match(/^(-?\d+)\/(\d+)$/);
  if (m && Number(m[2]) !== 0) return Number(m[1]) / Number(m[2]);
  return null;
}

export function isSatCorrect(q: SatQuestion, given: string | undefined): boolean {
  if (!given || !given.trim()) return false;
  if (q.kind === "choice") return q.answer.includes(given);
  const g = given.trim().toLowerCase().replace(/\s+/g, "");
  if (q.answer.some((a) => a.trim().toLowerCase().replace(/\s+/g, "") === g)) return true;
  // Sonli tenglik: SAT kasr va o'nli yozuvni teng qabul qiladi (4 xonagacha yaxlitlash/qirqish bilan).
  const gn = toNumber(given);
  if (gn === null) return false;
  return q.answer.some((a) => {
    const an = toNumber(a);
    if (an === null) return false;
    const tol = Number.isInteger(an) ? 1e-9 : 6e-4;
    return Math.abs(an - gn) <= tol;
  });
}

/**
 * Xom balldan bo'lim balli (200–800). Rasmiy shkala har bir test uchun alohida va adaptiv —
 * bu faqat chiziqli TAXMIN.
 */
export function sectionScore(raw: number, total: number): number {
  if (!total) return 200;
  return Math.round((200 + (600 * raw) / total) / 10) * 10;
}
