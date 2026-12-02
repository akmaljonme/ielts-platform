// Saytdagi tayyor testlarni "yopiq" ko'rinishga keltiradi: to'g'ri javob, izoh va dalil brauzerga yuborilmaydi,
// ularni server (Supabase "grade" funksiyasi) answer_keys jadvalidan o'qib tekshiradi.
// DIQQAT: bu fayl faqat serverda ishlatiladi (sahifalar va API). Brauzer komponentlaridan import qilinmasin —
// aks holda javoblar yana brauzer kodiga tushib qoladi.
import { listeningDrills, listeningSections, readingDrills, readingPassages } from "@/content";
import { satDrills, satModules } from "@/content/sat";
import type { SatModule, SatQuestion } from "@/content/sat/types";
import type { QuestionGroup } from "@/content/types";
import type { RunnerConfig } from "@/components/runner/types";

/** Tayyor test qismining answer_keys'dagi nomi (passage, bo'lim, mashq yoki SAT modul id si bo'yicha) */
export const builtRef = (unitId: string) => `b:${unitId}`;

export function secureRunner(cfg: RunnerConfig): RunnerConfig {
  return {
    ...cfg,
    secure: true,
    parts: cfg.parts.map((p) => ({
      ...p,
      groups: p.groups.map((g) => ({
        ...g,
        questions: g.questions.map((q) => ({ ...q, answer: [], evidence: "", explanation: "", gk: { ref: builtRef(p.id), k: q.id } })),
      })),
    })),
  };
}

export function secureModules(modules: SatModule[]): SatModule[] {
  return modules.map((m) => ({
    ...m,
    questions: m.questions.map((q) => {
      const { evidence: _evidence, ...rest } = q;
      void _evidence;
      return { ...rest, answer: [], explanation: "", gk: { ref: builtRef(m.id), k: q.id } };
    }),
  }));
}

export interface KeyRow {
  ref: string;
  exam: "ielts" | "sat";
  items: Record<string, { a: string[]; t: string; ex: string; ev: string }>;
}

const ieltsRow = (id: string, groups: QuestionGroup[]): KeyRow => ({
  ref: builtRef(id),
  exam: "ielts",
  items: Object.fromEntries(groups.flatMap((g) => g.questions.map((q) => [q.id, { a: q.answer, t: "norm", ex: q.explanation ?? "", ev: q.evidence ?? "" }]))),
});
const satRow = (id: string, questions: SatQuestion[]): KeyRow => ({
  ref: builtRef(id),
  exam: "sat",
  items: Object.fromEntries(questions.map((q) => [q.id, { a: q.answer, t: q.kind === "choice" ? "sat-choice" : "sat-text", ex: q.explanation ?? "", ev: q.evidence ?? "" }])),
});

/** Barcha tayyor testlarning javob kalitlari — bazaga yozish uchun */
export function builtInKeys(): KeyRow[] {
  return [
    ...readingPassages.map((p) => ieltsRow(p.id, p.groups)),
    ...listeningSections.map((s) => ieltsRow(s.id, s.groups)),
    ...[...readingDrills, ...listeningDrills].map((d) => ieltsRow(d.id, d.groups)),
    ...satModules.map((m) => satRow(m.id, m.questions)),
    ...satDrills.map((d) => satRow(d.id, d.questions)),
  ];
}
