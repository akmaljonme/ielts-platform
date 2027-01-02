import type { Exercise } from "./learning";
import type { Attempt } from "./storage";
import type { Area } from "./personal";
type Input = {
  area: Area;
  band: number;
  target: number;
  day: number;
  minutes: number;
  remaining: number;
};
export function lessonChoices(
  { area, band, target, day, minutes, remaining }: Input,
  catalog: Exercise[],
  attempts: Attempt[],
) {
  const reading = area === "Reading";
  const skill = reading ? "reading" : "listening";
  const recent = attempts
    .filter((a) => a.kind.startsWith(skill))
    .sort((a, b) => b.at - a.at)
    .slice(0, 12);
  const results = new Map<string, number[]>();
  for (const attempt of recent) {
    for (const a of attempt.answers ?? []) {
      if (!a.given?.trim() || a.correct === null) continue;
      const counts = results.get(a.type) ?? [0, 0];
      counts[0] += Number(a.correct);
      counts[1]++;
      results.set(a.type, counts);
    }
  }
  const scores = [...results.values()];
  const total = scores.reduce((v, x) => v + x[1], 0);
  const rate = total ? scores.reduce((v, x) => v + x[0], 0) / total : 0;
  const base = band <= 5 ? 1 : band < 7 ? 2 : 3;
  const level =
    total < 20
      ? base
      : rate < 0.55
        ? Math.max(1, base - 1)
        : rate >= 0.8 && band < target
          ? Math.min(3, base + 1)
          : base;
  const sequence = reading
    ? [
        "tfng",
        "sentence-completion",
        "mcq",
        "matching-headings",
        "summary-completion",
      ]
    : ["form-completion", "note-completion", "table-completion", "mcq"];
  const weak = [...results]
    .filter(([, v]) => v[1] >= 3 && v[0] / v[1] < 0.7)
    .sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1])[0]?.[0];
  const focus = weak ?? sequence[day % sequence.length];
  const mock =
    level === 3 &&
    minutes >= (reading ? 60 : 40) &&
    (!reading || minutes !== 60 || base === 3) &&
    (day % 6 === 5 || (remaining <= 7 && day % 3 === 2));
  const pool = catalog
    .filter((x) => {
      if (x.skill !== skill || x.count === 0 || (x.level && x.level !== level))
        return false;
      if (x.mock) return mock;
      if (!x.count || x.count > Math.min(20, minutes)) return false;
      if (level === 1) return x.count <= 10 && (!x.section || x.section === 1);
      if (level === 2) return !x.section || x.section <= (reading ? 2 : 3);
      return true;
    })
    .sort((a, b) => a.id.localeCompare(b.id));
  const rank = (x: Exercise, i: number) => {
    const seen = recent.findIndex((a) => a.refId === x.id);
    const rotated = (i + pool.length - (day % pool.length)) % pool.length;
    return (
      (x.mock ? 200 : 0) +
      (x.level === level ? 18 : 0) +
      (x.type === focus ? (weak ? 50 : 22) : 0) +
      (level === 1 ? (!x.section ? 10 : 0) : x.section ? 12 * x.section : 0) -
      (seen < 0 ? 0 : 65 - seen * 4) -
      rotated / pool.length
    );
  };
  const sorted = pool
    .map((x, i) => ({ x, score: rank(x, i) }))
    .sort((a, b) => b.score - a.score)
    .map(({ x }) => x);
  const first = sorted[0];
  const second =
    sorted.find((x) => !x.mock && x.type !== first.type) ??
    sorted.find((x) => !x.mock && x.id !== first.id);
  return { level, weak, exercises: [first, second], total, rate };
}
