export const DAY = 86400000;
export const localDay = (ms: number) => Math.floor((ms + 5 * 3600000) / DAY);
export const dateKey = (day: number) =>
  new Date(day * DAY).toISOString().slice(0, 10);
export function focusFor(cycle: number, minutes: number) {
  const day = ((cycle % 7) + 7) % 7;
  if (day === 6) return "Haftalik tekshiruv";
  const first = day % 2 ? "Listening" : "Reading";
  return minutes === 30
    ? first
    : first + (day % 2 ? " + Reading" : " + Listening");
}
export function calendar(
  query: URLSearchParams,
  live?: {
    id: string;
    version: number;
    changeDay: number;
    duration: number;
    empty: boolean;
    topics?: (date: number) => string;
  },
) {
  const start = query.get("start") || "",
    until = query.get("until") || "",
    time = query.get("time") || "";
  const mins = Number(query.get("minutes")),
    cycle = Number(query.get("cycle"));
  const valid = (s: string) =>
    /^20\d\d-\d\d-\d\d$/.test(s) &&
    Number.isFinite(Date.parse(s)) &&
    dateKey(Date.parse(s) / DAY) === s;
  if (
    !valid(start) ||
    !valid(until) ||
    !/^([01]\d|2[0-3]):[0-5]\d$/.test(time) ||
    ![30, 60, 120].includes(mins) ||
    !Number.isInteger(cycle) ||
    cycle < 0 ||
    cycle > 6
  )
    return null;
  const length = (Date.parse(until) - Date.parse(start)) / DAY;
  if (length < 0 || length > 366) return null;
  const stamp = (ms: number) =>
    new Date(ms).toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
  const from = Date.parse(start + "T" + time + ":00+05:00");
  const out = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//IDROK//IELTS//UZ",
    "X-WR-CALNAME:IDROK IELTS",
  ];
  for (let n = 0; !live?.empty && n <= length; n++) {
    const ms = from + n * DAY;
    const date = Date.parse(start) / DAY + n;
    const duration = live && date >= live.changeDay ? live.duration : mins;
    const topic = live?.topics?.(date) ?? focusFor(cycle + n, duration);
    if (!topic) continue;
    out.push(
      "BEGIN:VEVENT",
      "UID:" +
        (live ? live.id + "-" + dateKey(date) : stamp(ms)) +
        "@idrok-ielts",
      ...(live ? ["SEQUENCE:" + live.version] : []),
      "DTSTAMP:" + stamp(live ? live.version * 1000 : Date.parse(start)),
      "DTSTART:" + stamp(ms),
      "DTEND:" + stamp(ms + duration * 60000),
      "SUMMARY:IELTS - " + topic,
      "DESCRIPTION:Bugungi mashqlar va xatolar tahlili",
      "URL:https://ielts-platformm.vercel.app/study",
      "END:VEVENT",
    );
  }
  return [...out, "END:VCALENDAR", ""].join("\r\n");
}

export function studyWindow(exam: string, today: number) {
  const date = Date.parse(exam) / DAY;
  const expired = Number.isFinite(date) && date < today;
  return {
    expired,
    last: !expired && Number.isFinite(date) ? date - 1 : Infinity,
  };
}

export type Subscription = {
  minutes: number;
  clock: string | null;
  exam: string | null;
  days: number | null;
  last: string | null;
  from: string | null;
  duration: string | null;
  version: number | null;
};
export function liveCalendar(
  data: Subscription,
  id: string,
  now: number,
  topics?: (date: number) => string,
) {
  const today = localDay(now);
  const { last } = studyWindow(data.exam ?? "", today);
  const done = localDay(Number(data.last)) === today;
  const cycle = ((data.days ?? 0) + 7 - Number(done)) % 7;
  const params = new URLSearchParams({
    start: dateKey(today),
    until: dateKey(Math.max(today, Math.min(today + 365, last))),
    cycle: String(cycle),
    minutes: String(data.minutes),
    time: data.clock ?? "18:00",
  });
  return calendar(params, {
    id,
    topics,
    version: Math.max(today * 86400, Number(data.version) || 0),
    empty: last < today,
    changeDay: Number(data.from) || Infinity,
    duration: [30, 60, 120].includes(Number(data.duration))
      ? Number(data.duration)
      : data.minutes,
  });
}
