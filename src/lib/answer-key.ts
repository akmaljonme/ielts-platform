// Javoblar kalitini (answer key) matndan o'qish va testdagi savollarga joylash.
// Qabul qilinadigan ko'rinishlar: "1. sawdust", "2) TRUE", "3 - B", "4: colour / color",
// bitta satrda bir nechta ("1. A  2. C  3. B") ham bo'ladi.
import { LETTERS, ROMAN, TYPE_META, mcqOptions, sharedOptions, type GroupForm } from "./custom";

/** Savol raqami -> javob matni */
export function parseAnswerKey(text: string): Map<number, string> {
  const out = new Map<number, string>();
  const re = /(?:^|[\s,;])(\d{1,3})\s*[.)\]:=\-–—,]*\s*(.*?)(?=[\s,;]+\d{1,3}\s*[.)\]:=]\s|\n|$)/g;
  for (const line of text.replace(/\r/g, "").split("\n")) {
    const l = line.trim();
    if (!l) continue;
    for (const m of l.matchAll(re)) {
      const n = Number(m[1]);
      const a = m[2].trim().replace(/[,;]+$/, "").trim();
      if (n > 0 && a && !out.has(n)) out.set(n, a);
    }
  }
  return out;
}

const FIXED: Record<string, string> = { T: "TRUE", F: "FALSE", NG: "NOT GIVEN", Y: "YES", N: "NO", "NOT GIVEN": "NOT GIVEN", NOTGIVEN: "NOT GIVEN" };

/** Javobni savol turiga moslab tozalaydi; mos kelmasa null */
function normalize(g: GroupForm, raw: string, optionValues: string[]): string | null {
  const meta = TYPE_META[g.type];
  if (meta.mode === "text") return raw.split(/\s*(?:\/|\||;|\bor\b|\bOR\b)\s*/).map((x) => x.trim()).filter(Boolean).join(" / ") || null;
  const up = raw.toUpperCase().replace(/\./g, "").trim();
  if (meta.mode === "fixed") {
    const v = FIXED[up] ?? up;
    return meta.fixed!.includes(v) ? v : null;
  }
  // mcq / shared: harf (A, B...) yoki rim raqami (i, ii...)
  const token = up.split(/[\s,)]/)[0];
  const roman = ROMAN.find((r) => r.toUpperCase() === token);
  const v = g.type === "matching-headings" ? (roman ?? (/^\d+$/.test(token) ? ROMAN[Number(token) - 1] : null)) : LETTERS.includes(token) && token.length === 1 ? token : null;
  if (!v) return null;
  return !optionValues.length || optionValues.includes(v) ? v : null;
}

/**
 * Kalitni guruhlarga qo'llaydi. `start` — shu testdagi birinchi savolning kalitdagi raqami
 * (masalan, Listening Part 2 uchun 11).
 */
export function applyAnswerKey(groups: GroupForm[], key: Map<number, string>, start = 1): { groups: GroupForm[]; applied: number; missing: number[]; invalid: number[] } {
  let n = start - 1;
  let applied = 0;
  const missing: number[] = [];
  const invalid: number[] = [];
  const next = groups.map((g) => {
    const meta = TYPE_META[g.type];
    const shared = meta.mode === "shared" ? sharedOptions(g).map((o) => o.value) : [];
    return {
      ...g,
      questions: g.questions.map((q) => {
        n += 1;
        const raw = key.get(n);
        if (raw === undefined) {
          missing.push(n);
          return q;
        }
        const v = normalize(g, raw, meta.mode === "mcq" ? mcqOptions(q).map((o) => o.value) : shared);
        if (v === null) {
          invalid.push(n);
          return q;
        }
        applied += 1;
        return { ...q, answer: v };
      }),
    };
  });
  return { groups: next, applied, missing, invalid };
}
