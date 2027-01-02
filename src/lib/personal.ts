export const areas = ["Reading", "Listening"] as const;
export const allAreas = [...areas, "Writing", "Speaking"] as const;
export type Area = (typeof areas)[number];
export type Phase = {
  title: string;
  priority: (typeof allAreas)[number][];
  tasks: Record<Area, string>;
};
export type Personal = {
  start: number;
  end: number;
  minutes: number;
  target: number;
  bands: number[];
  phases: Phase[];
  source: "ai" | "local";
  weekdays: number[];
};
export type Timing = Pick<
  Personal,
  "start" | "end" | "minutes" | "weekdays"
> & { phases: { priority: (typeof allAreas)[number][] }[] };
export function slots(p: Personal, n: number) {
  return timedAreas(p, n).map(({ area, day, index }) => ({
    area,
    day,
    task: p.phases[index].tasks[area],
    phase: p.phases[index].title,
  }));
}
export function timedAreas(p: Timing, n: number) {
  if (
    n < p.start ||
    n >= p.end ||
    !p.weekdays.includes(new Date(n * 86400000).getUTCDay())
  )
    return [];
  const length = p.end - p.start;
  const index = Math.min(2, Math.floor((3 * (n - p.start)) / length));
  const phase = p.phases[index];
  const rank = areas
    .slice()
    .sort((a, b) => phase.priority.indexOf(a) - phase.priority.indexOf(b));
  const count = (d: number) =>
    Math.floor(d / 7) * p.weekdays.length +
    Array.from({ length: d % 7 }, (_, i) => i).filter((i) =>
      p.weekdays.includes(new Date((p.start + i) * 86400000).getUTCDay()),
    ).length;
  const day = count(n - p.start);
  const order = day % 2 ? [1, 0] : [0, 1];
  return order.slice(0, p.minutes === 30 ? 1 : 2).map((i) => ({
    area: rank[i],
    index,
    day,
  }));
}
export function basicPhases(bands: number[], target: number): Phase[] {
  const priority = [...areas].sort(
    (a, b) =>
      Math.max(0, target - bands[areas.indexOf(b)]) -
      Math.max(0, target - bands[areas.indexOf(a)]),
  );
  return [
    "Asoslarni mustahkamlash",
    "Vaqt bilan mashq",
    "Imtihon oldidan takrorlash",
  ].map((title, i) => ({
    title,
    priority,
    tasks: {
      Reading: [
        "Kalit so‘zlar va ularning matndagi sinonimlarini toping.",
        "Vaqtni o‘lchab, har javob uchun dalil toping.",
        "Oldingi xatolarni qayta ishlang va dalilni tekshiring.",
      ][i],
      Listening: [
        "Tinglashdan oldin javob turini taxmin qiling.",
        "Bir marta tinglab, chalg‘ituvchi iboralarni yozing.",
        "Raqam, imlo va ko‘plikdagi xatolarni tekshiring.",
      ][i],
    },
  }));
}
