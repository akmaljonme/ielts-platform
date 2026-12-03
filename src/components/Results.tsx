"use client";
import { results as sample, resultStats, RESULTS_ARE_SAMPLE, type StudentResult } from "@/content/results";
import { useLiveResults } from "@/lib/results-live";
import { cn } from "@/lib/utils";
import { Certificate } from "./Certificate";

/**
 * "Natijalarimiz" — "lift": kartalar ustunlarda sekin yuqoriga va pastga yuradi,
 * kursor ustida to'xtaydi. Ma'lumot admin paneldan (baza) olinadi; baza bo'sh bo'lsa —
 * src/content/results.ts dagi namuna ko'rsatiladi.
 */
export function Results() {
  const live = useLiveResults();
  const results = live ?? sample;
  if (!results.length) return null;
  const cols = [0, 1, 2].map((c) => results.filter((_, i) => i % 3 === c));
  return (
    <section id="results" className="scroll-mt-24 rounded-[36px] bg-ink-900 p-6 text-white sm:p-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="eyebrow text-amber-400">Natijalarimiz</div>
          <h2 className="mt-3 text-5xl sm:text-7xl">
            Raqamlar
            <br />
            <span className="text-amber-500">gapiradi.</span>
          </h2>
        </div>
        <div className="flex items-end gap-4">
          {!live && RESULTS_ARE_SAMPLE && <span className="chip bg-amber-500 py-1.5 text-ink-900">Namuna — haqiqiy natijalar bilan almashtiriladi</span>}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/landing/certificate.webp" alt="" loading="lazy" className="page-art hidden h-36 w-auto object-contain sm:block lg:h-44" />
        </div>
      </div>

      {resultStats.length > 0 && (
        <div className="mt-8 grid gap-3 sm:grid-cols-3">
          {resultStats.map((s) => (
            <div key={s.label} className="rounded-[24px] bg-white/10 p-6">
              <div className="num text-6xl">{s.value}</div>
              <div className="mt-2 text-sm font-medium text-white/70">{s.label}</div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-8 hidden h-[640px] gap-4 md:grid md:grid-cols-3">
        {cols.map((col, c) => (
          <Shaft key={c} items={col} down={c === 1} duration={55 + c * 8} />
        ))}
      </div>
      <div className="mt-8 h-[560px] md:hidden">
        <Shaft items={results} duration={80} />
      </div>
    </section>
  );
}

function Shaft({ items, down, duration }: { items: StudentResult[]; down?: boolean; duration: number }) {
  const base = items.length >= 3 ? items : [...items, ...items, ...items].slice(0, Math.max(items.length * 2, 4));
  return (
    <div className="lift-shaft h-full">
      <div className={cn("lift-track flex flex-col gap-4", down && "down")} style={{ "--dur": `${duration}s` } as React.CSSProperties}>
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
    <figure aria-hidden={hidden} className="shrink-0 rounded-[24px] bg-white p-5 text-ink-900">
      <div className="flex items-end justify-between gap-4">
        <div className="num text-7xl">{r.score}</div>
        <span className={cn("chip mb-1 py-1", ielts ? "bg-brand-500 text-white" : "bg-amber-500 text-white")}>{r.exam}</span>
      </div>
      {r.detail && <div className="mt-3 text-sm font-semibold text-ink-600">{r.detail}</div>}
      {r.quote && <blockquote className="mt-3 text-sm leading-relaxed text-ink-700">“{r.quote}”</blockquote>}
      {r.certificate && <Certificate src={r.certificate} name={r.name} disabled={hidden} />}
      <figcaption className="mt-4 flex items-center gap-3 border-t-2 border-ink-100 pt-4">
        {r.photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={r.photo} alt={r.name} className="h-10 w-10 rounded-full object-cover" />
        ) : (
          <span className="grid h-10 w-10 place-items-center rounded-full bg-ink-900 text-xs font-bold text-white">
            {r.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}
          </span>
        )}
        <div>
          <div className="text-sm font-bold">{r.name}</div>
          {r.progress && <div className="text-xs font-medium text-ink-500">{r.progress}</div>}
        </div>
      </figcaption>
    </figure>
  );
}
