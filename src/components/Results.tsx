import { results, resultStats, RESULTS_ARE_SAMPLE, type StudentResult } from "@/content/results";
import { cn } from "@/lib/utils";
import { Certificate } from "./Certificate";

/**
 * "Natijalarimiz" — "lift": kartalar ustunlarda sekin yuqoriga va pastga yuradi,
 * kursor ustida to'xtaydi. Ma'lumot: src/content/results.ts
 */
export function Results() {
  if (!results.length) return null;
  const cols = [0, 1, 2].map((c) => results.filter((_, i) => i % 3 === c));
  return (
    <section id="results" className="scroll-mt-20 border-y border-ink-200 bg-white py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="eyebrow text-red-600">Natijalarimiz</div>
            <h2 className="mt-2 text-3xl sm:text-4xl">O&apos;quvchilarimiz natijalari</h2>
          </div>
          {RESULTS_ARE_SAMPLE && <span className="chip border border-amber-300 bg-amber-50 py-1 text-amber-800">Namuna — haqiqiy natijalar bilan almashtiriladi</span>}
        </div>

        {resultStats.length > 0 && (
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {resultStats.map((s) => (
              <div key={s.label} className="card p-6 text-center">
                <div className="text-4xl font-semibold tracking-tight">{s.value}</div>
                <div className="mt-1 text-sm text-ink-600">{s.label}</div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-8 hidden h-[640px] gap-5 md:grid md:grid-cols-3">
          {cols.map((col, c) => (
            <Shaft key={c} items={col} down={c === 1} duration={55 + c * 8} />
          ))}
        </div>
        <div className="mt-8 h-[560px] md:hidden">
          <Shaft items={results} duration={80} />
        </div>
      </div>
    </section>
  );
}

function Shaft({ items, down, duration }: { items: StudentResult[]; down?: boolean; duration: number }) {
  const base = items.length >= 3 ? items : [...items, ...items, ...items].slice(0, Math.max(items.length * 2, 4));
  return (
    <div className="lift-shaft h-full">
      <div className={cn("lift-track flex flex-col gap-5", down && "down")} style={{ "--dur": `${duration}s` } as React.CSSProperties}>
        {[...base, ...base].map((r, i) => (
          <ResultCard key={i} r={r} hidden={i >= base.length} />
        ))}
      </div>
    </div>
  );
}

function ResultCard({ r, hidden }: { r: StudentResult; hidden?: boolean }) {
  const ielts = r.exam === "IELTS";
  return (
    <figure aria-hidden={hidden} className="shrink-0 rounded-2xl border border-ink-200 bg-ink-50 p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          {r.photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={r.photo} alt={r.name} className="h-11 w-11 rounded-full object-cover" />
          ) : (
            <span className="grid h-11 w-11 place-items-center rounded-full bg-ink-900 text-sm font-semibold text-white">
              {r.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}
            </span>
          )}
          <figcaption>
            <div className="text-sm font-semibold">{r.name}</div>
            {r.progress && <div className="text-xs text-ink-500">{r.progress}</div>}
          </figcaption>
        </div>
        <div className="text-right">
          <div className="text-3xl font-semibold leading-none tracking-tight tabular-nums">{r.score}</div>
          <span className={cn("mt-1.5 inline-block rounded px-1.5 py-0.5 text-[10px] font-bold tracking-wide", ielts ? "bg-brand-100 text-brand-700" : "bg-red-100 text-red-700")}>{r.exam}</span>
        </div>
      </div>
      {r.detail && <div className="mt-3 text-sm text-ink-600">{r.detail}</div>}
      {r.quote && <blockquote className="mt-3 border-l-2 border-ink-300 pl-3 text-sm leading-relaxed text-ink-700">{r.quote}</blockquote>}
      {r.certificate && <Certificate src={r.certificate} name={r.name} disabled={hidden} />}
    </figure>
  );
}
