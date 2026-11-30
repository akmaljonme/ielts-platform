import "server-only";
import { z } from "zod";
import { LETTERS, ROMAN, TYPE_META, type GroupForm, type GroupType, type ListeningForm, type ReadingForm, type SatForm, type SatQForm, type SpeakingForm, type WritingForm } from "./custom";

// PDF'dan test ajratib olish: AI javobining sxemalari va uni tahrirlagich
// formasiga keltirish. AI har chaqiruvda bitta bo'lakni qaytaradi (bitta passage,
// bitta listening qismi, SAT savollarining bir bo'lagi) — javob qisqa va tez bo'lishi uchun.

const GROUP_TYPES = Object.keys(TYPE_META) as [GroupType, ...GroupType[]];
const Q = z.object({ prompt: z.string(), options: z.array(z.string()), answer: z.string(), explanation: z.string(), evidence: z.string() });
const Group = z.object({ type: z.enum(GROUP_TYPES), instructions: z.string(), options: z.array(z.string()), questions: z.array(Q) });

export const SCHEMAS = {
  reading: z.object({ found: z.boolean(), title: z.string(), answersFromKey: z.boolean(), labeled: z.boolean(), paragraphs: z.array(z.string()), groups: z.array(Group) }),
  listening: z.object({ found: z.boolean(), title: z.string(), answersFromKey: z.boolean(), context: z.string(), script: z.array(z.string()), groups: z.array(Group) }),
  writing: z.object({ tasks: z.array(z.object({ task: z.number(), type: z.string(), topic: z.string(), prompt: z.string(), visual: z.array(z.string()) })) }),
  speaking: z.object({ found: z.boolean(), topic1: z.string(), questions1: z.array(z.string()), cue: z.string(), points: z.array(z.string()), followUp: z.string(), topic3: z.string(), questions3: z.array(z.string()) }),
  sat: z.object({
    found: z.boolean(), answersFromKey: z.boolean(),
    questions: z.array(z.object({ passage: z.string(), prompt: z.string(), kind: z.enum(["choice", "text"]), options: z.array(z.string()), answer: z.string(), explanation: z.string(), difficulty: z.number(), domain: z.string() })),
  }),
};

const COMMON = `You extract exam material from the supplied document into structured JSON for a test-prep platform. The document is either an attached PDF or the HTML source of a test page given in the message (ignore its markup and styling; the answer key may be inside its JavaScript data).
Rules:
- Copy the exam's English text faithfully and completely. Do not shorten, summarise or invent passages or questions.
- If the requested part is not in the document, return found=false with empty fields.
- If the document contains an answer key, use it and set answersFromKey=true. Otherwise work out the correct answers yourself carefully and set answersFromKey=false.
- "explanation": 1–2 sentences in Uzbek (Latin script) saying why the answer is correct.
- Do not include question numbers or option letters inside prompt/option texts.`;

const GROUPS = `Question groups: one group per block of consecutive questions that share instructions. "type" must be one of:
tfng, ynng, mcq, matching-headings, matching-information, matching-features, sentence-completion, summary-completion, short-answer, form-completion, note-completion, table-completion.
- tfng: answer is TRUE, FALSE or NOT GIVEN. ynng: YES, NO or NOT GIVEN.
- mcq: put the choices in the question's "options" (without letters); answer is the letter A, B, C...
- matching-*: put the shared list (headings, features, people; for matching-information the paragraph letters as "Paragraph A", ...) in the group's "options" in the original order; each question's answer is the 1-based position in that list written as a number, e.g. "3".
- completion and short-answer: write the gap as ____ in the prompt; answer is the accepted answer, alternatives separated by " / ". For summary/note/table/form completion make one question per gap, with enough surrounding text in the prompt to be understood on its own.
- "instructions": the official instruction text without the "Questions 1–5" prefix.
- Diagram or map labelling questions that depend on a picture: skip them.
- "evidence": an exact, word-for-word quote from the passage/transcript that proves the answer (empty string if none).
- Leave unused "options" arrays empty.`;

export const PROMPTS = {
  reading: (n: number) => ({
    system: `${COMMON}\n${GROUPS}\n"paragraphs": the passage text, one array item per paragraph. labeled=true if paragraphs are marked A, B, C... in the exam (do not include the letters in the text).`,
    user: `Extract IELTS Reading passage number ${n} (counting passages in the order they appear in the PDF) with all of its questions.`,
  }),
  listening: (n: number) => ({
    system: `${COMMON}\n${GROUPS}\n"context": one sentence describing the recording. "script": the transcript if the PDF contains one, each item as "Speaker: text"; otherwise an empty array. Never invent a transcript.`,
    user: `Extract IELTS Listening Part/Section number ${n} with all of its questions.`,
  }),
  writing: () => ({
    system: `${COMMON}\nReturn the IELTS Writing tasks found (Task 1 and/or Task 2). "task" is 1 or 2. "type": for Task 1 one of line-graph, bar-chart, pie-chart, table, process, map, mixed; for Task 2 one of opinion, discussion, advantages-disadvantages, problem-solution, two-part. "topic": a 2–5 word title. "prompt": the full task text. "visual": for Task 1 describe the chart/table/diagram as factual lines with all the numbers a student needs (one fact per item); empty for Task 2.`,
    user: "Extract the IELTS Writing tasks from this PDF. If there are none, return an empty tasks array.",
  }),
  speaking: () => ({
    system: `${COMMON}\nIELTS Speaking: "topic1"/"questions1" — Part 1 topic and questions (at most 5); "cue" — the Part 2 cue card task sentence; "points" — its "You should say" bullet points; "followUp" — a rounding-off question or empty; "topic3"/"questions3" — Part 3 topic and questions (at most 5).`,
    user: "Extract the IELTS Speaking test from this PDF.",
  }),
  sat: (section: "rw" | "math", module: number, from: number, to: number) => ({
    system: `${COMMON}\nDigital SAT questions. "passage": the text/notes the question refers to (empty if none); describe any table or figure in plain text inside it. Write maths in LaTeX between $...$. "kind": "choice" with exactly four "options" ("answer" must be only the single letter A, B, C or D of the correct option, never the option text) or "text" for student-produced responses (empty options; answer is the accepted value, alternatives separated by " | "). "difficulty": 1 easy, 2 medium, 3 hard. "domain": ${section === "rw" ? "information-ideas, craft-structure, expression-ideas or conventions" : "algebra, advanced-math, data-analysis or geometry-trig"}.`,
    user: `Extract questions ${from} to ${to} of ${section === "rw" ? "Reading and Writing" : "Math"} Module ${module}. If the PDF is not split into modules, treat all ${section === "rw" ? "Reading and Writing" : "Math"} questions in order as Module 1. Return found=false and no questions if that range does not exist.`,
  }),
};

// ---------------- AI javobi -> forma ----------------

const clean = (s: string) => s.replace(/\s+/g, " ").trim();
/** Variant boshidagi "A.", "B)", "iv." kabi belgilarni olib tashlaydi */
const bare = (s: string) => clean(s).replace(/^(?:[A-H]|[ivx]{1,5})[.)]\s+/, "");

function group(g: z.infer<typeof Group>): GroupForm {
  const meta = TYPE_META[g.type];
  const shared = g.options.map(bare).filter(Boolean);
  return {
    type: g.type,
    instructions: g.instructions.replace(/^Questions?\s+\d+(\s*[–—-]\s*\d+)?\s*[.:\n]?\s*/i, "").trim() || meta.instr,
    options: meta.mode === "shared" ? shared.join("\n") : "",
    questions: g.questions.map((q) => {
      const a = clean(q.answer);
      const opts = q.options.map(bare).filter(Boolean);
      let answer = a;
      if (meta.mode === "fixed") {
        const u = a.toUpperCase();
        answer = meta.fixed!.find((f) => f === u || (u.length <= 2 && f.split(" ").map((w) => w[0]).join("") === u)) ?? "";
      } else if (meta.mode === "mcq") {
        const byLabel = opts.findIndex((o) => o.toLowerCase() === bare(a).toLowerCase());
        answer = /^[A-H]$/i.test(a) && LETTERS.indexOf(a.toUpperCase()) < opts.length ? a.toUpperCase() : byLabel >= 0 ? LETTERS[byLabel] : "";
      } else if (meta.mode === "shared") {
        const heads = g.type === "matching-headings";
        const lower = a.toLowerCase();
        let i = /^\d+$/.test(a) ? Number(a) - 1 : shared.findIndex((o) => o.toLowerCase() === bare(a).toLowerCase());
        if (i < 0 && heads) i = ROMAN.indexOf(lower);
        if (i < 0 && /^[a-z]$/.test(lower)) i = LETTERS.indexOf(a.toUpperCase());
        answer = i >= 0 && i < shared.length ? (heads ? ROMAN[i] : LETTERS[i]) ?? "" : "";
      }
      return { prompt: q.prompt.trim(), options: meta.mode === "mcq" ? opts.join("\n") : "", answer, explanation: q.explanation.trim(), evidence: q.evidence.trim() };
    }),
  };
}

const T1 = ["line-graph", "bar-chart", "pie-chart", "table", "process", "map", "mixed"];
const T2 = ["opinion", "discussion", "advantages-disadvantages", "problem-solution", "two-part"];
const RW = ["information-ideas", "craft-structure", "expression-ideas", "conventions"];
const MATH = ["algebra", "advanced-math", "data-analysis", "geometry-trig"];

export interface Piece {
  title: string;
  form: unknown;
  /** Javoblar PDF'dagi kalitdan olinganmi (false — AI o'zi yechgan) */
  fromKey: boolean;
}

export const toReading = (r: z.infer<typeof SCHEMAS.reading>): Piece => ({
  title: clean(r.title) || "Reading passage", fromKey: r.answersFromKey,
  form: { difficulty: "o'rta", text: r.paragraphs.map((p) => clean(p)).filter(Boolean).join("\n\n"), labeled: r.labeled, groups: r.groups.filter((g) => g.questions.length).map(group) } satisfies ReadingForm,
});
export const toListening = (r: z.infer<typeof SCHEMAS.listening>): Piece => ({
  title: clean(r.title) || "Listening", fromKey: r.answersFromKey,
  form: { context: clean(r.context), accent: "british", audioUrl: "", script: r.script.map(clean).filter(Boolean).join("\n"), groups: r.groups.filter((g) => g.questions.length).map(group) } satisfies ListeningForm,
});
export const toWriting = (r: z.infer<typeof SCHEMAS.writing>): Piece[] =>
  r.tasks.filter((t) => t.prompt.trim().length >= 20).map((t) => {
    const task = t.task === 1 ? 1 : 2;
    const type = (task === 1 ? (T1.includes(t.type) ? t.type : "mixed") : T2.includes(t.type) ? t.type : "opinion") as WritingForm["type"];
    return { title: clean(t.topic) || `Writing Task ${task}`, fromKey: true, form: { task, type, topic: clean(t.topic), prompt: t.prompt.trim(), visual: task === 1 ? t.visual.map(clean).filter(Boolean).join("\n") : "" } satisfies WritingForm };
  });
export const toSpeaking = (r: z.infer<typeof SCHEMAS.speaking>): Piece => ({
  title: clean(r.topic1) || "Speaking", fromKey: true,
  form: {
    topic1: clean(r.topic1), questions1: r.questions1.map(clean).filter(Boolean).slice(0, 5).join("\n"), cue: r.cue.trim(), points: r.points.map(clean).filter(Boolean).join("\n"),
    followUp: clean(r.followUp), topic3: clean(r.topic3), questions3: r.questions3.map(clean).filter(Boolean).slice(0, 5).join("\n"),
  } satisfies SpeakingForm,
});
/** AI ba'zan harf o'rniga variant matnini ("is") yoki "B)" qaytaradi — harfga keltiramiz */
function satLetter(a: string, opts: string[]): string {
  const byLabel = opts.slice(0, 4).findIndex((o) => o.toLowerCase() === bare(a).toLowerCase() || o.toLowerCase() === a.toLowerCase());
  if (byLabel >= 0) return LETTERS[byLabel];
  const m = a.match(/^\(?([A-D])(?:[.):\s]|$)/i);
  return m ? m[1].toUpperCase() : "A";
}

export function toSatQuestions(r: z.infer<typeof SCHEMAS.sat>, section: "rw" | "math"): SatQForm[] {
  const domains = section === "rw" ? RW : MATH;
  return r.questions.filter((q) => q.prompt.trim()).map((q) => {
    const opts = q.options.map(bare);
    const choice = q.kind === "choice" && opts.length >= 4;
    const a = clean(q.answer);
    return {
      passage: q.passage.trim(), prompt: q.prompt.trim(), kind: choice ? "choice" : "text",
      options: (choice ? opts.slice(0, 4) : ["", "", "", ""]) as SatQForm["options"],
      answer: choice ? satLetter(a, opts) : a,
      explanation: q.explanation.trim(), difficulty: (q.difficulty === 1 || q.difficulty === 3 ? q.difficulty : 2) as 1 | 2 | 3,
      domain: (domains.includes(q.domain) ? q.domain : domains[0]) as SatForm["domain"],
    };
  });
}
