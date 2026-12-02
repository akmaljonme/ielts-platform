// Kunlik sinov (Daily Challenge): har kuni bitta qiyin Math va bitta qiyin Reading & Writing savoli.
// Savollar saytdagi tayyor testlardan olinadi; kun bo'yicha tanlov o'zgarmas (hamma o'quvchida bir xil savol).
// Faqat serverda ishlatiladi: savol javobsiz beriladi, tekshiruvni "grade" funksiyasi bajaradi.
import { satDrills, satModules } from "@/content/sat";
import type { SatQuestion } from "@/content/sat/types";
import { builtRef } from "./secure-content";

function pool(section: "rw" | "math") {
  const units = [...satDrills.map((d) => ({ id: d.id, questions: d.questions })), ...satModules.map((m) => ({ id: m.id, questions: m.questions }))];
  const all = units.flatMap((u) => u.questions.filter((q) => q.section === section).map((q) => ({ unit: u.id, q })));
  const hard = all.filter((x) => x.q.difficulty === 3);
  return hard.length >= 5 ? hard : all.filter((x) => x.q.difficulty >= 2);
}

/** "2026-12-02" -> butun son (kunlar bo'yicha bir tekis aylanadi) */
const dayIndex = (day: string) => Math.floor(Date.parse(`${day}T00:00:00Z`) / 86400000);

function pick(section: "rw" | "math", day: string): SatQuestion | null {
  const p = pool(section);
  if (!p.length) return null;
  // Ikki bo'lim bir xil qadam bilan yurmasligi uchun Math'ga siljish qo'shiladi
  const { unit, q } = p[(dayIndex(day) * (section === "math" ? 7 : 5) + (section === "math" ? 3 : 0)) % p.length];
  const { evidence: _e, ...rest } = q;
  void _e;
  return { ...rest, answer: [], explanation: "", gk: { ref: builtRef(unit), k: q.id } };
}

export const dailyQuestions = (day: string) => ({ math: pick("math", day), rw: pick("rw", day) });
