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
  count?: number;
  parts?: string[];
  seconds?: number;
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
export function placement(
  mid: number,
  second: number,
  words: number,
  min = 50,
) {
  return mid < 2 ? 1 : second >= 2 && words >= min ? 3 : 2;
}
export function fromBand(b: number) {
  return b <= 5 ? 1 : b < 7 ? 2 : 3;
}
export const types = [
  "tfng",
  "sentence-completion",
  "matching-headings",
  "mcq",
  "matching-information",
];
function stats(history: Attempt[], type: string, n: number) {
  const values = history.flatMap((a) => a.responses?.[type] ?? []).slice(0, n);
  return {
    count: values.length,
    rate: (100 * values.filter(Boolean).length) / Math.max(values.length, 1),
  };
}
export function progress(
  skill: Skill,
  initial: number,
  attempts: Attempt[],
  catalog: Exercise[],
  r = defaults,
  calibrationEnd = Infinity,
) {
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
    const early = practice.slice(-r.sessions);
    const avg =
      early.reduce(
        (s, x) => s + (100 * (x.score ?? 0)) / Math.max(1, x.total ?? 0),
        0,
      ) / r.sessions;
    if (
      a.at <= calibrationEnd &&
      practice.length === r.sessions &&
      !wins.size &&
      !retry
    ) {
      if (avg >= r.early) level = Math.min(3, level + 1);
      else if (avg < 40) level = Math.max(1, level - 1);
    }
    if (level !== 1) continue;
    if (skill === "reading") {
      remaining = types.flatMap((t) => {
        const x = stats(practice, t, r.sample);
        return x.count >= r.sample && x.rate >= r.reading
          ? []
          : [
              label(t) +
                (x.count < r.sample
                  ? " · yana " + (r.sample - x.count) + " ta savol"
                  : " · " +
                    Math.round(x.rate) +
                    "%, maqsad " +
                    r.reading +
                    "%"),
            ];
      });
    } else {
      const good = practice
        .filter(
          (x) =>
            catalog.some((c) => c.id === x.refId && c.section === 1) &&
            x.total === 10,
        )
        .slice(0, r.window)
        .filter((x) => (x.score ?? 0) >= r.listening).length;
      remaining =
        good >= r.strong ? [] : ["1-bo‘lim · " + good + "/" + r.strong];
    }
    ready = !remaining.length;
  }
  if (level === 2)
    remaining = [
      r.advanced + "/40 · " + wins.size + "/" + r.mocks + " xil mock",
    ];
  if (level === 3 || ready) remaining = [];
  const weak = [
    ...new Set(practice.flatMap((x) => Object.keys(x.byType ?? {}))),
  ]
    .sort(
      (a, b) =>
        stats(practice, a, r.sample).rate - stats(practice, b, r.sample).rate,
    )
    .slice(0, 2);
  return { level, ready, remaining, retry, weak, wins };
}
export const readingNames = [
  "To‘g‘ri / Noto‘g‘ri / Aytilmagan",
  "Gapni to‘ldirish",
  "Abzasga sarlavha",
  "Variantli test",
  "Ma’lumotni topish",
];
export const listeningNames = [
  "Ism va raqam",
  "Sana, narx, manzil",
  "Fikrni o‘zgartirish",
  "Jadval va eslatma",
  "Tez nutq va aksent",
];
export const QUESTION_TYPE_LABELS: Record<string, string> = {
  tfng: "True / False / Not Given — To‘g‘ri / Noto‘g‘ri / Matnda aytilmagan",
  ynng: "Yes / No / Not Given — Ha / Yo‘q / Muallif fikri bildirilmagan",
  mcq: "Multiple Choice — Variantlardan javob tanlash",
  "matching-headings": "Abzaslarga mos sarlavha tanlash",
  "matching-information": "Ma’lumot qaysi abzasda berilganini topish",
  "matching-features": "Belgilarni moslashtirish",
  "sentence-completion": "Gapni to‘ldirish",
  "summary-completion": "Qisqa mazmunni to‘ldirish",
  "short-answer": "Qisqa javob yozish",
  "form-completion": "Anketani to‘ldirish",
  "note-completion": "Qaydlarni to‘ldirish",
  "table-completion": "Jadvalni to‘ldirish",
  "map-labelling": "Xaritada joylarni belgilash",
};
export function label(t: string) {
  const key = t.trim().toLowerCase().replaceAll("/", "");
  if (Object.hasOwn(QUESTION_TYPE_LABELS, key))
    return QUESTION_TYPE_LABELS[key];
  return t.replace(
    /\b(?:tfng|ynng|mcq|t\/f\/ng|y\/n\/ng)\b/gi,
    (code) => QUESTION_TYPE_LABELS[code.toLowerCase().replaceAll("/", "")],
  );
}
export function topic(skill: Skill, level: number, week: number) {
  if (level === 1)
    return (skill === "reading" ? readingNames : listeningNames)[week % 5];
  if (level === 2)
    return (
      skill === "reading"
        ? ["1-matn", "2-matn", "3-matn", "Eng zaif tur"]
        : ["1 va 2-bo‘lim", "3-bo‘lim", "4-bo‘lim", "Eng zaif bo‘lim"]
    )[week % 4];
  return "Mock va zaif mavzular tahlili";
}
export function groupInfo(value: unknown) {
  const groups = Array.isArray(value) ? value : [];
  return {
    count: groups.reduce(
      (n, g) => n + (Array.isArray(g?.questions) ? g.questions.length : 0),
      0,
    ),
    type:
      groups.length && groups.every((g) => g?.type === groups[0]?.type)
        ? String(groups[0]?.type)
        : "Aralash",
  };
}
export function plan(
  minutes: number,
  day: number,
  levels: Levels,
  catalog: Exercise[],
  attempts: Attempt[],
  week = 0,
  final = false,
) {
  const result: Exercise[] = [];
  const advanced = levels.reading === 3 && levels.listening === 3;
  if (advanced && minutes > 30) {
    const skill = final
      ? [null, "reading", null, "listening", null, "reading", null][day]
      : day === 1
        ? "reading"
        : day === 4
          ? "listening"
          : null;
    if (skill) {
      const mock = catalog.find(
        (c) =>
          c.mock &&
          c.skill === skill &&
          !attempts.some((a) => a.refId === c.id),
      );
      return mock ? [mock] : [];
    }
  }
  const first: Skill = day % 2 ? "reading" : "listening";
  const order: Skill[] =
    advanced && minutes > 30
      ? [day <= 3 ? "reading" : "listening"]
      : minutes === 30
        ? [first]
        : [first, first === "reading" ? "listening" : "reading"];
  for (const skill of order) {
    const reading = skill === "reading",
      level = levels[skill],
      history = attempts.filter((a) => a.kind.startsWith(skill));
    const needsMock =
      level === 3 &&
      !(advanced && minutes > 30) &&
      ((reading && minutes > 30 && (day === 1 || (final && day === 3))) ||
        (!reading && (day === 4 || (final && day === 6))));
    if (
      needsMock &&
      minutes > 30 &&
      result.length === 0 &&
      day === (reading ? 1 : 4)
    ) {
      const m = catalog.find(
        (c) =>
          c.mock && c.skill === skill && !history.some((a) => a.refId === c.id),
      );
      if (m) return [m];
      return [];
    }
    const weak = [
      ...new Set(history.flatMap((a) => Object.keys(a.byType ?? {}))),
    ].sort((a, b) => stats(history, a, 20).rate - stats(history, b, 20).rate);
    let focus = week % 5;
    if (minutes > 30 && reading && level === 1)
      while (focus < 4) {
        const s = stats(history, types[focus], 20);
        if (s.count < 20 || s.rate < 70) break;
        focus++;
      }
    if (level === 3 && minutes === 30 && reading) {
      const part = (day - 1) / 2;
      const mock = catalog.find(
        (c) =>
          c.skill === skill &&
          c.mock &&
          c.parts?.length === 3 &&
          !history.some((a) => a.refId === c.id) &&
          c.parts.every((id, i) =>
            i < part
              ? history.some((a) => a.refId === id)
              : !history.some((a) => a.refId === id),
          ),
      );
      const passage = catalog.find((c) => c.id === mock?.parts?.[part]);
      if (passage) result.push({ ...passage, seconds: 1200 });
      continue;
    }
    const pool = catalog.filter((c) => {
      if (
        c.skill !== skill ||
        !!c.mock !== needsMock ||
        history.some((a) => a.refId === c.id) ||
        (c.level && c.level !== level)
      )
        return false;
      if (needsMock) return true;
      if (level === 1)
        return reading
          ? c.type === types[focus] &&
              c.count === 7 &&
              (!c.section || c.level === 1)
          : c.section === 1 && c.count === 10;
      if (level === 2 && week % 4 < 3)
        return reading
          ? c.section === (week % 4) + 1
          : week % 4 === 0
            ? c.section === 1 || c.section === 2
            : c.section === (week % 4) + 2;

      return reading ? !c.section : !!c.section;
    });
    if (level > 1)
      pool.sort(
        (a, b) =>
          Number(b.type === weak[day === 3 ? 1 : 0]) -
          Number(a.type === weak[day === 3 ? 1 : 0]),
      );
    if (!reading && level > 1) {
      const rate = (c: Exercise) => {
        const rows = history.filter(
          (a) => catalog.find((x) => x.id === a.refId)?.section === c.section,
        );
        return rows.length
          ? rows.reduce(
              (n, a) => n + (a.score ?? 0) / Math.max(1, a.total ?? 0),
              0,
            ) / rows.length
          : 0;
      };
      pool.sort((a, b) => rate(a) - rate(b));
      if (day === 6 && level === 3) {
        const second = pool.find((c) => c.section !== pool[0]?.section);
        if (second) pool.unshift(...pool.splice(pool.indexOf(second), 1));
      }
    }
    for (const c of pool.slice(
      0,
      minutes === 120 && !needsMock && !advanced ? 2 : 1,
    )) {
      const timed =
        reading &&
        (level === 2 ||
          (level === 3 && day === 3) ||
          (level === 1 && (minutes === 30 ? day === 5 : day % 3 === 0)));
      result.push(
        timed
          ? { ...c, seconds: level === 1 ? (minutes === 30 ? 720 : 840) : 1200 }
          : c,
      );
    }
  }
  return result;
}

/** Only a clearly numbered first group can be graded with its original g0 keys. */
export function hasFirstSection(groups: unknown, audio: unknown) {
  return (
    typeof audio === "string" &&
    !!audio.trim() &&
    Array.isArray(groups) &&
    groups.length === 4 &&
    groups.every(
      (g) => Array.isArray(g?.questions) && g.questions.length === 10,
    ) &&
    /^\s*(?:part|section)\s*1\b/i.test(groups[0]?.instructions ?? "")
  );
}
export function firstSection(id: string, title: string): Exercise {
  return {
    id: "custom:" + id + ":part1",
    title: title + " · 1-bo‘lim",
    skill: "listening",
    href: "/custom?id=" + encodeURIComponent(id) + "&part=section1",
    type: "1-bo‘lim",
    section: 1,
    count: 10,
  };
}
export function completeQueue(
  saved: Exercise[] | undefined,
  today: Exercise[],
  minutes: number,
  day: number,
) {
  if (!saved) return today;
  if (
    day === 7 ||
    minutes === 30 ||
    saved.some((q) => q.mock) ||
    today.some((q) => q.mock)
  )
    return saved;
  const limit = minutes === 120 ? 2 : 1;
  const result = [...saved];
  for (const q of today) {
    if (
      !result.some((r) => r.id === q.id) &&
      result.filter((r) => r.skill === q.skill).length < limit
    )
      result.push(q);
  }
  return result;
}
