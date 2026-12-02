// ============================================================
// Digital SAT kontent sxemasi.
// Har bir savol mustaqil: (ixtiyoriy) qisqa matn + savol + 4 variant yoki ochiq javob.
// Matematik ifodalar LaTeX'da, $...$ ichida yoziladi (KaTeX bilan chiziladi).
// ============================================================

export type SatSection = "rw" | "math";

export type SatDomain =
  // Reading & Writing
  | "information-ideas"
  | "craft-structure"
  | "expression-ideas"
  | "conventions"
  // Math
  | "algebra"
  | "advanced-math"
  | "data-analysis"
  | "geometry-trig";

export interface SatOption {
  value: "A" | "B" | "C" | "D";
  /** Variant matni. Math'da $...$ ishlatiladi. */
  label: string;
}

export interface SatQuestion {
  id: string;
  /** Yopiq savol: to'g'ri javob brauzerga berilmagan, uni server shu kalit bo'yicha tekshiradi (lib/grade.ts) */
  gk?: { ref: string; k: string };
  section: SatSection;
  domain: SatDomain;
  /** Ko'nikma slug'i, masalan "words-in-context", "linear-equations". */
  skill: string;
  /** 1 = oson, 2 = o'rta, 3 = qiyin */
  difficulty: 1 | 2 | 3;
  /**
   * RW: qisqa matn (25–150 so'z). Abzaslar "\n\n" bilan ajratiladi.
   * Bo'sh joy "______" (6 ta pastki chiziq). Tagiga chizilgan qism [[shunday]] belgilanadi.
   * Talaba qaydlari (rhetorical synthesis) — har satr "• " bilan boshlanadi.
   */
  passage?: string;
  /** Juft matnli savollar uchun "Text 2". Bo'lsa, passage "Text 1" hisoblanadi. */
  passage2?: string;
  /** Ixtiyoriy jadval (ma'lumotli savollar uchun). */
  table?: { title?: string; headers: string[]; rows: string[][] };
  /** Savol matni. */
  prompt: string;
  /** "choice" — 4 variant; "text" — talaba o'zi javob yozadi (faqat Math). */
  kind: "choice" | "text";
  options?: SatOption[];
  /** choice: ["B"]. text: qabul qilinadigan barcha yozuvlar, masalan ["3/4", "0.75", ".75"]. */
  answer: string[];
  /** Nega to'g'ri va boshqalari nega noto'g'ri — o'zbekcha (lotin), 2–5 gap. Math'da yechim qadamlari. */
  explanation: string;
  /** RW: javobni tasdiqlovchi matndan AYNAN iqtibos (passage ichida so'zma-so'z bo'lishi shart). */
  evidence?: string;
}

/** Bitta ko'nikma bo'yicha mashq. */
export interface SatDrill {
  id: string;
  section: SatSection;
  domain: SatDomain;
  skill: string;
  /** Inglizcha rasmiy nom: "Words in Context" */
  title: string;
  /** O'zbekcha qisqa tavsif: "Kontekstdagi so'z ma'nosi" */
  titleUz: string;
  /** Shu turdagi savolni yechish strategiyasi (o'zbekcha, 4–6 band). */
  strategy: string[];
  questions: SatQuestion[];
}

/** Bitta modul (RW: 27 savol / 32 daqiqa, Math: 22 savol / 35 daqiqa). */
export interface SatModule {
  id: string;
  section: SatSection;
  index: 1 | 2;
  title: string;
  minutes: number;
  questions: SatQuestion[];
}

export interface SatMock {
  id: string;
  title: string;
  /** [RW modul 1, RW modul 2, Math modul 1, Math modul 2] */
  moduleIds: [string, string, string, string];
}
