import type { Paragraph, QuestionGroup, ScriptLine, Skill } from "@/content/types";
import type { Attempt } from "@/lib/storage";

export interface RunnerListening {
  context: string;
  voices: Record<string, "male" | "female">;
  accent: "british" | "american" | "australian";
  script: ScriptLine[];
  audioUrl?: string;
}

export interface RunnerPart {
  id: string;
  label: string; // "Passage 1" / "Part 1"
  title: string;
  paragraphs?: Paragraph[];
  listening?: RunnerListening;
  groups: QuestionGroup[];
  videoUrl?: string;
}

export interface RunnerConfig {
  skill: Skill;
  kind: Attempt["kind"];
  refId: string;
  title: string;
  parts: RunnerPart[];
  /** Mock testlar: band ko'rsatish va rejim tanlash */
  isMock: boolean;
  /** Exam rejimidagi vaqt (reading: 3600) */
  examTimeSec?: number;
  backHref: string;
  /** Savol turi bo'yicha mashq uchun strategiya */
  strategy?: string[];
  /** Listening mock: barcha qismlar uchun bitta umumiy audio (bo'lsa, qismlarning o'z audiosi ishlatilmaydi) */
  commonAudioUrl?: string;
  /** To'g'ri javoblar brauzerga berilmagan: tekshiruvni server qiladi (lib/grade.ts) */
  secure?: boolean;
  /** Ixtiyoriy: avvaldan tanlangan rejim */
  defaultMode?: "exam" | "practice";
}

export type Answers = Record<string, string>; // question.id -> javob
