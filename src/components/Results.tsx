import { results, resultStats, RESULTS_ARE_SAMPLE, type StudentResult } from "@/content/results";
import { cn } from "@/lib/utils";
import { Reveal } from "./ui/Reveal";
import { Certificate } from "./Certificate";

/**
 * "Natijalarimiz" bo'limi — "lift": kartalar ustunlarda to'xtovsiz yuqoriga va pastga yuradi,
 * kursor ustida to'xtaydi. Ma'lumot: src/content/results.ts
 */
export function Results() {
  if (!results.length) return null;
  // Uch ustunga taqsimlash (0,3 | 1,4 | 2,5 ...)
  const cols = [0, 1, 2].map((c) => results.filter((_, i) => i % 3 === c));
  return (
    <section id="results" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-16 sm:px-6">
      <Reveal className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="eyebrow flex items-center gap-2 text-ink-500">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
            Natijalarimiz
          </div>
          <h2 className="mt-4 max-w-xl text-4xl leading-[1.02] sm:text-6xl">
            Raqamlar <span className="text-amber-600">o&apos;zi</span> gapiradi
          </h2>
        </div>
        {RESULTS_ARE_SAMPLE && (
          <span className="chip border border-amber-500/50 bg-amber-500/15 py-1.5 text-amber-700">Namuna — haqiqiy natijalar bilan almashtiriladi</span>
        )}
      </Reveal>

      {resultStats.length > 0 && (
        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          {resultStats.map((s) => (
            <div key={s.label} className="card p-6 text-center">
              <div className="text-5xl font-semibold tracking-tighter">{s.value}</div>
              <div className="mt-1 text-sm text-ink-600">{s.label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Kompyuter: 3 ta lift ustuni. Telefon: bitta ustun, hamma kartalar. */}
      <div className="mt-10 hidden h-[720px] gap-4 md:grid md:grid-cols-3">
        {cols.map((col, c) => (
          <Shaft key={c} items={col} down={c === 1} duration={34 + c * 6} />
        ))}
      </div>
      <div className="mt-10 h-[560px] md:hidden">
        <Shaft items={results} duration={48} />
      </div>
      <p className="mt-4 text-center text-xs text-ink-500">Kartani to&apos;xtatish uchun ustiga kursorni olib boring. Sertifikat rasmini bosib kattalashtirish mumkin.</p>
    </section>
  );
}

function Shaft({ items, down, duration }: { items: StudentResult[]; down?: boolean; duration: number }) {
  // Uzluksiz aylanish uchun ro'yxat ikki marta takrorlanadi; qisqa ro'yxat avval to'ldiriladi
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
    <figure aria-hidden={hidden} className="card relative flex shrink-0 flex-col overflow-hidden p-6">
      <span className={cn("orb -right-10 -top-10 h-36 w-36", ielts ? "bg-brand-500/55" : "bg-red-500/50")} />
      <div className="relative flex items-start justify-between">
        <span className={cn("chip py-1", ielts ? "bg-brand-500/20 text-brand-700" : "bg-red-500/20 text-red-700")}>{r.exam}</span>
        <div className="text-6xl font-semibold leading-none tracking-tighter tabular-nums">{r.score}</div>
      </div>
      {r.detail && <div className="relative mt-3 text-sm text-ink-600">{r.detail}</div>}
      {r.certificate && (
        <div className="relative">
          <Certificate src={r.certificate} name={r.name} disabled={hidden} />
        </div>
      )}
      {r.quote && <blockquote className="relative mt-4 font-serif text-[15px] italic leading-relaxed text-ink-700">“{r.quote}”</blockquote>}
      <figcaption className="relative mt-6 flex items-center gap-3">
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
}
