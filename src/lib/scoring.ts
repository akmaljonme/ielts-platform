import type { Question } from "@/content/types";

/** Javobni solishtirish uchun normallashtirish: kichik harf, ortiqcha bo'shliq/tinish belgisiz. */
export function normalize(s: string): string {
  return s
    .toLowerCase()
    .replace(/[“”"'‘’`]/g, "")
    .replace(/[.,;:!?]+$/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function isCorrect(q: Question, given: string | undefined): boolean {
  if (!given || !given.trim()) return false;
  const g = normalize(given);
  return q.answer.some((a) => normalize(a) === g);
}

// Rasmiy jadvallarga yaqin (40 savol uchun) xom ball -> band.
const LISTENING: [number, number][] = [
  [39, 9], [37, 8.5], [35, 8], [32, 7.5], [30, 7], [26, 6.5], [23, 6], [18, 5.5],
  [16, 5], [13, 4.5], [10, 4], [8, 3.5], [6, 3], [4, 2.5], [2, 2], [1, 1],
];
const READING: [number, number][] = [
  [39, 9], [37, 8.5], [35, 8], [32, 7.5], [30, 7], [26, 6.5], [23, 6], [18, 5.5],
  [16, 5], [13, 4.5], [10, 4], [8, 3.5], [6, 3], [4, 2.5], [2, 2], [1, 1],
];

/** Xom balldan band. Savollar 40 tadan kam bo'lsa, proporsional hisoblanadi (taxminiy). */
export const thresholds=[11,13,16,18,23,26,30,32,35,37,39];
export function bandFromRaw(skill: "reading" | "listening", raw: number, total: number,limits=thresholds): number {
  const scaled = total === 40 ? raw : Math.round((raw / Math.max(total, 1)) * 40);
  for(let i=limits.length-1;i>=0;i--)if(scaled>=limits[i])return 4+i/2;
  const table = skill === "listening" ? LISTENING : READING;
  for (const [min, band] of table) if (band<=4 && scaled >= min) return band;
  return 0;
}

export function formatBand(b: number): string {
  return Number.isInteger(b) ? `${b}.0` : String(b);
}
