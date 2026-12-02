// Saytdagi tayyor testlarni "yopiq" ko'rinishga keltiradi: to'g'ri javob, izoh va dalil brauzerga yuborilmaydi,
// ularni server (Supabase "grade" funksiyasi) answer_keys jadvalidan o'qib tekshiradi.
// DIQQAT: bu fayl faqat serverda ishlatiladi (sahifalar va API). Brauzer komponentlaridan import qilinmasin —
// aks holda javoblar yana brauzer kodiga tushib qoladi.
import { listeningDrills, listeningSections, readingDrills, readingPassages } from "@/content";
import { satDrills, satModules } from "@/content/sat";
import type { SatModule, SatQuestion } from "@/content/sat/types";
import type { QuestionGroup, ScriptLine } from "@/content/types";
import type { RunnerConfig } from "@/components/runner/types";

/** Tayyor test qismining answer_keys'dagi nomi (passage, bo'lim, mashq yoki SAT modul id si bo'yicha) */
export const builtRef = (unitId: string) => `b:${unitId}`;

/** Tayyor Listening qismining audio fayli (public/audio/listening). Skript o'zgarsa, fayl qayta yaratilishi kerak. */
export const builtAudio = (unitId: string) => `/audio/listening/${unitId}.mp3`;

export function secureRunner(cfg: RunnerConfig): RunnerConfig {
  return {
    ...cfg,
    secure: true,
    parts: cfg.parts.map((p) => ({
      ...p,
      // Listening: skript (undan javobni topish mumkin) yuborilmaydi — o'rniga oldindan yozilgan audio eshittiriladi.
      // Skript tekshiruvdan keyin server javobi bilan birga keladi.
      ...(p.listening ? { listening: { ...p.listening, script: [], audioUrl: p.listening.audioUrl ?? builtAudio(p.id) } } : {}),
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
  /** "_script" — Listening skripti: tekshiruvdan keyin o'quvchiga beriladi */
  /** "_meta" — SAT bo'limi (ballni bo'limlar bo'yicha hisoblash uchun) */
  items: Record<string, { a: string[]; t: string; ex: string; ev: string; lines?: ScriptLine[]; section?: "rw" | "math" }>;
}

const ieltsRow = (id: string, groups: QuestionGroup[], script?: ScriptLine[]): KeyRow => ({
  ref: builtRef(id),
  exam: "ielts",
  items: {
    ...Object.fromEntries(groups.flatMap((g) => g.questions.map((q) => [q.id, { a: q.answer, t: "norm", ex: q.explanation ?? "", ev: q.evidence ?? "" }]))),
    ...(script?.length ? { _script: { a: [], t: "script", ex: "", ev: "", lines: script } } : {}),
  },
});
const satRow = (id: string, questions: SatQuestion[]): KeyRow => ({
  ref: builtRef(id),
  exam: "sat",
  items: {
    ...Object.fromEntries(questions.map((q) => [q.id, { a: q.answer, t: q.kind === "choice" ? "sat-choice" : "sat-text", ex: q.explanation ?? "", ev: q.evidence ?? "" }])),
    ...(questions[0] ? { _meta: { a: [], t: "meta", ex: "", ev: "", section: questions[0].section } } : {}),
  },
});

/** Barcha tayyor testlarning javob kalitlari — bazaga yozish uchun */
export function builtInKeys(): KeyRow[] {
  return [
    ...readingPassages.map((p) => ieltsRow(p.id, p.groups)),
    ...listeningSections.map((s) => ieltsRow(s.id, s.groups, s.script)),
    ...[...readingDrills, ...listeningDrills].map((d) => ieltsRow(d.id, d.groups, d.listening?.script)),
    ...satModules.map((m) => satRow(m.id, m.questions)),
    ...satDrills.map((d) => satRow(d.id, d.questions)),
  ];
}
