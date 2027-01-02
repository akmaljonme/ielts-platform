import Link from "next/link";
import { slots, areas, type Personal, type Area } from "@/lib/personal";
import { fromBand, type Exercise } from "@/lib/learning";
import { dateKey } from "@/lib/schedule";
import { useStore } from "@/lib/storage";
const colors = {
  Reading: "#168abb",
  Listening: "#a240c0",
  Writing: "#ce6222",
  Speaking: "#108269",
};
export function Tags({ p, n }: { p: Personal; n: number }) {
  const items = slots(p, n);
  return (
    <>
      {items.map((x) => (
        <span className="mt-1 block text-xs" key={x.area}>
          <span style={{ color: colors[x.area] }}>● </span>
          {x.area} · {p.minutes / items.length} daq
        </span>
      ))}
      {n === p.end && "Imtihon"}
    </>
  );
}
export function PersonalDay({
  p,
  n,
  all,
  today,
}: {
  p: Personal;
  n: number;
  all: Exercise[];
  today: number;
}) {
  const items = slots(p, n),
    [done, mark] = useStore<string[]>("plannerChecks", []);
  function href(area: Area, i: number) {
    if (area === "Writing")
      return (
        "/writing/" +
        [
          "w1-line",
          "w2-opinion-1",
          "w1-table",
          "w2-discussion-1",
          "w1-bar",
          "w2-opinion-2",
        ][i % 6]
      );
    if (area === "Speaking") return "/speaking/mock/sm-" + ((i % 3) + 1);
    const level = fromBand(p.bands[areas.indexOf(area)]);
    const pool = all
      .filter(
        (a) =>
          a.skill === area.toLowerCase() &&
          !a.mock &&
          a.count !== 0 &&
          (!a.level || a.level === level),
      )
      .sort((a, b) => a.id.localeCompare(b.id));
    return pool[i % pool.length]?.href ?? "/" + area.toLowerCase();
  }
  return (
    <div className="grid gap-4 md:grid-cols-[2fr_1fr]">
      <div>
        <h3 className="mb-3 text-lg font-bold">
          {items[0]?.phase ??
            (n >= p.end
              ? "Imtihon sanasi · " + dateKey(p.end)
              : n < p.start
                ? "Reja hali boshlanmagan"
                : "Dam olish kuni")}
        </h3>
        {items.map(({ area, task, day }) => {
          const key = [p.start, n, area].join("-");
          return (
            <div
              key={area}
              className="flex flex-wrap items-center gap-3 border-t border-ink-900/10 py-4"
            >
              <input
                className="size-5 accent-sky-700"
                aria-label={area + " bajarildi"}
                type="checkbox"
                disabled={n > today}
                checked={done.includes(key)}
                onChange={(e) =>
                  mark(
                    e.target.checked
                      ? [...done, key]
                      : done.filter((k) => k !== key),
                  )
                }
              />
              <div className="min-w-0 flex-1">
                <strong>
                  <span style={{ color: colors[area] }}>● </span>
                  {area} · {p.minutes / items.length} daqiqa
                </strong>
                <p className="mt-1 text-sm">{task}</p>
              </div>
              <Link className="btn-secondary btn-sm" href={href(area, day)}>
                {done.includes(key) ? "Takrorlash" : "Boshlash"}
              </Link>
            </div>
          );
        })}
      </div>
      <aside className="space-y-2 rounded-2xl bg-sky-500/10 p-4 text-sm">
        <strong>
          {p.source === "ai" ? "AI tuzgan reja" : "Namunaviy reja"}
        </strong>
        <p>Maqsad · IELTS {p.target}</p>
        <p>
          {dateKey(p.end)} · {Math.max(0, p.end - today)} kun qoldi
        </p>
        {areas.map((a, i) => (
          <div className="flex justify-between" key={a}>
            <span>{a}</span>
            <b>{p.bands[i]}</b>
          </div>
        ))}
        <Link className="block font-bold underline" href="/planner">
          O‘quv rejasi
        </Link>
      </aside>
    </div>
  );
}
