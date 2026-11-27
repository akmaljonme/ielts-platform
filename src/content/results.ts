// ============================================================
// "Natijalarimiz" bo'limi — o'quvchilar natijalari.
//
// HOZIR BU YERDA NAMUNA MA'LUMOT TURIBDI.
// Haqiqiy natijalarni kiritgach, RESULTS_ARE_SAMPLE ni false qiling —
// shunda saytdagi "Namuna" yozuvi yo'qoladi.
// ============================================================

export interface StudentResult {
  name: string;
  exam: "IELTS" | "SAT";
  /** Umumiy ball: IELTS "8.0", SAT "1520" */
  score: string;
  /** Bo'limlar: "L 8.5 · R 8.0 · W 7.0 · S 7.5" yoki "R&W 740 · Math 780" */
  detail?: string;
  /** Qancha vaqtda yoki qaysi balldan ko'tarilgani: "3 oyda 6.0 → 7.5" */
  progress?: string;
  /** O'quvchining qisqa fikri */
  quote?: string;
  /** O'quvchi rasmi (ixtiyoriy): public/results/ papkasiga qo'ying va "/results/ism.jpg" deb yozing */
  photo?: string;
  /**
   * Sertifikat rasmi (IELTS TRF yoki SAT natija skrinshoti): faylni public/results/ papkasiga qo'ying
   * va "/results/ism-sertifikat.jpg" deb yozing. Kartada kichik ko'rinadi, bosilganda kattalashadi.
   * Muhim: rasmdagi shaxsiy ma'lumotlarni (pasport raqami, tug'ilgan sana, kandidat raqami) yoping.
   */
  certificate?: string;
}

export const RESULTS_ARE_SAMPLE = true;

export const results: StudentResult[] = [
  { name: "Ism Familiya", exam: "IELTS", score: "8.0", detail: "L 8.5 · R 8.5 · W 7.0 · S 7.5", progress: "3 oyda 6.5 → 8.0", certificate: "/results/namuna-ielts.svg", quote: "O'quvchining platforma haqidagi qisqa fikri shu yerda turadi." },
  { name: "Ism Familiya", exam: "SAT", score: "1520", detail: "R&W 740 · Math 780", progress: "1340 → 1520", certificate: "/results/namuna-sat.svg" },
  { name: "Ism Familiya", exam: "IELTS", score: "7.5", detail: "L 8.0 · R 7.5 · W 6.5 · S 7.0", progress: "2 oyda 6.0 → 7.5", certificate: "/results/namuna-ielts.svg" },
  { name: "Ism Familiya", exam: "SAT", score: "1480", detail: "R&W 700 · Math 780", quote: "Ikkinchi o'quvchining fikri uchun joy." },
  { name: "Ism Familiya", exam: "IELTS", score: "7.0", detail: "L 7.5 · R 7.0 · W 6.5 · S 6.5" },
  { name: "Ism Familiya", exam: "SAT", score: "1450", detail: "R&W 690 · Math 760", progress: "1250 → 1450", certificate: "/results/namuna-sat.svg" },
];

/**
 * Umumiy ko'rsatkichlar (ixtiyoriy). Faqat HAQIQIY raqamlarni yozing, masalan:
 * { value: "120+", label: "o'quvchi 7.0+ oldi" }
 */
export const resultStats: { value: string; label: string }[] = [];
