// ============================================================
// Kontent sxemasi — test dvigateli va kontent fayllari orasidagi shartnoma.
// Yangi test/passage qo'shish uchun shu tiplarga mos obyekt yozish kifoya.
// Keyinchalik bular ma'lumotlar bazasiga (Postgres) ko'chiriladi.
// ============================================================

export type Skill = "reading" | "listening";

/** IELTS savol turlari (reading + listening). */
export type QuestionType =
  // Reading
  | "tfng" // True / False / Not Given
  | "ynng" // Yes / No / Not Given
  | "mcq" // Multiple choice
  | "matching-headings"
  | "matching-information" // qaysi paragrafda...
  | "matching-features"
  | "sentence-completion"
  | "summary-completion"
  | "short-answer"
  // Listening
  | "form-completion"
  | "note-completion"
  | "table-completion"
  | "map-labelling";

/**
 * Bitta savol.
 * - kind "choice": variantlardan biri tanlanadi (TFNG, MCQ, matching...).
 *   Variantlar savolning o'zida yoki guruhning `sharedOptions` da bo'ladi.
 * - kind "text": bo'sh joyni to'ldirish. `answer` qabul qilinadigan barcha variantlar.
 */
export interface Question {
  id: string;
  /** Testdagi tartib raqami (1..40). Mock testda butun test bo'ylab davom etadi. */
  number: number;
  kind: "choice" | "text";
  /** Savol matni. Gap to'ldirishda bo'sh joy "____" bilan belgilanadi. */
  prompt: string;
  options?: Option[];
  /** Qabul qilinadigan to'g'ri javob(lar). choice uchun — option.value. */
  answer: string[];
  /**
   * Javob asosi: passage/skriptdagi aynan iqtibos (so'zma-so'z nusxa!).
   * Natijada matnda sariq bilan belgilanadi.
   */
  evidence: string;
  /**
   * Yopiq savol: to'g'ri javob brauzerga berilmagan (answer bo'sh), uni server shu kalit bo'yicha tekshiradi.
   * ref — answer_keys jadvalidagi test, k — test ichidagi savol kaliti.
   */
  gk?: { ref: string; k: string; type?:string };
  /** Oldindan yozilgan qisqa izoh (o'zbekcha). AI ishlamasa ham ko'rsatiladi. */
  explanation: string;
}

export interface Option {
  value: string; // "A", "TRUE", "iv" ...
  label: string; // ko'rinadigan matn
}

export interface QuestionGroup {
  id: string;
  type: QuestionType;
  /** Rasmiy uslubdagi ko'rsatma, masalan: "Questions 1–5. Do the following statements agree..." */
  instructions: string;
  /** Matching headings kabi guruh uchun umumiy variantlar ro'yxati. */
  sharedOptions?: Option[];
  /** Summary/notes/table completion uchun sarlavha (ixtiyoriy). */
  title?: string;
  /**
   * Jadvalli to'ldirish: sarlavha qatori va qatorlar. Kataklardagi har bir "____" — navbatdagi savol
   * (chapdan o'ngga, yuqoridan pastga). Katak ichida "•" bilan ro'yxat yoziladi.
   */
  table?: { head: string[]; rows: string[][] };
  questions: Question[];
}

export interface Paragraph {
  /** Matching uchun paragraf harfi: "A", "B"... (ixtiyoriy) */
  label?: string;
  text: string;
}

// ---------------- READING ----------------

export interface ReadingPassage {
  id: string;
  part: 1 | 2 | 3;
  title: string;
  topic: string;
  difficulty: "oson" | "o'rta" | "qiyin";
  paragraphs: Paragraph[];
  groups: QuestionGroup[];
  /** Muallif video tushuntirishi (YouTube embed yoki mp4 URL). Hammasida bo'lmaydi. */
  videoUrl?: string;
}

export interface ReadingMock {
  id: string;
  title: string;
  /** Aynan 3 ta passage id: [part1, part2, part3] */
  passageIds: [string, string, string];
}

// ---------------- LISTENING ----------------

export interface ScriptLine {
  speaker: string; // "Woman", "Receptionist", "Lecturer"...
  text: string;
}

export interface ListeningSection {
  id: string;
  part: 1 | 2 | 3 | 4;
  title: string;
  /** Qisqa kontekst: "You will hear a woman booking a hotel room." */
  context: string;
  /** Spikerlar ovozi uchun: speaker -> "male" | "female" (TTS fallback uchun). */
  voices: Record<string, "male" | "female">;
  accent: "british" | "american" | "australian";
  script: ScriptLine[];
  /** Haqiqiy audio fayl. Bo'lmasa brauzer TTS skriptni o'qiydi. */
  audioUrl?: string;
  groups: QuestionGroup[];
}

export interface ListeningMock {
  id: string;
  title: string;
  sectionIds: [string, string, string, string];
}

// ---------------- QUESTION-TYPE DRILLS ----------------

/** Bitta savol turini alohida mashq qilish (thematic kitoblar kabi). */
export interface TypeDrill {
  id: string;
  skill: Skill;
  type: QuestionType;
  title: string;
  /** Strategiya: shu savol turini qanday yechish (o'zbekcha, 3-6 band). */
  strategy: string[];
  /** Reading uchun */
  passage?: { title: string; paragraphs: Paragraph[] };
  /** Listening uchun */
  listening?: Omit<ListeningSection, "id" | "part" | "groups" | "title">;
  groups: QuestionGroup[];
}

// ---------------- WRITING ----------------

export type WritingTask1Type =
  | "line-graph"
  | "bar-chart"
  | "pie-chart"
  | "table"
  | "process"
  | "map"
  | "mixed";
export type WritingTask2Type =
  | "opinion"
  | "discussion"
  | "advantages-disadvantages"
  | "problem-solution"
  | "two-part";

export interface ChartData {
  kind: "line" | "bar" | "pie" | "table";
  title: string;
  unit?: string;
  /** X o'qi yorliqlari (yillar, mamlakatlar...) yoki pie bo'laklari */
  labels: string[];
  series: { name: string; values: number[] }[];
}

export interface WritingPrompt {
  id: string;
  task: 1 | 2;
  type: WritingTask1Type | WritingTask2Type;
  topic: string;
  prompt: string;
  /** Task 1 vizuali. process/map uchun — matnli tavsif (`visualDescription`). */
  chart?: ChartData;
  visualDescription?: string[];
  /** Admin yuklagan rasm (grafik, jadval, xarita) */
  imageUrl?: string;
  /** Ustoz qo'shgan namuna javob */
  modelAnswer?: string;
  minWords: number; // 150 yoki 250
  minutes: number; // 20 yoki 40
}

// ---------------- SPEAKING ----------------

export interface ShadowingClip {
  id: string;
  accent: "american" | "british";
  title: string;
  /** Kim gapiradi (keyinchalik aktyor nomi). */
  speaker: string;
  level: "boshlang'ich" | "o'rta" | "yuqori";
  /** YouTube embed URL yoki mp4. Bo'lmasa TTS shu aksentda o'qiydi. */
  videoUrl?: string;
  script: string[];
  /** Talaffuzga e'tibor beriladigan joylar (o'zbekcha izoh). */
  focus: string[];
}

export interface SpeakingMock {
  id: string;
  title: string;
  part1: { topic: string; questions: string[] }[];
  part2: { cue: string; points: string[]; followUp?: string };
  part3: { topic: string; questions: string[] };
}

// ---------------- VOCAB ----------------

export interface VocabWord {
  word: string;
  pos: string; // noun, verb, adj...
  definition: string; // inglizcha ta'rif
  uz: string; // o'zbekcha tarjima
  example: string;
}

export interface VocabTopic {
  id: string;
  title: string; // "Education"
  titleUz: string; // "Ta'lim"
  icon: string; // emoji
  words: VocabWord[];
  article: { title: string; paragraphs: string[] };
  speakingQuestions: string[];
  essayPrompt: string;
}
