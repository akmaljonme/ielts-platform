import type { Attempt } from "./storage";
export type Skill = "reading" | "listening";
export type Levels = Record<Skill, number>;
export type Exercise = {
  id: string;
  skill: Skill;
  type: string;
  title: string;
  href: string;
  section?: number;
  level?: number;
  mock?: boolean;
};
export const defaults = {
  words: 50,
  early: 85,
  sessions: 3,
  reading: 70,
  sample: 20,
  listening: 8,
  strong: 3,
  window: 4,
  pass: 18,
  advanced: 30,
  mocks: 2,
  retry: 7,
};
export type Rules = typeof defaults;
export const skills: Skill[] = ["reading", "listening"];
export const dayMs = 86400000;
export function placement(mid: number, second: number, words: number, min = 50) {
  return mid < 3 ? 1 : second >= 3 && words >= min ? 3 : 2;
}
export function fromBand(b: number) {
  return b <= 5 ? 1 : b < 7 ? 2 : 3;
}
export const types = ["tfng", "matching-headings", "summary-completion", "mcq", "matching-information"];
function stats(history: Attempt[], type: string, n: number) {
  const values = history.flatMap((a) => a.responses?.[type] ?? []).slice(0, n);
  return { count: values.length, rate: (100 * values.filter(Boolean).length) / Math.max(values.length, 1) };
}
export function progress(skill: Skill, initial: number, attempts: Attempt[], catalog: Exercise[], r = defaults) {
  let level = initial,
    retry = 0,
    ready = false;
  const wins = new Set<string>(),
    practice: Attempt[] = [];
  let remaining: string[] = [];
  for (const a of [...attempts].reverse()) {
    if (!a.kind.startsWith(skill)) continue;
    if (a.kind.endsWith("mock")) {
      if (a.mode !== "exam" || a.total !== 40 || a.at < retry) continue;
      if (level === 1 && ready) {
        if ((a.score ?? 0) >= r.pass) {
          level = 2;
          ready = false;
          retry = 0;
        } else retry = a.at + r.retry * dayMs;
      } else if (level === 2 && (a.score ?? 0) >= r.advanced) {
        wins.add(a.refId);
        if (wins.size >= r.mocks) level = 3;
      }
      continue;
    }
    if (!Object.keys(a.byType ?? {}).length) continue;
    practice.unshift(a);
    if (level !== 1) continue;
    const early = practice.slice(-r.sessions);
    const avg = early.reduce((s, x) => s + (100 * (x.score ?? 0)) / Math.max(1, x.total ?? 0), 0) / r.sessions;
    if (skill === "reading") {
      remaining = types.flatMap((t) => {
        const x = stats(practice, t, r.sample);
        return x.count >= r.sample && x.rate >= r.reading
          ? []
          : [t + " " + x.count + "/" + r.sample + " · " + Math.round(x.rate) + "%"];
      });
    } else {
      const good = practice
        .filter((x) => catalog.some((c) => c.id === x.refId && c.section === 1) && x.total === 10)
        .slice(0, r.window)
        .filter((x) => (x.score ?? 0) >= r.listening).length;
      remaining = good >= r.strong ? [] : ["1-bo‘lim · " + good + "/" + r.strong];
    }
    ready ||= !remaining.length || (early.length === r.sessions && avg >= r.early);
  }
  if (level === 2) remaining = [r.advanced + "/40 · " + wins.size + "/" + r.mocks + " xil mock"];
  if (level === 3 || ready) remaining = [];
  const weak = [...new Set(practice.flatMap((x) => Object.keys(x.byType ?? {})))]
    .sort((a, b) => stats(practice, a, r.sample).rate - stats(practice, b, r.sample).rate)
    .slice(0, 2);
  return { level, ready, remaining, retry, weak, wins };
}
export function plan(minutes: number, day: number, levels: Levels, catalog: Exercise[], attempts: Attempt[]) {
  const result: Exercise[] = [];
  const first: Skill = day % 2 ? "reading" : "listening";
  const order: Skill[] = minutes === 30 ? [first] : [first, first === "reading" ? "listening" : "reading"];
  if (minutes === 120) order.push(...order);
  for (const skill of order) {
    const history = attempts.filter((x) => x.kind.startsWith(skill) && !x.kind.endsWith("mock"));
    const last = (c: Exercise) => history.find((a) => a.refId === c.id)?.at ?? 0;
    const recent = [...result]
      .reverse()
      .filter((x) => x.skill === skill)
      .map((x) => x.type)
      .concat(history.map((x) => catalog.find((c) => c.id === x.refId)?.type ?? ""));
    const weakest = Array.from(new Set(history.flatMap((a) => Object.keys(a.byType ?? {}))))
      .sort((a, b) => stats(history, a, 20).rate - stats(history, b, 20).rate)
      .slice(0, 2);
    const priority = (c: Exercise) => {
      const section = history
        .filter((a) => catalog.find((v) => v.id === a.refId)?.type === c.type)
        .flatMap((a) => Object.values(a.responses ?? {}).flat())
        .slice(0, 20);
      const x = c.section
        ? { count: section.length, rate: (100 * section.filter(Boolean).length) / Math.max(1, section.length) }
        : stats(history, c.type, 20);
      return (
        (recent[0] === c.type && recent[1] === c.type ? 1000 : 0) +
        (levels[skill] === 3 && weakest.includes(c.type) ? -200 : 0) +
        (x.count < 5 ? -1 : x.rate)
      );
    };
    const pool = catalog.filter(
      (c) =>
        !c.mock &&
        c.skill === skill &&
        (!c.level || c.level === levels[skill]) &&
        (levels[skill] === 3
          ? !c.section || !!c.level
          : levels[skill] === 2
            ? !!c.section
            : skill === "reading"
              ? !c.section
              : c.section === 1),
    );
    const sorted = pool.sort(
      (a, b) =>
        Number(result.includes(a)) - Number(result.includes(b)) || priority(a) - priority(b) || last(a) - last(b),
    );
    if (sorted.length) result.push(sorted[0]);
  }
  return result;
}
