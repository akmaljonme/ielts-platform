// Admin panel orqali qo'shilgan testlar: forma holati (bazada saqlanadi) va uni
// test dvigatellari tushunadigan ko'rinishga aylantirish. Bir joyda turadi, chunki
// tahrirlagich ham, o'quvchi sahifasi ham shu qoidalardan foydalanadi.
import type { Option, Paragraph, Question, QuestionGroup, QuestionType, ScriptLine, WritingPrompt, WritingTask1Type, WritingTask2Type } from "@/content/types";
import type { SatDomain, SatDrill, SatQuestion } from "@/content/sat/types";
import type { RunnerConfig } from "@/components/runner/types";

export type CustomKind = "reading" | "listening" | "writing" | "sat-rw" | "sat-math";
export type CustomExam = "ielts" | "sat";

export interface CustomRow {
  id: string;
  exam: CustomExam;
  kind: CustomKind;
  title: string;
  form: unknown;
  published: boolean;
  created_at: string;
}

export const KIND_LABEL: Record<CustomKind, string> = {
  reading: "Reading", listening: "Listening", writing: "Writing", "sat-rw": "Reading & Writing", "sat-math": "Math",
};
export const KINDS: Record<CustomExam, CustomKind[]> = { ielts: ["reading", "listening", "writing"], sat: ["sat-rw", "sat-math"] };
/** O'quvchi tomonda qaysi bo'limga tegishli (orqaga qaytish havolasi) */
export const KIND_HOME: Record<CustomKind, string> = { reading: "/reading", listening: "/listening", writing: "/writing", "sat-rw": "/sat/rw", "sat-math": "/sat/math" };

// ---------------- IELTS savol turlari ----------------

/** fixed — tayyor variantlar; mcq — har savolda o'z variantlari; shared — guruh uchun umumiy ro'yxat; text — yozma javob */
export type GroupMode = "fixed" | "mcq" | "shared" | "text";

export const TYPE_META: Record<Exclude<QuestionType, "map-labelling">, { label: string; mode: GroupMode; fixed?: string[]; instr: string; skills: ("reading" | "listening")[] }> = {
  tfng: { label: "True / False / Not Given", mode: "fixed", fixed: ["TRUE", "FALSE", "NOT GIVEN"], skills: ["reading"], instr: "Do the following statements agree with the information given in the passage? Write TRUE, FALSE or NOT GIVEN." },
  ynng: { label: "Yes / No / Not Given", mode: "fixed", fixed: ["YES", "NO", "NOT GIVEN"], skills: ["reading"], instr: "Do the following statements agree with the views of the writer? Write YES, NO or NOT GIVEN." },
  mcq: { label: "Multiple choice (A, B, C, D)", mode: "mcq", skills: ["reading", "listening"], instr: "Choose the correct letter, A, B, C or D." },
  "matching-headings": { label: "Matching headings", mode: "shared", skills: ["reading"], instr: "Choose the correct heading for each paragraph from the list of headings below." },
  "matching-information": { label: "Matching information (qaysi paragrafda)", mode: "shared", skills: ["reading"], instr: "Which paragraph contains the following information? Write the correct letter." },
  "matching-features": { label: "Matching features", mode: "shared", skills: ["reading", "listening"], instr: "Match each statement with the correct option from the list below." },
  "sentence-completion": { label: "Sentence completion", mode: "text", skills: ["reading", "listening"], instr: "Complete the sentences below. Write NO MORE THAN TWO WORDS for each answer." },
  "summary-completion": { label: "Summary completion", mode: "text", skills: ["reading"], instr: "Complete the summary below. Write NO MORE THAN TWO WORDS for each answer." },
  "short-answer": { label: "Short answer", mode: "text", skills: ["reading", "listening"], instr: "Answer the questions below. Write NO MORE THAN THREE WORDS AND/OR A NUMBER for each answer." },
  "form-completion": { label: "Form completion", mode: "text", skills: ["listening"], instr: "Complete the form below. Write NO MORE THAN TWO WORDS AND/OR A NUMBER for each answer." },
  "note-completion": { label: "Note completion", mode: "text", skills: ["listening"], instr: "Complete the notes below. Write ONE WORD AND/OR A NUMBER for each answer." },
  "table-completion": { label: "Table completion", mode: "text", skills: ["listening"], instr: "Complete the table below. Write NO MORE THAN TWO WORDS for each answer." },
};
export type GroupType = keyof typeof TYPE_META;

export interface QForm {
  prompt: string;
  /** mcq: variantlar, har biri yangi qatorda */
  options: string;
  /** fixed/mcq/shared: variant qiymati; text: to'g'ri javoblar, " / " bilan ajratilgan */
  answer: string;
  explanation: string;
  /** Matndagi aynan iqtibos (ixtiyoriy) */
  evidence: string;
}
export interface GroupForm {
  type: GroupType;
  instructions: string;
  /** shared: umumiy variantlar ro'yxati, har biri yangi qatorda */
  options: string;
  questions: QForm[];
}

export interface ReadingForm {
  difficulty: "oson" | "o'rta" | "qiyin";
  /** Abzaslar bo'sh qator bilan ajratiladi */
  text: string;
  /** Abzaslarni A, B, C... deb belgilash (matching savollari uchun) */
  labeled: boolean;
  groups: GroupForm[];
}
export interface ListeningForm {
  context: string;
  accent: "british" | "american" | "australian";
  audioUrl: string;
  /** Har qator: "Speaker: matn" */
  script: string;
  groups: GroupForm[];
}
export interface WritingForm {
  task: 1 | 2;
  type: WritingTask1Type | WritingTask2Type;
  topic: string;
  prompt: string;
  /** Task 1: grafik/jadval tavsifi, har bir fakt yangi qatorda */
  visual: string;
}
export interface SatQForm {
  passage: string;
  prompt: string;
  kind: "choice" | "text";
  options: [string, string, string, string];
  answer: string;
  explanation: string;
  difficulty: 1 | 2 | 3;
}
export interface SatForm {
  domain: SatDomain;
  questions: SatQForm[];
}

export const emptyQ = (): QForm => ({ prompt: "", options: "", answer: "", explanation: "", evidence: "" });
export const emptyGroup = (type: GroupType): GroupForm => ({ type, instructions: TYPE_META[type].instr, options: "", questions: [emptyQ()] });
export const emptySatQ = (kind: "choice" | "text" = "choice"): SatQForm => ({ passage: "", prompt: "", kind, options: ["", "", "", ""], answer: kind === "choice" ? "A" : "", explanation: "", difficulty: 2 });

export function emptyForm(kind: CustomKind): unknown {
  if (kind === "reading") return { difficulty: "o'rta", text: "", labeled: false, groups: [emptyGroup("tfng")] } satisfies ReadingForm;
  if (kind === "listening") return { context: "", accent: "british", audioUrl: "", script: "", groups: [emptyGroup("form-completion")] } satisfies ListeningForm;
  if (kind === "writing") return { task: 2, type: "opinion", topic: "", prompt: "", visual: "" } satisfies WritingForm;
  return { domain: kind === "sat-rw" ? "information-ideas" : "algebra", questions: [emptySatQ()] } satisfies SatForm;
}

// ---------------- Forma -> test ----------------

const lines = (s: string) => s.split("\n").map((x) => x.trim()).filter(Boolean);
const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const ROMAN = ["i", "ii", "iii", "iv", "v", "vi", "vii", "viii", "ix", "x", "xi", "xii", "xiii", "xiv", "xv"];

/** Guruhning umumiy variantlari (matching turlari uchun) */
export function sharedOptions(g: GroupForm): Option[] {
  const heads = g.type === "matching-headings";
  return lines(g.options).map((label, i) => ({ value: heads ? (ROMAN[i] ?? String(i + 1)) : (LETTERS[i] ?? String(i + 1)), label }));
}
export const mcqOptions = (q: QForm): Option[] => lines(q.options).map((label, i) => ({ value: LETTERS[i] ?? String(i + 1), label }));

function compileGroups(id: string, groups: GroupForm[]): QuestionGroup[] {
  let n = 0;
  return groups.map((g, gi) => {
    const meta = TYPE_META[g.type];
    const shared = meta.mode === "shared" ? sharedOptions(g) : undefined;
    const questions: Question[] = g.questions.map((q) => {
      n += 1;
      const base = { id: `${id}-g${gi}-q${n}`, number: n, prompt: q.prompt.trim(), evidence: q.evidence.trim(), explanation: q.explanation.trim() };
      if (meta.mode === "text") return { ...base, kind: "text", answer: q.answer.split("/").map((a) => a.trim()).filter(Boolean) };
      if (meta.mode === "fixed") return { ...base, kind: "choice", options: meta.fixed!.map((v) => ({ value: v, label: v })), answer: [q.answer] };
      if (meta.mode === "mcq") return { ...base, kind: "choice", options: mcqOptions(q), answer: [q.answer] };
      return { ...base, kind: "choice", answer: [q.answer] };
    });
    const first = questions[0]?.number ?? n;
    const last = questions[questions.length - 1]?.number ?? n;
    const range = first === last ? `Questions ${first}` : `Questions ${first}–${last}`;
    return { id: `${id}-g${gi}`, type: g.type, instructions: `${range}\n${g.instructions.trim()}`, sharedOptions: shared, questions };
  });
}

export function readingParagraphs(f: ReadingForm): Paragraph[] {
  return f.text
    .split(/\n\s*\n/)
    .map((t) => t.replace(/\s*\n\s*/g, " ").trim())
    .filter(Boolean)
    .map((text, i) => (f.labeled ? { label: LETTERS[i], text } : { text }));
}

export function scriptLines(script: string): ScriptLine[] {
  return lines(script).map((l) => {
    const m = l.match(/^([^:]{1,30}):\s*(.+)$/);
    return m ? { speaker: m[1].trim(), text: m[2].trim() } : { speaker: "Speaker", text: l };
  });
}

export function compileRunner(row: CustomRow): RunnerConfig | null {
  const ref = `custom:${row.id}`;
  if (row.kind === "reading") {
    const f = row.form as ReadingForm;
    return {
      skill: "reading", kind: "reading-passage", refId: ref, title: row.title, isMock: false, backHref: "/reading", defaultMode: "practice",
      parts: [{ id: row.id, label: "Passage", title: row.title, paragraphs: readingParagraphs(f), groups: compileGroups(row.id, f.groups) }],
    };
  }
  if (row.kind === "listening") {
    const f = row.form as ListeningForm;
    const script = scriptLines(f.script);
    const voices: Record<string, "male" | "female"> = {};
    [...new Set(script.map((s) => s.speaker))].forEach((sp, i) => (voices[sp] = i % 2 === 0 ? "female" : "male"));
    return {
      skill: "listening", kind: "listening-section", refId: ref, title: row.title, isMock: false, backHref: "/listening", defaultMode: "practice",
      parts: [{ id: row.id, label: "Part", title: row.title, listening: { context: f.context.trim(), voices, accent: f.accent, script, audioUrl: f.audioUrl || undefined }, groups: compileGroups(row.id, f.groups) }],
    };
  }
  return null;
}

export function compileWriting(row: CustomRow): WritingPrompt {
  const f = row.form as WritingForm;
  const visual = lines(f.visual);
  return {
    id: `custom:${row.id}`, task: f.task, type: f.type, topic: f.topic.trim() || row.title, prompt: f.prompt.trim(),
    visualDescription: f.task === 1 && visual.length ? visual : undefined,
    minWords: f.task === 1 ? 150 : 250, minutes: f.task === 1 ? 20 : 40,
  };
}

export function compileSat(row: CustomRow): SatDrill {
  const f = row.form as SatForm;
  const section = row.kind === "sat-math" ? "math" : "rw";
  const questions: SatQuestion[] = f.questions.map((q, i) => ({
    id: `custom:${row.id}:${i + 1}`, section, domain: f.domain, skill: "custom", difficulty: q.difficulty,
    passage: q.passage.trim() || undefined, prompt: q.prompt.trim(), kind: q.kind,
    options: q.kind === "choice" ? (["A", "B", "C", "D"] as const).map((value, k) => ({ value, label: q.options[k].trim() })) : undefined,
    answer: q.kind === "choice" ? [q.answer] : q.answer.split("|").map((a) => a.trim()).filter(Boolean),
    explanation: q.explanation.trim(),
  }));
  return { id: `custom:${row.id}`, section, domain: f.domain, skill: "custom", title: row.title, titleUz: "", strategy: [], questions };
}

// ---------------- Saqlashdan oldin tekshirish ----------------

/** Xatolar ro'yxati (o'zbekcha). Bo'sh bo'lsa — saqlash mumkin. */
export function validate(kind: CustomKind, title: string, form: unknown): string[] {
  const e: string[] = [];
  if (!title.trim()) e.push("Test nomini yozing.");
  if (kind === "writing") {
    const f = form as WritingForm;
    if (f.prompt.trim().length < 20) e.push("Topshiriq matnini yozing.");
    return e;
  }
  if (kind === "sat-rw" || kind === "sat-math") {
    const f = form as SatForm;
    if (!f.questions.length) e.push("Kamida bitta savol qo'shing.");
    f.questions.forEach((q, i) => {
      const n = `${i + 1}-savol`;
      if (!q.prompt.trim()) e.push(`${n}: savol matni yo'q.`);
      if (q.kind === "choice" && q.options.some((o) => !o.trim())) e.push(`${n}: to'rtta variantning hammasini to'ldiring.`);
      if (q.kind === "text" && !q.answer.trim()) e.push(`${n}: to'g'ri javobni yozing.`);
    });
    return e;
  }
  const f = form as ReadingForm & ListeningForm;
  if (kind === "reading" && f.text.trim().length < 100) e.push("Matn (passage) juda qisqa yoki yozilmagan.");
  if (kind === "listening" && !f.audioUrl && f.script.trim().length < 50) e.push("Audio yuklang yoki skriptni yozing (audio bo'lmasa, skriptni brauzer o'qiydi).");
  if (!f.groups.length) e.push("Kamida bitta savollar guruhini qo'shing.");
  let n = 0;
  f.groups.forEach((g, gi) => {
    const meta = TYPE_META[g.type];
    const shared = meta.mode === "shared" ? sharedOptions(g) : [];
    if (meta.mode === "shared" && shared.length < 2) e.push(`${gi + 1}-guruh: variantlar ro'yxatini yozing (kamida 2 ta).`);
    if (!g.questions.length) e.push(`${gi + 1}-guruh: kamida bitta savol qo'shing.`);
    g.questions.forEach((q) => {
      n += 1;
      const label = `${n}-savol`;
      if (!q.prompt.trim()) e.push(`${label}: savol matni yo'q.`);
      if (meta.mode === "text" && !q.answer.trim()) e.push(`${label}: to'g'ri javobni yozing.`);
      if (meta.mode === "fixed" && !meta.fixed!.includes(q.answer)) e.push(`${label}: to'g'ri javobni tanlang.`);
      if (meta.mode === "mcq") {
        const opts = mcqOptions(q);
        if (opts.length < 2) e.push(`${label}: kamida 2 ta variant yozing.`);
        else if (!opts.some((o) => o.value === q.answer)) e.push(`${label}: to'g'ri javobni tanlang.`);
      }
      if (meta.mode === "shared" && shared.length >= 2 && !shared.some((o) => o.value === q.answer)) e.push(`${label}: to'g'ri javobni tanlang.`);
    });
  });
  return e.slice(0, 8);
}
