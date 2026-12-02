"use client";
import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { dayKey } from "./useSatData";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const WD = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

/**
 * Oylik kalendar. `active` — mashq qilingan kunlar, `marks` — belgilangan kunlar (imtihon, olimpiada, shaxsiy reja).
 * `selected` va `onSelect` berilsa, kun tanlanadi (Study Planner'da).
 */
export function MiniCalendar({ now, active, marks, selected, onSelect }: { now: number; active: Set<string>; marks?: Record<string, string>; selected?: string; onSelect?: (day: string) => void }) {
  const [offset, setOffset] = useState(0);
  if (!now) return <div className="h-56" />;
  const base = new Date(now);
  const first = new Date(base.getFullYear(), base.getMonth() + offset, 1);
  const days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const lead = (first.getDay() + 6) % 7; // dushanbadan boshlanadi
  const today = dayKey(now);
  const cells: (number | null)[] = [...Array<null>(lead).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
  return (
    <div>
      <div className="flex items-center justify-between">
        <div className="text-lg font-bold">{MONTHS[first.getMonth()]} <span className="text-ink-500">{first.getFullYear()}</span></div>
        <div className="flex gap-1">
          <button onClick={() => setOffset((o) => o - 1)} aria-label="Oldingi oy" className="grid h-8 w-8 place-items-center rounded-full hover:bg-white/70"><ChevronLeft className="h-4 w-4" /></button>
          <button onClick={() => setOffset((o) => o + 1)} aria-label="Keyingi oy" className="grid h-8 w-8 place-items-center rounded-full hover:bg-white/70"><ChevronRight className="h-4 w-4" /></button>
        </div>
      </div>
      <div className="mt-3 grid grid-cols-7 gap-y-1 text-center text-[11px] font-bold uppercase text-ink-400">
        {WD.map((w) => <div key={w}>{w}</div>)}
      </div>
      <div className="mt-1 grid grid-cols-7 gap-y-1 text-center text-sm">
        {cells.map((d, i) => {
          if (d === null) return <div key={i} />;
          const key = dayKey(new Date(first.getFullYear(), first.getMonth(), d).getTime());
          const isToday = key === today;
          const mark = marks?.[key];
          const inner = (
            <span
              title={mark}
              className={cn(
                "relative mx-auto grid h-8 w-8 place-items-center rounded-full font-semibold transition-colors",
                isToday ? "bg-ink-900 text-white" : selected === key ? "bg-brand-500 text-white" : mark ? "bg-amber-400/40 text-ink-900" : "text-ink-700",
                onSelect && !isToday && selected !== key && "hover:bg-white",
              )}
            >
              {d}
              {active.has(key) && <span className={cn("absolute bottom-0.5 h-1 w-1 rounded-full", isToday || selected === key ? "bg-white" : "bg-brand-500")} />}
            </span>
          );
          return onSelect ? <button key={i} onClick={() => onSelect(key)} aria-label={key} aria-pressed={selected === key}>{inner}</button> : <div key={i}>{inner}</div>;
        })}
      </div>
    </div>
  );
}
