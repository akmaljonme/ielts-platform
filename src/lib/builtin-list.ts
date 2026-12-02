// Tayyor testlarning yengil ro'yxatlari (faqat nom va havola — savol va javoblarsiz).
// Faqat serverda ishlatiladi: brauzer komponentlari kontent fayllarini import qilmasligi kerak.
import { listeningDrills, listeningMocks, listeningSections, readingDrills, readingMocks, readingPassages, speakingMocks, writingPrompts } from "@/content";
import { satDrills, satMocks, satModules } from "@/content/sat";

export interface TestOption { label: string; href: string; ref: string; group: string }

export function builtInTests(exam: "ielts" | "sat"): TestOption[] {
  if (exam === "sat")
    return [
      ...satMocks.map((m) => ({ group: "To'liq mock", label: m.title, href: `/sat/test/${m.id}`, ref: m.id })),
      ...satModules.map((m) => ({ group: "Modullar", label: m.title, href: `/sat/module/${m.id}`, ref: m.id })),
      ...satDrills.map((d) => ({ group: d.section === "math" ? "Math ko'nikmalari" : "R&W ko'nikmalari", label: d.title, href: `/sat/practice/${d.id}`, ref: d.id })),
    ];
  return [
    ...readingMocks.map((m) => ({ group: "Reading mock", label: m.title, href: `/reading/mock/${m.id}`, ref: m.id })),
    ...listeningMocks.map((m) => ({ group: "Listening mock", label: m.title, href: `/listening/mock/${m.id}`, ref: m.id })),
    ...readingPassages.map((p) => ({ group: "Reading passage", label: p.title, href: `/reading/passages/${p.id}`, ref: p.id })),
    ...listeningSections.map((s) => ({ group: "Listening bo'lim", label: s.title, href: `/listening/sections/${s.id}`, ref: s.id })),
    ...readingDrills.map((d) => ({ group: "Reading savol turi", label: d.title, href: `/reading/types/${d.id}`, ref: d.id })),
    ...listeningDrills.map((d) => ({ group: "Listening savol turi", label: d.title, href: `/listening/types/${d.id}`, ref: d.id })),
    ...writingPrompts.map((w) => ({ group: `Writing Task ${w.task}`, label: w.topic, href: `/writing/${w.id}`, ref: w.id })),
    ...speakingMocks.map((m) => ({ group: "Speaking mock", label: m.title, href: `/speaking/mock/${m.id}`, ref: m.id })),
  ];
}

/** "Mock testlar" sahifasi uchun: bir xil tartib raqamli bo'limlar bitta "Test"ga yig'iladi (faqat id lar) */
export interface BuiltInMock { l?: string; r?: string; s?: string; w1?: string; w2?: string }
export function builtInMocks(): BuiltInMock[] {
  const t1 = writingPrompts.filter((w) => w.task === 1);
  const t2 = writingPrompts.filter((w) => w.task === 2);
  const n = Math.max(readingMocks.length, listeningMocks.length, speakingMocks.length);
  return Array.from({ length: n }, (_, i) => ({ l: listeningMocks[i]?.id, r: readingMocks[i]?.id, s: speakingMocks[i]?.id, w1: t1[i]?.id, w2: t2[i]?.id }));
}
