"use client";
import { label as questionName } from "@/lib/learning";
import { WeekGrid, PlannerWelcome } from "./WeekGrid";
import Link from "next/link";
import { useState } from "react";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
  CheckCircle2,
} from "lucide-react";
import type { Exercise } from "@/lib/learning";
import { useStore } from "@/lib/storage";
import { DAY, dateKey, focusFor, localDay, studyWindow } from "@/lib/schedule";

const views = ["Kun", "Hafta", "Oy", "Yil"];
const months = [
  "yanvar",
  "fevral",
  "mart",
  "aprel",
  "may",
  "iyun",
  "iyul",
  "avgust",
  "sentabr",
  "oktabr",
  "noyabr",
  "dekabr",
];
function label(n: number, options: Intl.DateTimeFormatOptions) {
  const d = new Date(n * DAY);
  return [
    options.weekday &&
      ["Yak", "Du", "Se", "Cho", "Pay", "Ju", "Sha"][d.getUTCDay()],
    options.day && d.getUTCDate(),
    options.month && months[d.getUTCMonth()],
    options.year && d.getUTCFullYear(),
  ]
    .filter(Boolean)
    .join(" ");
}
type Props = {
  now: number;
  day: number;
  week: number;
  minutes: number;
  exam: string;
  finished: boolean;
  queue: Exercise[];
  index: number;
  previous?: string;
  log: { at: number }[];
};
export function StudyCalendar({
  now,
  day,
  week,
  minutes,
  exam,
  finished,
  queue,
  index,
  previous,
  log,
}: Props) {
  const today = localDay(now);
  const [view, setView] = useState(1),
    [selected, choose] = useState<number | null>(null);
  const [time, setTime] = useStore("study-clock", "18:00");
  const [copied, copy] = useState(false);
  const cursor = selected ?? today,
    d = new Date(cursor * DAY),
    year = d.getUTCFullYear(),
    month = d.getUTCMonth();
  const first = (m: number) => Date.UTC(year, m, 1) / DAY;
  const start = [cursor, cursor, first(month), first(0)][view];
  const end = [start + 1, start + 7, first(month + 1), first(12)][view];
  const move = (i: number) =>
    choose(
      view < 2
        ? cursor + (end - start) * i
        : first(view === 2 ? month + i : 12 * i),
    );
  const recorded = new Set(log.map((x) => localDay(x.at)));
  const {expired,last}=studyWindow(exam,today);
  const offset = day - 1 - (finished ? 1 : 0);
  const focus = (n: number) =>
    recorded.has(n)
      ? "Bajarildi ✓"
      : n < today
        ? "Qayd yo‘q"
        : n > last
          ? n === last + 1
            ? "Imtihon"
            : "—"
          : focusFor(offset + n - today, minutes);
  const params = new URLSearchParams({
    start: dateKey(today),
    until: dateKey(Math.min(today + 365, last)),
    cycle: String((offset + 7) % 7),
    minutes: String(minutes),
    time,
  });
  const feed = "/api/study-calendar?" + params;
  const url =
    typeof window === "undefined" ? "" : window.location.origin + feed;
  const [intention, write] = useStore("focus-" + dateKey(today), "");
  const isToday = !view && cursor === today;
  return (
    <>
      <PlannerWelcome finished={finished} />
      <section
        className="study-box mb-4 rounded-3xl border border-ink-900/10 p-4 sm:p-6"
        data-tour="plan"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="eyebrow">O‘quv rejasi · {week + 1}-hafta</div>
            <h2 className="mt-1 text-2xl font-bold">
              {isToday
                ? "Bugungi mashqlar"
                : view === 1
                  ? label(start, { day: "numeric", month: "short" }) +
                    " – " +
                    label(end - 1, {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })
                  : label(
                      start,
                      view === 3
                        ? { year: "numeric" }
                        : view === 2
                          ? { month: "long", year: "numeric" }
                          : { day: "numeric", month: "long", year: "numeric" },
                    )}
            </h2>
          </div>
          <div className="flex rounded-full bg-ink-900/5 p-1">
            {views.map((v, i) => (
              <button
                key={v}
                className={
                  "rounded-full px-3 py-2 text-sm font-semibold " +
                  (view === i ? "bg-brand-500 text-white" : "")
                }
                aria-pressed={view === i}
                onClick={() => setView(i)}
              >
                {v}
              </button>
            ))}
          </div>
        </div>
        <div className="my-3 flex items-center gap-3 text-sm">
          <button aria-label="Oldingi davr" onClick={() => move(-1)}>
            <ChevronLeft size={20} />
          </button>
          <button
            className="font-semibold"
            onClick={() => {
              choose(null);
              setView(0);
            }}
          >
            Bugun
          </button>
          <button aria-label="Keyingi davr" onClick={() => move(1)}>
            <ChevronRight size={20} />
          </button>
          <span className="ml-auto">
            {minutes} daq · {time}
          </span>
        </div>
        {expired && <p className="mb-3 rounded-xl bg-amber-500/10 p-3 text-sm">Imtihon sanasi o‘tgan. Reja vaqtincha tugash sanasisiz davom etadi. <Link className="font-semibold underline" href="/profile">Sanani yangilash</Link></p>}
        {view === 1 ? (
          <WeekGrid
            key={start}
            start={start}
            today={today}
            last={last}
            time={time}
            minutes={minutes}
            queue={queue}
            index={index}
            recorded={recorded}
            focus={focus}
            select={(n) => {
              choose(n);
              setView(0);
            }}
          />
        ) : isToday ? (
          <div className="grid gap-5 md:grid-cols-[1.5fr_1fr]">
            <div className="space-y-2">
              {finished ? (
                <p className="font-semibold">Bugungi reja bajarildi ✓</p>
              ) : !queue.length ? (
                <p>Bugun mos mashq topilmadi.</p>
              ) : (
                queue.map((q, i) => (
                  <div
                    key={q.id + i}
                    className="flex items-center gap-3 rounded-2xl border border-ink-900/10 p-3"
                  >
                    {i < index ? (
                      <CheckCircle2 className="shrink-0 text-emerald-600" />
                    ) : (
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-orange-100 font-bold text-orange-900">
                        {i + 1}
                      </span>
                    )}
                    <div className="min-w-0">
                      <small className="capitalize">{q.skill}</small>
                      <div className="break-words font-semibold">
                        {questionName(q.title)}
                      </div>
                    </div>
                  </div>
                ))
              )}
              <Link className="btn-primary mt-2" href="/study">
                {finished
                  ? "Yakuniy tahlil"
                  : index
                    ? "Davom etish"
                    : "Rejani boshlash"}{" "}
                <ArrowUpRight size={16} />
              </Link>
            </div>
            <div className="rounded-2xl bg-ink-900/5 p-4 text-sm">
              <h3 className="mb-2 font-bold">Bugungi strategiyam</h3>
              {previous && (
                <p className="mb-2 break-words">
                  Oxirgi xulosangiz · {previous}
                </p>
              )}
              <label>
                Javobni qaysi dalil bilan tekshirasiz?
                <input
                  className="input my-2"
                  maxLength={160}
                  placeholder="Masalan, parafrazni topaman"
                  value={intention}
                  onChange={(e) => write(e.target.value)}
                />
              </label>
              <p>
                Har javobda ishonchingizni belgilang. Yakunda ishonch bilan
                qilgan xatolaringizni birinchi tahlil qiling.
              </p>
            </div>
          </div>
        ) : view === 3 ? (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {Array.from({ length: 12 }, (_, i) => {
              const n = first(i),
                total = Math.max(
                  0,
                  Math.min(first(i + 1), last + 1) -
                    Math.max(today + Number(finished), n),
                );
              return (
                <button
                  key={n}
                  className="rounded-2xl bg-ink-900/5 p-3 text-left"
                  onClick={() => {
                    choose(n);
                    setView(2);
                  }}
                >
                  <strong>{label(n, { month: "long" })}</strong>
                  <div className="text-sm">
                    {total} kun · {Math.round((total * minutes) / 6) / 10} soat
                  </div>
                  <small>
                    {
                      [...recorded].filter((k) => k >= n && k < first(i + 1))
                        .length
                    }{" "}
                    kun bajarildi
                  </small>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: end - start }, (_, i) => start + i).map(
              (n) => (
                <button
                  key={n}
                  className="rounded-xl bg-ink-900/5 p-3 text-left text-sm"
                  onClick={() => {
                    choose(n);
                    setView(0);
                  }}
                >
                  <strong>
                    {label(n, {
                      weekday: "short",
                      day: "numeric",
                      month: "short",
                    })}
                  </strong>
                  <div>{focus(n)}</div>
                  {view === 0 && n > today && n <= last && (
                    <div className="mt-2 text-sm">
                      <p>
                        {time} · {minutes} daqiqa
                      </p>
                      <p>
                        {(offset + n - today) % 7 === 6
                          ? "Haftalik natijalarni solishtiring. Eng ko‘p takrorlangan xatoni qayta ishlang."
                          : "Avval o‘tgan xatolarni eslang. Mashqni bajaring va yangi qoida yozing."}
                      </p>
                    </div>
                  )}
                </button>
              ),
            )}
          </div>
        )}
        {!isToday && (
          <p className="mt-3 text-xs">
            Dars vaqti mashqlar o‘rtasida teng taqsimlangan. Kelgusi reja
            taxminiy. Bajarilgan mashqlar va natijalar asosida yangilanadi.
          </p>
        )}
        <details className="mt-4 border-t border-ink-900/10 pt-3 text-sm">
          <summary className="cursor-pointer font-semibold">
            <CalendarDays size={17} className="mr-2 inline" />
            Google Calendar va eslatmalar
          </summary>
          <label className="my-3 block">
            Toshkent vaqti{" "}
            <input
              type="time"
              className="rounded-lg border p-2"
              value={time}
              onChange={(e) => {
                if (e.target.value) setTime(e.target.value);
                copy(false);
              }}
            />
          </label>
          {last >= today ? (
            <>
              <p>
                Google Calendar’da «Boshqa kalendarlar → URL orqali» bo‘limiga
                havolani kiriting. Obuna mashg‘ulot vaqti va yo‘nalishini
                ko‘rsatadi. Vaqt yoki reja o‘zgarsa, havolani almashtiring.
              </p>
              <div className="my-3 flex flex-wrap gap-2">
                <button
                  className="btn-secondary btn-sm"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(url);
                      copy(true);
                    } catch {
                      window.prompt("Obuna havolasi", url);
                    }
                  }}
                >
                  {copied ? "Nusxalandi" : "Havolani nusxalash"}
                </button>
                <a
                  className="btn-secondary btn-sm"
                  href="https://calendar.google.com/calendar/u/0/r/settings/addbyurl"
                  target="_blank"
                  rel="noreferrer"
                >
                  Google Calendar ↗
                </a>
                <a
                  className="btn-secondary btn-sm"
                  href={feed}
                  download="IDROK.ics"
                >
                  .ics yuklash
                </a>
              </div>
            </>
          ) : (
            <Link href="/profile">Imtihon sanasini yangilang</Link>
          )}
        </details>
      </section>
    </>
  );
}
