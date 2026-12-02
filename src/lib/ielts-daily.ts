// IELTS kunlik sinovi: har kuni bitta Reading savoli (matni bilan) va bitta Listening savoli (qisqa audio bilan).
// Savollar saytdagi tayyor testlardan olinadi; kun bo'yicha tanlov o'zgarmas (hamma o'quvchida bir xil).
// Faqat serverda ishlatiladi: savol javobsiz beriladi, tekshiruvni "grade" funksiyasi bajaradi.
import { listeningDrills, readingDrills, readingPassages } from "@/content";
import type { Option, Paragraph, Question, QuestionGroup } from "@/content/types";
import { builtAudio, builtRef } from "./secure-content";

export interface DailyQuestion {
  title: string;
  instructions: string;
  prompt: string;
  kind: "choice" | "text";
  options: Option[];
  gk: { ref: string; k: string };
  /** Shu mashqning to'liq sahifasi */
  href: string;
}
export interface IeltsDaily {
  reading: (DailyQuestion & { paragraphs: Paragraph[] }) | null;
  listening: (DailyQuestion & { context: string; audioUrl: string }) | null;
}

interface Unit { id: string; title: string; href: string; groups: QuestionGroup[] }
/** Yakka holda tushunarli savollar: jadval va xaritaga bog'liq guruhlar olinmaydi */
const usable = (u: Unit) => u.groups.filter((g) => !g.table && g.type !== "map-labelling" && g.type !== "table-completion").flatMap((g) => g.questions.map((q) => ({ u, g, q })));
const dayIndex = (day: string) => Math.floor(Date.parse(`${day}T00:00:00Z`) / 86400000);

function strip(u: Unit, g: QuestionGroup, q: Question): DailyQuestion {
  return {
    title: u.title,
    // "Questions 1–5." kabi boshlanish olib tashlanadi — bu yerda bitta savol
    instructions: g.instructions.replace(/^Questions?\s+\d+(\s*[–—-]\s*\d+)?\s*[.:\n]?\s*/i, "").trim(),
    prompt: q.prompt,
    kind: q.kind,
    options: q.options ?? g.sharedOptions ?? [],
    gk: { ref: builtRef(u.id), k: q.id },
    href: u.href,
  };
}

export function ieltsDaily(day: string): IeltsDaily {
  const n = dayIndex(day);
  const rUnits: (Unit & { paragraphs: Paragraph[] })[] = [
    ...readingDrills.filter((d) => d.passage).map((d) => ({ id: d.id, title: d.passage!.title, href: `/reading/types/${d.id}`, groups: d.groups, paragraphs: d.passage!.paragraphs })),
    ...readingPassages.map((p) => ({ id: p.id, title: p.title, href: `/reading/passages/${p.id}`, groups: p.groups, paragraphs: p.paragraphs })),
  ];
  const lUnits = listeningDrills.filter((d) => d.listening).map((d) => ({ id: d.id, title: d.title, href: `/listening/types/${d.id}`, groups: d.groups, context: d.listening!.context, audioUrl: d.listening!.audioUrl ?? builtAudio(d.id) }));

  const rAll = rUnits.flatMap((u) => usable(u).map((x) => ({ ...x, u })));
  const lAll = lUnits.flatMap((u) => usable(u).map((x) => ({ ...x, u })));
  // Tub sonli qadam: ketma-ket kunlarda turli matnlar chiqadi
  const r = rAll.length ? rAll[(n * 7) % rAll.length] : null;
  const l = lAll.length ? lAll[(n * 5 + 2) % lAll.length] : null;
  return {
    reading: r ? { ...strip(r.u, r.g, r.q), paragraphs: r.u.paragraphs } : null,
    listening: l ? { ...strip(l.u, l.g, l.q), context: l.u.context, audioUrl: l.u.audioUrl } : null,
  };
}
