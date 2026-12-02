// Saytdagi tayyor testni admin tahrirlay oladigan ko'rinishga (forma) o'tkazadi.
// Tayyor testlar kod ichida turadi va o'zgarmaydi; tahrirlash uchun ularning
// nusxasi bazaga yoziladi, asl nusxa esa o'quvchilardan yashiriladi.
import { listeningDrills, listeningMocks, listeningSections } from "@/content/listening";
import { readingDrills, readingMocks, readingPassages } from "@/content/reading";
import { satDrills, satMocks, satModules } from "@/content/sat";
import type { SatQuestion } from "@/content/sat/types";
import type { Paragraph, QuestionGroup, ScriptLine, WritingPrompt } from "@/content/types";
import { writingPrompts } from "@/content/writing";
import { speakingMocks } from "@/content/speaking";
import { builtAudio } from "./secure-content";
import {
  LETTERS, ROMAN, TYPE_META,
  type CustomKind, type GroupForm, type GroupType, type ListeningForm, type MockForm, type ReadingForm, type SatForm, type SatMockForm, type SatQForm, type SpeakingForm, type WritingForm,
} from "./custom";

export interface Draft {
  kind: CustomKind;
  title: string;
  form: unknown;
}
/** Bitta tayyor test = bir yoki bir nechta qism + (mock bo'lsa) ularni birlashtiruvchi forma */
export interface Copy {
  parts: Draft[];
  /** Qismlar saqlangach, ularning id lari bilan mock formasi yasaladi */
  mock?: { kind: "mock" | "sat-mock"; title: string; skill?: "reading" | "listening"; rwCount?: number };
}

const isFixed = (g: QuestionGroup, fixed: string[]) => g.questions.every((q) => q.kind === "choice" && (q.options ?? []).map((o) => o.value).join("|") === fixed.join("|"));

export function groupsToForm(groups: QuestionGroup[]): GroupForm[] {
  return groups.map((g) => {
    // Forma tushunadigan turga keltiramiz (masalan, map-labelling alohida turi yo'q)
    let type: GroupType;
    const meta = g.type === "map-labelling" ? null : TYPE_META[g.type];
    if (g.sharedOptions?.length) type = meta?.mode === "shared" ? (g.type as GroupType) : "matching-features";
    else if (g.questions.every((q) => q.kind === "text")) type = meta?.mode === "text" ? (g.type as GroupType) : "note-completion";
    else if (meta?.mode === "fixed" && isFixed(g, meta.fixed!)) type = g.type as GroupType;
    else type = "mcq";
    const mode = TYPE_META[type].mode;
    const heads = type === "matching-headings";
    const instr = g.instructions.replace(/^Questions?\s+\d+(\s*[–—-]\s*\d+)?\s*[.:\n]?\s*/i, "").trim();
    return {
      type,
      instructions: [instr || TYPE_META[type].instr, g.title].filter(Boolean).join("\n"),
      options: mode === "shared" ? (g.sharedOptions ?? []).map((o) => o.label).join("\n") : "",
      questions: g.questions.map((q) => {
        const opts = mode === "shared" ? (g.sharedOptions ?? []) : (q.options ?? []);
        const i = opts.findIndex((o) => o.value === q.answer[0]);
        const answer =
          mode === "text" ? q.answer.join(" / ")
          : mode === "fixed" ? (q.answer[0] ?? "")
          : i < 0 ? ""
          : mode === "shared" && heads ? (ROMAN[i] ?? String(i + 1))
          : (LETTERS[i] ?? String(i + 1));
        return { prompt: q.prompt, options: mode === "mcq" ? (q.options ?? []).map((o) => o.label).join("\n") : "", answer, explanation: q.explanation ?? "", evidence: q.evidence ?? "" };
      }),
    };
  });
}

const readingForm = (paragraphs: Paragraph[], groups: QuestionGroup[], difficulty: ReadingForm["difficulty"] = "o'rta"): ReadingForm => ({
  difficulty, text: paragraphs.map((p) => p.text).join("\n\n"), labeled: paragraphs.some((p) => p.label), groups: groupsToForm(groups),
});
const listeningForm = (l: { context: string; accent: ListeningForm["accent"]; script: ScriptLine[]; audioUrl?: string }, groups: QuestionGroup[]): ListeningForm => ({
  context: l.context, accent: l.accent, audioUrl: l.audioUrl ?? "", script: l.script.map((s) => `${s.speaker}: ${s.text}`).join("\n"), groups: groupsToForm(groups),
});

function writingForm(w: WritingPrompt): WritingForm {
  // Grafik ma'lumotlari forma ichida matnli tavsifga aylanadi
  const chart = w.chart ? [w.chart.title + (w.chart.unit ? ` (${w.chart.unit})` : ""), ...w.chart.series.map((s) => `${s.name}: ${w.chart!.labels.map((l, i) => `${l} — ${s.values[i]}`).join(", ")}`)] : [];
  return { task: w.task, type: w.type, topic: w.topic, prompt: w.prompt, visual: [...chart, ...(w.visualDescription ?? [])].join("\n") };
}

function satQ(q: SatQuestion): SatQForm {
  const table = q.table ? [q.table.title, q.table.headers.join(" | "), ...q.table.rows.map((r) => r.join(" | "))].filter(Boolean).join("\n") : "";
  const passage = [q.passage2 ? `Text 1\n${q.passage ?? ""}\n\nText 2\n${q.passage2}` : (q.passage ?? ""), table].filter(Boolean).join("\n\n");
  const labels = (["A", "B", "C", "D"] as const).map((v) => q.options?.find((o) => o.value === v)?.label ?? "") as SatQForm["options"];
  return { passage, prompt: q.prompt, kind: q.kind, options: labels, answer: q.kind === "choice" ? (q.answer[0] ?? "A") : q.answer.join(" | "), explanation: q.explanation, difficulty: q.difficulty, domain: q.domain };
}
const satDraft = (m: { section: "rw" | "math"; title: string; questions: SatQuestion[] }): Draft => ({
  kind: m.section === "math" ? "sat-math" : "sat-rw", title: m.title,
  form: { domain: m.questions[0]?.domain ?? (m.section === "math" ? "algebra" : "information-ideas"), questions: m.questions.map(satQ) } satisfies SatForm,
});

/** Tayyor testni (ref — uning id si) tahrirlanadigan nusxaga aylantiradi. Topilmasa null. */
export function copyBuiltIn(ref: string): Copy | null {
  const passage = readingPassages.find((p) => p.id === ref);
  if (passage) return { parts: [{ kind: "reading", title: passage.title, form: readingForm(passage.paragraphs, passage.groups, passage.difficulty) }] };
  const section = listeningSections.find((s) => s.id === ref);
  if (section) return { parts: [{ kind: "listening", title: section.title, form: listeningForm({ ...section, audioUrl: section.audioUrl ?? builtAudio(section.id) }, section.groups) }] };
  const drill = [...readingDrills, ...listeningDrills].find((d) => d.id === ref);
  if (drill?.passage) return { parts: [{ kind: "reading", title: drill.title, form: readingForm(drill.passage.paragraphs, drill.groups) }] };
  if (drill?.listening) return { parts: [{ kind: "listening", title: drill.title, form: listeningForm({ ...drill.listening, audioUrl: drill.listening.audioUrl ?? builtAudio(drill.id) }, drill.groups) }] };
  const writing = writingPrompts.find((w) => w.id === ref);
  if (writing) return { parts: [{ kind: "writing", title: writing.topic, form: writingForm(writing) }] };

  const speaking = speakingMocks.find((m) => m.id === ref);
  if (speaking)
    return {
      parts: [{
        kind: "speaking", title: speaking.title,
        form: {
          topic1: speaking.part1[0]?.topic ?? "", questions1: speaking.part1.flatMap((p) => p.questions).slice(0, 5).join("\n"),
          cue: speaking.part2.cue, points: speaking.part2.points.join("\n"), followUp: speaking.part2.followUp ?? "",
          topic3: speaking.part3.topic, questions3: speaking.part3.questions.slice(0, 5).join("\n"),
        } satisfies SpeakingForm,
      }],
    };

  const rMock = readingMocks.find((m) => m.id === ref);
  if (rMock) {
    const ps = rMock.passageIds.flatMap((id) => readingPassages.filter((p) => p.id === id));
    return {
      parts: ps.map((p) => ({ kind: "reading" as const, title: `${rMock.title} — ${p.title}`, form: readingForm(p.paragraphs, p.groups, p.difficulty) })),
      mock: { kind: "mock", title: rMock.title, skill: "reading" },
    };
  }
  const lMock = listeningMocks.find((m) => m.id === ref);
  if (lMock) {
    const ss = lMock.sectionIds.flatMap((id) => listeningSections.filter((s) => s.id === id));
    return {
      parts: ss.map((s) => ({ kind: "listening" as const, title: `${lMock.title} — ${s.title}`, form: listeningForm({ ...s, audioUrl: s.audioUrl ?? builtAudio(s.id) }, s.groups) })),
      mock: { kind: "mock", title: lMock.title, skill: "listening" },
    };
  }

  const sDrill = satDrills.find((d) => d.id === ref);
  if (sDrill) return { parts: [satDraft(sDrill)] };
  const sModule = satModules.find((m) => m.id === ref);
  if (sModule) return { parts: [satDraft(sModule)] };
  const sMock = satMocks.find((m) => m.id === ref);
  if (sMock) {
    const ms = sMock.moduleIds.flatMap((id) => satModules.filter((m) => m.id === id));
    const rwCount = ms.filter((m) => m.section === "rw").length;
    return {
      parts: ms.map((m) => ({ ...satDraft(m), title: `${sMock.title} — ${m.title}` })),
      mock: { kind: "sat-mock", title: sMock.title, rwCount },
    };
  }
  return null;
}
