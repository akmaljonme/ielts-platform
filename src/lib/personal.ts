export const areas = ["Reading", "Listening", "Writing", "Speaking"] as const;
export type Area = (typeof areas)[number];
export type Phase = {
  title: string;
  priority: Area[];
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
> & { phases: { priority: Area[] }[] };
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
  const rank = phase.priority;
  const count = (d: number) =>
    Math.floor(d / 7) * p.weekdays.length +
    Array.from({ length: d % 7 }, (_, i) => i).filter((i) =>
      p.weekdays.includes(new Date((p.start + i) * 86400000).getUTCDay()),
    ).length;
  const day = count(n - p.start);
  const pairs = [
    [0, 1],
    [2, 0],
    [1, 3],
    [0, 2],
    [3, 1],
    [0, 1],
    [2, 3],
  ];
  return pairs[day % 7].slice(0, p.minutes === 30 ? 1 : 2).map((i) => ({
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
      Writing: [
        "Asosiy fikr va dalillardan reja tuzing.",
        "Vaqt chegarasida bir paragraf yozing.",
        "Matnni qayta o‘qib, bog‘lovchi va grammatikani tekshiring.",
      ][i],
      Speaking: [
        "Savolga sabab va misol bilan javob bering.",
        "Ikki daqiqalik javobingizni yozib oling.",
        "Yozuvni tinglang va takrorlarni kamaytirib qayta ayting.",
      ][i],
    },
  }));
}
