"use client";
// Mashq rejimi: tekshirishdan oldin har bir javobga ishonch belgisi (shartnoma 6-band).
import { cn } from "@/lib/utils";

export function ConfidencePanel({ items, sure, onPick }: { items: { id: string; number: number }[]; sure: Record<string, boolean>; onPick: (id: string, v: boolean) => void }) {
  if (!items.length) return null;
  const left = items.filter((q) => sure[q.id] === undefined).length;
  return (
    <div className="mb-3 rounded-xl border border-ink-400/40 p-3">
      <p className="text-sm font-bold">Javoblaringizga ishonchingiz komilmi?</p>
      <p className="text-xs text-ink-500">{left ? `Tekshirish uchun yana ${left} ta javobni belgilang.` : "Hammasi belgilandi."}</p>
      <ul className="mt-2 space-y-1.5">
        {items.map((q) => (
          <li key={q.id} className="flex flex-wrap items-center gap-2">
            <span className="w-8 text-sm font-bold">{q.number}.</span>
            {([[true, "Ishonchim komil"], [false, "Komil emas"]] as const).map(([v, label]) => (
              <button key={label} type="button" aria-pressed={sure[q.id] === v} onClick={() => onPick(q.id, v)} className={cn(sure[q.id] === v ? "btn-primary" : "btn-secondary", "btn-sm")}>
                {label}
              </button>
            ))}
          </li>
        ))}
      </ul>
    </div>
  );
}
