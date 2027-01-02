import Link from "next/link";
import { useState } from "react";
import { ChevronLeft, ChevronRight, CalendarDays } from "lucide-react";
import { lessonBlocks, nextLesson, areas, type Personal } from "@/lib/personal";
import { lessonChoices } from "@/lib/lesson-choice";
import { label, type Exercise } from "@/lib/learning";
import { dateKey, localDay, DAY } from "@/lib/schedule";
import { useStore, useAttempts } from "@/lib/storage";
const months =
  "Yanvar Fevral Mart Aprel May Iyun Iyul Avgust Sentabr Oktabr Noyabr Dekabr".split(
    " ",
  );
const colors = { Reading: "#0ea5db", Listening: "#bb49d8" };
export function Tags({ p, n }: { p: Personal; n: number }) {
  const [checks] = useStore<string[]>("plannerChecks", []);
  return (
    <>
      {lessonBlocks(p, n).map((x) => {
        const done = checks.includes(x.key)
          ? x.count
          : Array.from({ length: x.count }, (_, i) =>
              checks.includes(x.key + ":" + i),
            ).filter(Boolean).length;
        return (
          <span className="mt-2 block text-xs" key={x.area}>
            <span style={{ color: colors[x.area] }}>● </span>
            {x.area} · {done}/{x.count} · {x.minutes} daq
          </span>
        );
      })}
      {n === p.end && "Imtihon"}
    </>
  );
}
function MiniMonth({
  p,
  n,
  today,
  choose,
}: {
  p: Personal;
  n: number;
  today: number;
  choose: (d: number) => void;
}) {
  const [offset, move] = useState(0);
  const d = new Date(n * DAY);
  const first = new Date(
    Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + offset, 1),
  );
  const base = first.getTime() / DAY;
  const size = new Date(
    Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0),
  ).getUTCDate();
  return (
    <div className="focus-month">
      <div className="flex items-center justify-between">
        <strong>
          {months[first.getUTCMonth()]} {first.getUTCFullYear()}
        </strong>
        <div className="flex">
          <button aria-label="Oldingi oy" onClick={() => move(offset - 1)}>
            <ChevronLeft size={16} />
          </button>
          <button aria-label="Keyingi oy" onClick={() => move(offset + 1)}>
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
      <div className="mt-3 grid grid-cols-7 text-center text-xs">
        {"Du Se Cho Pay Ju Sha Yak".split(" ").map((w) => (
          <span key={w} className="pb-2 opacity-65">
            {w}
          </span>
        ))}
        {Array.from({ length: size }, (_, i) => base + i).map((k, i) => (
          <button
            key={k}
            aria-label={dateKey(k)}
            aria-current={k === today ? "date" : undefined}
            aria-pressed={k === n}
            style={{
              gridColumnStart:
                i === 0 ? ((first.getUTCDay() + 6) % 7) + 1 : undefined,
            }}
            onClick={() => {
              move(0);
              choose(k);
            }}
          >
            {i + 1}
            <span className="flex h-1 justify-center gap-1">
              {lessonBlocks(p, k).map((x) => (
                <i
                  key={x.area}
                  className="size-1 rounded-full"
                  style={{ background: colors[x.area] }}
                />
              ))}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
export function PersonalDay({
  p,
  n,
  all,
  today,
  onDate,
}: {
  p: Personal;
  n: number;
  all: Exercise[];
  today: number;
  onDate?: (n: number) => void;
}) {
  const [attempts] = useAttempts(),
    [checks, mark] = useStore<string[]>("plannerChecks", []),
    [time] = useStore("study-clock", "18:00");
  const [hidden, hide] = useState(false);
  const date = nextLesson(p, n);
  const preview = date !== null && date !== n;
  const blocks = date === null ? [] : lessonBlocks(p, date);
  const rows = blocks.flatMap((x) => {
    const band = p.bands[areas.indexOf(x.area)];
    const selection = lessonChoices(
      { ...x, band, target: p.target, remaining: p.end - (date ?? n) },
      all,
      attempts.filter((a) => localDay(a.at) < (date ?? n)),
    );
    const first = selection.exercises[0];
    const a =
      x.count === 1
        ? x.minutes
        : first?.mock
          ? x.area === "Reading"
            ? 60
            : 40
          : Math.ceil(x.minutes / 10) * 5;
    return Array.from({ length: x.count }, (_, i) => {
      const key = x.key + ":" + i;
      const ex = selection.exercises[i];
      const review = i === 1 && (first?.mock || !ex);
      const title = review
        ? "Xatolarni tahlil qilish"
        : ex
          ? label(ex.title)
          : "O‘tilgan mashqlarni takrorlash";
      const detail = review
        ? "Har xato uchun sabab va to‘g‘ri javob dalilini yozing."
        : ex?.mock
          ? "Imtihon sharoitida to‘liq testni bajaring."
          : selection.level === 1
            ? x.area === "Reading"
              ? "Javobni tasdiqlovchi jumlani toping."
              : "Tinglashdan avval javob turini taxmin qiling."
            : selection.level === 2
              ? "Vaqtni o‘lchang va har bir xatoni izohlang."
              : "Tanaffussiz ishlang, oxirida noaniq javoblarni tekshiring.";
      return {
        ...x,
        key,
        parent: x.key,
        band,
        title,
        detail,
        minutes: i === 0 ? a : x.minutes - a,
        done: checks.includes(key) || checks.includes(x.key),
        href: review || !ex ? "/mistakes" : ex.href,
        weak: selection.weak === ex?.type && !!ex,
        questions: review ? undefined : ex?.count,
      };
    });
  });
  const next = rows.find((r) => !r.done);
  const left = rows.filter((r) => !r.done);
  return (
    <div className="focus-layout">
      <div className="min-w-0">
        {preview && (
          <div className="mb-4 rounded-xl bg-sky-500/10 p-3 text-sm">
            {n < p.start
              ? "Reja hali boshlanmagan."
              : "Bu kun dam olish uchun ajratilgan."}{" "}
            Keyingi dars ·{" "}
            <b>
              {dateKey(date)} · {time}
            </b>
            {onDate && (
              <button className="ml-3 underline" onClick={() => onDate(date)}>
                Darsga o‘tish
              </button>
            )}
          </div>
        )}
        {!rows.length ? (
          <div className="py-6">
            <h3 className="font-bold">
              {n >= p.end
                ? "Imtihon sanasi · " + dateKey(p.end)
                : "Imtihongacha boshqa dars belgilanmagan"}
            </h3>
            <Link className="underline" href="/mistakes">
              Xatolarni takrorlash
            </Link>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink-900/10 pb-3">
              <strong className="text-lg text-orange-500">
                {preview
                  ? "Keyingi mashqlar"
                  : n === today
                    ? "Bugun"
                    : dateKey(n)}
              </strong>
              <span className="text-sm">
                {rows.length - left.length}/{rows.length} bajarildi ·{" "}
                {left.reduce((v, x) => v + x.minutes, 0)} daqiqa qoldi
              </span>
            </div>
            <div className="my-5 flex flex-wrap items-center gap-3">
              <div className="mr-auto border-l-4 border-sky-500 pl-3">
                <b>{blocks[0].phase}</b>
                <div className="text-sm opacity-70">
                  {time} · {p.minutes} daqiqa
                </div>
              </div>
              {next && (
                <Link className="focus-start" href={next.href}>
                  {preview
                    ? "Oldindan ko‘rish"
                    : left.length === rows.length
                      ? "Darsni boshlash"
                      : "Davom etish"}
                </Link>
              )}
              <button className="text-sm" onClick={() => hide(!hidden)}>
                {hidden ? "Vazifalarni ko‘rsatish" : "Yashirish"}
              </button>
            </div>
            {!hidden &&
              rows.map((r) => (
                <div className="focus-task" key={r.key}>
                  <input
                    type="checkbox"
                    className="size-5 accent-sky-600"
                    disabled={date !== null && date > today}
                    aria-label={r.title + " bajarildi"}
                    checked={r.done}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      mark((old) =>
                        checked
                          ? [...old, r.key]
                          : old.includes(r.parent)
                            ? [
                                ...old.filter((k) => k !== r.parent),
                                ...rows
                                  .filter(
                                    (x) =>
                                      x.parent === r.parent && x.key !== r.key,
                                  )
                                  .map((x) => x.key),
                              ]
                            : old.filter((k) => k !== r.key),
                      );
                    }}
                  />
                  <div className="min-w-0">
                    <b className={r.done ? "line-through opacity-60" : ""}>
                      {r.title}
                    </b>
                    <div className="my-1.5 flex flex-wrap items-center gap-2 text-xs">
                      <span
                        className="rounded-md px-2 py-1 font-semibold"
                        style={{
                          background:
                            r.area === "Reading" ? "#d9f2fc" : "#f5defa",
                          color: r.area === "Reading" ? "#075073" : "#66247e",
                        }}
                      >
                        {r.area} · {r.band}
                      </span>
                      {r.questions ? r.questions + " savol · " : ""}
                      {r.minutes} daqiqa {r.weak && "· Xatolar asosida"}
                    </div>
                    <p className="text-sm opacity-75">{r.detail}</p>
                  </div>
                  <Link className="focus-open" href={r.href}>
                    {r.done ? "Takrorlash" : "Boshlash"} ›
                  </Link>
                </div>
              ))}
            <details className="mt-4 text-sm">
              <summary className="cursor-pointer font-semibold">
                Dars strategiyasi
              </summary>
              {blocks.map((b) => (
                <p className="mt-2" key={b.key}>
                  <b>{b.area}</b> · {b.task}
                </p>
              ))}
            </details>
          </>
        )}
      </div>
      <aside className="min-w-0 space-y-3 text-sm">
        <h3 className="flex items-center gap-2 text-base font-semibold">
          <CalendarDays size={18} /> Mening rejam
        </h3>
        <div className="focus-summary">
          <b>IELTS Academic · {p.target}</b>
          <p className="my-2 opacity-75">
            {dateKey(p.end)} · {Math.max(0, p.end - today)} kun qoldi
          </p>
          {areas.map((a, i) => (
            <div key={a} className="flex justify-between">
              <span>
                <span style={{ color: colors[a] }}>●</span> {a}
              </span>
              <b>
                {p.bands[i]} → {p.target}
              </b>
            </div>
          ))}
        </div>
        {onDate ? (
          <MiniMonth p={p} n={n} today={today} choose={onDate} />
        ) : (
          <Link className="focus-open inline-block" href="/planner">
            O‘quv rejasini ochish ›
          </Link>
        )}
      </aside>
    </div>
  );
}
