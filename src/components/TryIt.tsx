"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Loader2, RotateCcw, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface TryItem {
  key: string;
  label: string; // "IELTS · Reading"
  /** Savol ustidagi qisqa matn (ixtiyoriy) */
  passage?: React.ReactNode;
  prompt: React.ReactNode;
  options: { value: string; node: React.ReactNode }[];
  href: string;
  more: string; // "Yana 39 ta savol — Reading mock"
}

type Part = { t: "text"; v: string } | { t: "math"; html: string };
interface Result { answer: string; explanation: Part[] }

/**
 * Bosh sahifadagi "hoziroq sinab ko'ring" bloki: tashrif buyuruvchi haqiqiy savolga javob beradi,
 * natija va izoh darhol chiqadi. Blok rangi natijaga qarab o'zgaradi.
 */
export function TryIt({ items }: { items: TryItem[] }) {
  const [tab, setTab] = useState(0);
  const [picked, setPicked] = useState<Record<string, string>>({});
  const it = items[tab];
  // To'g'ri javob va izoh sahifa kodida yo'q: variant tanlangach serverdan so'raladi
  const [res, setRes] = useState<Record<string, Result>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const given = picked[it.key];
  const result = res[it.key];
  const done = given !== undefined && !!result;
  const correct = done && given === result.answer;
  const solved = items.filter((x) => res[x.key] && picked[x.key] === res[x.key].answer).length;

  async function pick(value: string) {
    if (busy) return;
    const key = it.key;
    setPicked((p) => ({ ...p, [key]: value }));
    if (res[key]) return;
    setBusy(true);
    setError(null);
    try {
      const r = await fetch("/api/try", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ key }) });
      const j = (await r.json()) as Partial<Result>;
      if (!r.ok || typeof j.answer !== "string") throw new Error();
      setRes((p) => ({ ...p, [key]: { answer: j.answer as string, explanation: j.explanation ?? [] } }));
    } catch {
      setPicked((p) => { const n = { ...p }; delete n[key]; return n; });
      setError("Javobni tekshirib bo'lmadi. Internetni tekshirib, qayta urinib ko'ring.");
    }
    setBusy(false);
  }

  return (
    <div className={cn("rounded-[36px] p-6 transition-colors duration-500 sm:p-10", !done ? "bg-ink-100" : correct ? "bg-emerald-400" : "")} style={done && !correct ? { backgroundColor: "rgb(239 68 68 / 0.22)", boxShadow: "inset 0 0 0 2px rgb(239 68 68 / 0.55)" } : undefined}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex gap-2">
          {items.map((x, k) => (
            <button
              key={x.key}
              onClick={() => setTab(k)}
              className={cn("flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition-colors", k === tab ? "bg-ink-900 text-white" : "bg-white text-ink-900 hover:bg-brand-100 hover:text-brand-800")}
            >
              {x.label}
              {picked[x.key] !== undefined && res[x.key] && (picked[x.key] === res[x.key].answer ? <Check className="h-4 w-4" strokeWidth={3} /> : <X className="h-4 w-4" strokeWidth={3} />)}
            </button>
          ))}
        </div>
        <div className="eyebrow">
          {solved}/{items.length} to&apos;g&apos;ri
        </div>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2 lg:gap-8">
        <div>
          <h2 className="text-5xl sm:text-6xl">{!done ? "Javob bering." : correct ? "To'g'ri!" : "Xato."}</h2>
          {it.passage && <div className="mt-5 rounded-[24px] bg-white p-5 font-serif text-[16px] leading-[1.7] text-ink-800">{it.passage}</div>}
          <div className="mt-5 text-xl font-bold leading-snug">{it.prompt}</div>
        </div>

        <div className="flex flex-col gap-2.5">
          {it.options.map((o) => {
            const isAns = done && o.value === result.answer;
            const chosen = given === o.value;
            return (
              <button
                key={o.value}
                disabled={done || busy}
                onClick={() => void pick(o.value)}
                className={cn(
                  "flex items-center gap-4 rounded-full px-5 py-4 text-left text-[17px] font-bold transition-all duration-200",
                  !done && "bg-white hover:-translate-y-0.5 hover:bg-brand-100 hover:text-brand-800",
                  done && isAns && "bg-ink-900 text-white",
                  done && chosen && !isAns && "bg-white/60 line-through",
                  done && !chosen && !isAns && "bg-white/40 text-ink-900/60",
                )}
              >
                <span className={cn("grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm", done && isAns ? "bg-emerald-400 text-ink-900" : "bg-ink-100 text-ink-900")}>
                  {done && isAns ? <Check className="h-4 w-4" strokeWidth={3} /> : busy && chosen ? <Loader2 className="h-4 w-4 animate-spin" /> : o.value.length <= 2 ? o.value : o.value[0]}
                </span>
                <span>{o.node}</span>
              </button>
            );
          })}

          {error && <p role="alert" className="mt-1 text-sm font-semibold text-red-700">{error}</p>}
          {done && (
            <div className="mt-2 rounded-[24px] bg-white p-5 animate-fade-up">
              <div className="eyebrow track-eyebrow">AI ustoz izohi</div>
              <div className="mt-2 text-[15px] font-medium leading-relaxed text-ink-800">
                {result.explanation.map((p, i) => (p.t === "math" ? <span key={i} dangerouslySetInnerHTML={{ __html: p.html }} /> : <span key={i}>{p.v}</span>))}
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link prefetch={false} href={it.href} className="btn-primary">
                  {it.more} <ArrowRight className="h-4 w-4" />
                </Link>
                {tab < items.length - 1 && picked[items[tab + 1].key] === undefined ? (
                  <button onClick={() => setTab(tab + 1)} className="btn-secondary">
                    Keyingi savol
                  </button>
                ) : (
                  <button onClick={() => setPicked((p) => { const n = { ...p }; delete n[it.key]; return n; })} className="btn-ghost">
                    <RotateCcw className="h-4 w-4" /> Qayta urinish
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
