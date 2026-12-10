// Bosh sahifadagi "Sinab ko'ring" blokining savollari (platformadagi haqiqiy savollar).
// Faqat serverda ishlatiladi: to'g'ri javob va izoh sahifa kodiga kiritilmaydi, ularni /api/try beradi.
import { readingDrills } from "@/content";

export function tryIelts() {
  const drill = readingDrills.find((d) => d.type === "tfng");
  const group = drill?.groups[0];
  const q = group?.questions[0];
  return drill && group && q ? { drill, q, options: q.options ?? group.sharedOptions ?? [] } : null;
}
