// Admin panel orqali qo'shilgan testlar: forma holati (bazada saqlanadi) va uni
// test dvigatellari tushunadigan ko'rinishga aylantirish. Bir joyda turadi, chunki
// tahrirlagich ham, o'quvchi sahifasi ham shu qoidalardan foydalanadi.
import type { Option, Paragraph, Question, QuestionGroup, QuestionType, ScriptLine, SpeakingMock, WritingPrompt, WritingTask1Type, WritingTask2Type } from "@/content/types";
import type { SatDomain, SatDrill, SatModule, SatQuestion } from "@/content/sat/types";
import type { RunnerConfig } from "@/components/runner/types";

export type CustomKind = "reading" | "listening" | "writing" | "speaking" | "mock" | "sat-rw" | "sat-math" | "sat-mock";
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
  reading: "Reading", listening: "Listening", writing: "Writing", speaking: "Speaking", mock: "To'liq mock",
  "sat-rw": "Reading & Writing", "sat-math": "Math", "sat-mock": "To'liq mock",
};
export const KINDS: Record<CustomExam, CustomKind[]> = { ielts: ["reading", "listening", "writing", "speaking", "mock"], sat: ["sat-rw", "sat-math", "sat-mock"] };
/** O'quvchi tomonda qaysi bo'limga tegishli (orqaga qaytish havolasi) */
export const KIND_HOME: Record<CustomKind, string> = {
  reading: "/reading", listening: "/listening", writing: "/writing", speaking: "/speaking", mock: "/dashboard",
  "sat-rw": "/sat/rw", "sat-math": "/sat/math", "sat-mock": "/sat",
};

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
  "table-completion": { label: "Table completion (jadval)", mode: "text", skills: ["reading", "listening"], instr: "Complete the table below. Write NO MORE THAN TWO WORDS for each answer." },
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
  /** To'ldirish savollari ustidagi sarlavha (ixtiyoriy), masalan "Oyster Bay Sailing Club Courses" */
  title?: string;
  /** Jadval matni: har qator yangi satrda, kataklar "|" bilan ajratiladi, bo'sh joy — "____". Birinchi satr — sarlavhalar. */
  table?: string;
}

const BLANK = /_{3,}/g;
/** Jadval matnini ajratadi. Jadval bo'lmasa (kamida 2 satr va "|" yo'q) — null. */
export function parseTable(text: string | undefined): { head: string[]; rows: string[][] } | null {
  const ls = (text ?? "").split("\n").map((l) => l.trim()).filter(Boolean);
  if (ls.length < 2 || !ls.some((l) => l.includes("|"))) return null;
  const cells = ls.map((l) => l.replace(/^\||\|$/g, "").split("|").map((c) => c.trim()));
  const width = Math.max(...cells.map((r) => r.length));
  const pad = (r: string[]) => [...r, ...Array(width - r.length).fill("")];
  return { head: pad(cells[0]), rows: cells.slice(1).map(pad) };
}
/** Jadvaldagi bo'sh joylar soni (sarlavha qatoridan tashqari) */
export const tableBlanks = (text: string | undefined) => (parseTable(text)?.rows.flat().join(" ").match(BLANK) ?? []).length;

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
  /** Task 1: grafik, jadval yoki xarita rasmi (ixtiyoriy) */
  image?: string;
  /** Namuna javob (Band 8–9) — o'quvchi yozib, tekshirtirgach ko'radi */
  model?: string;
}
export interface SatQForm {
  passage: string;
  prompt: string;
  kind: "choice" | "text";
  options: [string, string, string, string];
  answer: string;
  explanation: string;
  difficulty: 1 | 2 | 3;
  /** Savolning o'z yo'nalishi (aralash modullarda). Bo'lmasa testning umumiy yo'nalishi olinadi. */
  domain?: SatDomain;
}
export interface SatForm {
  domain: SatDomain;
  questions: SatQForm[];
}

export interface SpeakingForm {
  /** Part 1 mavzusi va savollari (har biri yangi qatorda) */
  topic1: string;
  questions1: string;
  /** Part 2: cue card matni, "You should say" bandlari va qo'shimcha savol */
  cue: string;
  points: string;
  followUp: string;
  /** Part 3 mavzusi va savollari */
  topic3: string;
  questions3: string;
}
/** To'liq IELTS mock: admin qo'shgan testlardan yig'iladi (id lar) */
export interface MockForm {
  listening: string[];
  /** Listening uchun bitta umumiy audio (ixtiyoriy). Bo'lsa, qismlarning o'z audiosi o'rniga shu eshittiriladi. */
  listeningAudio?: string;
  reading: string[];
  writing1: string;
  writing2: string;
  speaking: string;
}
/** To'liq SAT mock: R&W va Math modullari (id lar, tartib bilan) */
export interface SatMockForm {
  rw: string[];
  math: string[];
}

/** Mock formasida ishlatilgan qism id'lari (tartib muhim emas; IELTS va SAT mock'lar uchun) */
export function mockRefs(form: unknown): string[] {
  const f = form as Partial<MockForm & SatMockForm>;
  return [...(f.listening ?? []), ...(f.reading ?? []), ...(f.rw ?? []), ...(f.math ?? []), f.writing1 ?? "", f.writing2 ?? "", f.speaking ?? ""].filter((x): x is string => Boolean(x));
}

export const emptyQ = (): QForm => ({ prompt: "", options: "", answer: "", explanation: "", evidence: "" });
export const emptyGroup = (type: GroupType): GroupForm => ({ type, instructions: TYPE_META[type].instr, options: "", questions: [emptyQ()] });
export const emptySatQ = (kind: "choice" | "text" = "choice"): SatQForm => ({ passage: "", prompt: "", kind, options: ["", "", "", ""], answer: kind === "choice" ? "A" : "", explanation: "", difficulty: 2 });

export function emptyForm(kind: CustomKind): unknown {
  if (kind === "reading") return { difficulty: "o'rta", text: "", labeled: false, groups: [emptyGroup("tfng")] } satisfies ReadingForm;
  if (kind === "listening") return { context: "", accent: "british", audioUrl: "", script: "", groups: [emptyGroup("form-completion")] } satisfies ListeningForm;
  if (kind === "writing") return { task: 2, type: "opinion", topic: "", prompt: "", visual: "" } satisfies WritingForm;
  if (kind === "speaking") return { topic1: "", questions1: "", cue: "", points: "", followUp: "", topic3: "", questions3: "" } satisfies SpeakingForm;
  if (kind === "mock") return { listening: [], reading: [], writing1: "", writing2: "", speaking: "" } satisfies MockForm;
  if (kind === "sat-mock") return { rw: [], math: [] } satisfies SatMockForm;
  return { domain: kind === "sat-rw" ? "information-ideas" : "algebra", questions: [emptySatQ()] } satisfies SatForm;
}

// ---------------- Forma -> test ----------------

const lines = (s: string) => s.split("\n").map((x) => x.trim()).filter(Boolean);
export const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
export const ROMAN = ["i", "ii", "iii", "iv", "v", "vi", "vii", "viii", "ix", "x", "xi", "xii", "xiii", "xiv", "xv"];

/** Guruhning umumiy variantlari (matching turlari uchun) */
export function sharedOptions(g: GroupForm): Option[] {
  const heads = g.type === "matching-headings";
  return lines(g.options).map((label, i) => ({ value: heads ? (ROMAN[i] ?? String(i + 1)) : (LETTERS[i] ?? String(i + 1)), label }));
}
export const mcqOptions = (q: QForm): Option[] => lines(q.options).map((label, i) => ({ value: LETTERS[i] ?? String(i + 1), label }));

function compileGroups(id: string, groups: GroupForm[], startAt = 0): QuestionGroup[] {
  let n = startAt;
  return groups.map((g, gi) => {
    const meta = TYPE_META[g.type];
    const shared = meta.mode === "shared" ? sharedOptions(g) : undefined;
    const table = meta.mode === "text" ? parseTable(g.table) : null;
    const startOfGroup = n;
    const cellPrompts: string[] = [];
    table?.rows.forEach((row) =>
      row.forEach((cell) => {
        const k = (cell.match(BLANK) ?? []).length;
        for (let b = 0; b < k; b++) {
          let seen = -1;
          const text = cell.replace(/•/g, " ").replace(BLANK, () => (++seen === b ? "____" : "…")).replace(/\s+/g, " ").trim();
          cellPrompts.push(row[0] && row[0] !== cell ? `${row[0]}: ${text}` : text);
        }
      }),
    );
    const questions: Question[] = g.questions.map((q, qi) => {
      n += 1;
      // Jadvalli guruhda savol matni yozilmagan bo'lsa, o'sha katak matni ishlatiladi (izoh va AI tahlili uchun)
      const base = { id: `${id}-g${gi}-q${n}`, number: n, prompt: q.prompt.trim() || cellPrompts[n - startOfGroup - 1] || "", evidence: (q.evidence ?? "").trim(), explanation: (q.explanation ?? "").trim(), gk: { ref: `custom:${id}`, k: `g${gi}-q${qi}` } };
      if (meta.mode === "text") return { ...base, kind: "text", answer: q.answer.split("/").map((a) => a.trim()).filter(Boolean) };
      if (meta.mode === "fixed") return { ...base, kind: "choice", options: meta.fixed!.map((v) => ({ value: v, label: v })), answer: [q.answer] };
      if (meta.mode === "mcq") return { ...base, kind: "choice", options: mcqOptions(q), answer: [q.answer] };
      return { ...base, kind: "choice", answer: [q.answer] };
    });
    const first = questions[0]?.number ?? n;
    const last = questions[questions.length - 1]?.number ?? n;
    const range = first === last ? `Questions ${first}` : `Questions ${first}–${last}`;
    return { id: `${id}-g${gi}`, type: g.type, instructions: `${range}\n${g.instructions.trim()}`, sharedOptions: shared, questions, title: g.title?.trim() || undefined, table: table ?? undefined };
  });
}

/** Javoblar bazada ajratib olinganmi (formada javob qolmagan) — unda tekshiruvni server qiladi */
const isSecure = (groups: QuestionGroup[]) => groups.length > 0 && groups.every((g) => g.questions.every((q) => q.answer.every((a) => !a)));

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
    const groups = compileGroups(row.id, f.groups);
    return {
      skill: "reading", kind: "reading-passage", refId: ref, title: row.title, isMock: false, backHref: "/reading", defaultMode: "practice",
      parts: [{ id: row.id, label: "Passage", title: row.title, paragraphs: readingParagraphs(f), groups }],
      secure: isSecure(groups),
    };
  }
  if (row.kind === "listening") {
    const f = row.form as ListeningForm;
    const script = scriptLines(f.script ?? "");
    const voices: Record<string, "male" | "female"> = {};
    [...new Set(script.map((s) => s.speaker))].forEach((sp, i) => (voices[sp] = i % 2 === 0 ? "female" : "male"));
    const groups = compileGroups(row.id, f.groups);
    return {
      skill: "listening", kind: "listening-section", refId: ref, title: row.title, isMock: false, backHref: "/listening", defaultMode: "practice",
      parts: [{ id: row.id, label: "Part", title: row.title, listening: { context: f.context.trim(), voices, accent: f.accent, script, audioUrl: f.audioUrl || undefined }, groups }],
      secure: isSecure(groups),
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
    imageUrl: f.task === 1 && f.image ? f.image : undefined, modelAnswer: f.model?.trim() || undefined,
  };
}

export function compileSat(row: CustomRow): SatDrill {
  const f = row.form as SatForm;
  const section = row.kind === "sat-math" ? "math" : "rw";
  const questions: SatQuestion[] = f.questions.map((q, i) => ({
    id: `custom:${row.id}:${i + 1}`, section, domain: q.domain ?? f.domain, skill: "custom", difficulty: q.difficulty,
    passage: q.passage.trim() || undefined, prompt: q.prompt.trim(), kind: q.kind,
    options: q.kind === "choice" ? (["A", "B", "C", "D"] as const).map((value, k) => ({ value, label: q.options[k].trim() })) : undefined,
    answer: q.kind === "choice" ? [q.answer] : q.answer.split("|").map((a) => a.trim()).filter(Boolean),
    explanation: (q.explanation ?? "").trim(),
    gk: { ref: `custom:${row.id}`, k: `q${i}` },
  }));
  return { id: `custom:${row.id}`, section, domain: f.domain, skill: "custom", title: row.title, titleUz: "", strategy: [], questions };
}

export function compileSpeaking(row: CustomRow): SpeakingMock {
  const f = row.form as SpeakingForm;
  return {
    id: `custom:${row.id}`,
    title: row.title,
    part1: [{ topic: f.topic1.trim() || "General", questions: lines(f.questions1) }],
    part2: { cue: f.cue.trim(), points: lines(f.points), followUp: f.followUp.trim() || undefined },
    part3: { topic: f.topic3.trim() || "Discussion", questions: lines(f.questions3) },
  };
}

export const questionCount = (groups: GroupForm[]) => groups.reduce((n, g) => n + g.questions.length, 0);

/** To'liq mockning Listening yoki Reading qismi: bir nechta testni bitta imtihonga birlashtiradi (savollar ketma-ket raqamlanadi). */
export function compileMockSkill(mock: CustomRow, skill: "reading" | "listening", rows: CustomRow[]): RunnerConfig {
  let n = 0;
  const parts = rows.map((r, i) => {
    const f = r.form as ReadingForm & ListeningForm;
    const groups = compileGroups(r.id, f.groups, n);
    n += questionCount(f.groups);
    if (skill === "reading") return { id: r.id, label: `Passage ${i + 1}`, title: r.title, paragraphs: readingParagraphs(f), groups };
    const script = scriptLines(f.script ?? "");
    const voices: Record<string, "male" | "female"> = {};
    [...new Set(script.map((s) => s.speaker))].forEach((sp, k) => (voices[sp] = k % 2 === 0 ? "female" : "male"));
    return { id: r.id, label: `Part ${i + 1}`, title: r.title, listening: { context: f.context.trim(), voices, accent: f.accent, script, audioUrl: f.audioUrl || undefined }, groups };
  });
  return {
    skill, kind: skill === "reading" ? "reading-mock" : "listening-mock", refId: mockPartRef(mock.id, skill),
    title: `${mock.title} — ${skill === "reading" ? "Reading" : "Listening"}`, parts, isMock: true,
    examTimeSec: skill === "reading" ? 60 * 60 : undefined, backHref: `/custom?id=${mock.id}`,
    commonAudioUrl: skill === "listening" ? (mock.form as MockForm).listeningAudio || undefined : undefined,
    secure: isSecure(parts.flatMap((p) => p.groups)),
  };
}
/** Mock qismining natijasi qaysi nom bilan saqlanadi */
export const mockPartRef = (mockId: string, skill: "reading" | "listening") => `custom:${mockId}:${skill}`;

/** To'liq SAT mock: tanlangan testlar modullarga aylanadi (R&W — 32 daqiqa, Math — 35 daqiqa). */
export function compileSatMock(rows: { rw: CustomRow[]; math: CustomRow[] }): SatModule[] {
  const mod = (r: CustomRow, i: number): SatModule => {
    const d = compileSat(r);
    return { id: d.id, section: d.section, index: i === 0 ? 1 : 2, title: `${d.section === "math" ? "Math" : "Reading and Writing"} — Module ${i + 1}`, minutes: d.section === "math" ? 35 : 32, questions: d.questions };
  };
  return [...rows.rw.map(mod), ...rows.math.map(mod)];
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
  if (kind === "speaking") {
    const f = form as SpeakingForm;
    if (lines(f.questions1).length < 1) e.push("Part 1 uchun kamida bitta savol yozing.");
    if (f.cue.trim().length < 10) e.push("Part 2 cue card matnini yozing.");
    if (lines(f.questions3).length < 1) e.push("Part 3 uchun kamida bitta savol yozing.");
    if (lines(f.questions1).length + lines(f.questions3).length > 11) e.push("Savollar juda ko'p: Part 1 va Part 3 da jami 11 tadan oshmasin (AI tekshiruvi uchun).");
    return e;
  }
  if (kind === "mock") {
    const f = form as MockForm;
    if (!f.listening.length && !f.reading.length && !f.writing1 && !f.writing2 && !f.speaking) e.push("Kamida bitta bo'lim uchun test tanlang.");
    return e;
  }
  if (kind === "sat-mock") {
    const f = form as SatMockForm;
    if (!f.rw.length) e.push("Kamida bitta Reading & Writing modulini tanlang.");
    if (!f.math.length) e.push("Kamida bitta Math modulini tanlang.");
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

  if (!f.groups.length) e.push("Kamida bitta savollar guruhini qo'shing.");
  let n = 0;
  f.groups.forEach((g, gi) => {
    const meta = TYPE_META[g.type];
    const shared = meta.mode === "shared" ? sharedOptions(g) : [];
    if (meta.mode === "shared" && shared.length < 2) e.push(`${gi + 1}-guruh: variantlar ro'yxatini yozing (kamida 2 ta).`);
    if (!g.questions.length) e.push(`${gi + 1}-guruh: kamida bitta savol qo'shing.`);
    // Jadvalli guruh: har bir "____" — bitta savol, soni teng bo'lishi kerak; savol matni shart emas
    const hasTable = meta.mode === "text" && Boolean(g.table?.trim());
    if (hasTable) {
      if (!parseTable(g.table)) e.push(`${gi + 1}-guruh: jadval noto'g'ri — kamida 2 satr yozing va kataklarni "|" bilan ajrating.`);
      else if (tableBlanks(g.table) !== g.questions.length) e.push(`${gi + 1}-guruh: jadvalda ${tableBlanks(g.table)} ta bo'sh joy (____), savollar esa ${g.questions.length} ta. Soni teng bo'lsin.`);
    }
    g.questions.forEach((q) => {
      n += 1;
      const label = `${n}-savol`;
      if (!hasTable && !q.prompt.trim()) e.push(`${label}: savol matni yo'q.`);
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
