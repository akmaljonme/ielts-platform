import { results, resultStats, RESULTS_ARE_SAMPLE } from "@/content/results";
import { cn } from "@/lib/utils";

/** "Natijalarimiz" bo'limi. Ma'lumot: src/content/results.ts */
export function Results() {
  if (!results.length) return null;
  return (
    <section id="results" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-24 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="eyebrow text-ink-500">Natijalarimiz</div>
          <h2 className="mt-3 max-w-xl text-5xl leading-[1.02] sm:text-6xl">
            Raqamlar <span className="text-amber-600">o&apos;zi</span> gapiradi
          </h2>
        </div>
        {RESULTS_ARE_SAMPLE && (
          <span className="chip border border-amber-500/50 bg-amber-400/30 py-1.5 text-amber-900">Namuna — haqiqiy natijalar bilan almashtiriladi</span>
        )}
      </div>

      {resultStats.length > 0 && (
        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          {resultStats.map((s) => (
            <div key={s.label} className="card p-6 text-center">
              <div className="font-display text-5xl">{s.value}</div>
              <div className="mt-1 text-sm text-ink-600">{s.label}</div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {results.map((r, i) => {
          const ielts = r.exam === "IELTS";
          return (
            <figure key={i} className="card relative flex flex-col overflow-hidden p-6 transition duration-300 hover:-translate-y-1">
              <div className={cn("pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full blur-2xl", ielts ? "bg-brand-500/50" : "bg-red-500/45")} />
              <div className="relative flex items-start justify-between">
                <span className={cn("chip py-1", ielts ? "bg-brand-500/15 text-brand-700" : "bg-red-500/15 text-red-700")}>{r.exam}</span>
                <div className="text-right">
                  <div className="font-display text-6xl leading-none tracking-tighter tabular-nums">{r.score}</div>
                </div>
              </div>
              {r.detail && <div className="relative mt-3 text-sm text-ink-600">{r.detail}</div>}
              {r.quote && <blockquote className="relative mt-4 font-serif text-[15px] italic leading-relaxed text-ink-700">“{r.quote}”</blockquote>}
              <figcaption className="relative mt-auto flex items-center gap-3 pt-6">
                {r.photo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={r.photo} alt={r.name} className="h-10 w-10 rounded-full object-cover" />
                ) : (
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-ink-900/10 text-sm font-semibold text-ink-600">
                    {r.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}
                  </span>
                )}
                <div>
                  <div className="text-sm font-semibold">{r.name}</div>
                  {r.progress && <div className="text-xs text-ink-500">{r.progress}</div>}
                </div>
              </figcaption>
            </figure>
          );
        })}
      </div>
    </section>
  );
}
