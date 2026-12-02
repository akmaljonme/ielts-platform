"use client";
import Link from "next/link";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import type { PlanTask } from "../dash/blocks";

/** Bugungi reja jadvali: belgilash katagi, vazifa va "Start" tugmasi. */
export function PlanRows({ tasks, isDone, toggle, doneCount }: { tasks: PlanTask[]; isDone: (t: PlanTask) => boolean; toggle: (id: string) => void; doneCount: number }) {
  return (
    <div className="overflow-hidden rounded-[20px] border border-ink-900/10 bg-white/50">
      <div className="flex items-center justify-between border-b border-ink-900/10 px-4 py-2.5 text-sm font-bold">
        <span>Today</span>
        <span className="num">{doneCount}/{tasks.length} done</span>
      </div>
      <ul>
        {tasks.map((t) => {
          const done = isDone(t);
          return (
            <li key={t.id} className="flex items-center gap-3 border-b border-ink-900/10 px-4 py-3 last:border-b-0">
              <button
                type="button"
                role="checkbox"
                aria-checked={done}
                aria-label={`${t.title} — bajarildi deb belgilash`}
                disabled={!!t.auto}
                onClick={() => toggle(t.id)}
                className={cn("grid h-6 w-6 shrink-0 place-items-center rounded-md border-2 transition-colors", done ? "border-brand-500 bg-brand-500 text-white" : "border-ink-900/40 hover:border-ink-900")}
              >
                {done && <Check className="h-4 w-4" strokeWidth={3.5} />}
              </button>
              <div className="min-w-0 flex-1">
                <div className={cn("truncate font-bold leading-snug", done && "text-ink-500 line-through")}>{t.title}</div>
                <div className="truncate text-[13px] text-ink-600">{t.sub}</div>
              </div>
              <Link href={t.href} className={cn("btn-sm shrink-0", done ? "btn-ghost" : "btn-secondary")}>{done ? "Again" : "Start"}</Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
