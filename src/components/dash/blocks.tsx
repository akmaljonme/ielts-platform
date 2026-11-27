"use client";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, BookOpen, CalendarDays, Check, Flame, PenLine, Rocket, Star, Target, Trophy, Zap } from "lucide-react";
import type { Achievement } from "@/lib/progress";
import { dailyCounts, streak } from "@/lib/progress";
import { useStore, type Attempt } from "@/lib/storage";
import { cn, fmtDate } from "@/lib/utils";
import { Heatmap, Ring } from "../ui/Charts";

const ICONS = { flame: Flame, rocket: Rocket, trophy: Trophy, book: BookOpen, pen: PenLine, target: Target, star: Star, zap: Zap };

/** Bosh blok: sarlavha + maqsad sozlamalari + ball halqasi. */
export function HeroScore({
  eyebrow, headline, score, scoreLabel, format, min, max, target, targets, onTarget, examDate, onDate, daysLeft, cta, color,
}: {
  eyebrow: string;
  headline: React.ReactNode;
  score: number | null;
  scoreLabel: string;
  format: (v: number) => string;
  min: number;
  max: number;
  target: number;
  targets: number[];
  onTarget: (v: number) => void;
  examDate: string;
  onDate: (v: string) => void;
  daysLeft: number | null;
  cta: { href: string; label: string };
  color: string;
}) {
  const gap = score !== null ? target - score : null;
  return (
    <div className="card relative overflow-hidden p-7 sm:p-9 lg:col-span-8">
      <span className="orb -left-24 -top-28 h-80 w-80 bg-brand-500/70" />
      <span className="orb -bottom-32 right-10 h-80 w-80 bg-red-500/60" />
      <span className="orb right-1/3 top-1/2 h-48 w-48 bg-amber-500/35" />
      <div className="relative flex flex-col gap-8 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="eyebrow text-ink-600">{eyebrow}</div>
          <h1 className="mt-3 text-4xl leading-[1.02] sm:text-5xl">{headline}</h1>
          <div className="mt-6 flex flex-wrap gap-2 text-sm">
            <label className="flex items-center gap-2 rounded-full border border-ink-900/15 bg-black/25 px-3.5 py-2">
              <Target className="h-4 w-4 text-ink-500" />
              <span className="text-ink-600">Maqsad</span>
              <select value={target} onChange={(e) => onTarget(Number(e.target.value))} className="bg-transparent font-semibold outline-none">
                {targets.map((t) => (
                  <option key={t} value={t}>{format(t)}</option>
                ))}
              </select>
            </label>
            <label className="flex items-center gap-2 rounded-full border border-ink-900/15 bg-black/25 px-3.5 py-2">
              <CalendarDays className="h-4 w-4 text-ink-500" />
              <span className="text-ink-600">Imtihon</span>
              <input type="date" value={examDate} onChange={(e) => onDate(e.target.value)} className="bg-transparent font-medium outline-none" />
            </label>
            {daysLeft !== null && daysLeft >= 0 && <span className="rounded-full bg-amber-500 px-3.5 py-2 font-semibold text-white">{daysLeft} kun qoldi</span>}
          </div>
          <Link href={cta.href} className="btn-primary mt-6">
            {cta.label} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="self-center sm:self-auto">
          <Ring value={score} min={min} max={max} markAt={target} color={color} size={184} stroke={13}>
          <div>
            <div className="text-5xl font-semibold tracking-tighter tabular-nums">{score !== null ? format(score) : "—"}</div>
            <div className="mt-1 text-[11px] text-ink-600">{scoreLabel}</div>
            {gap !== null && (
              <div className={cn("mt-1 text-[11px] font-semibold", gap <= 0 ? "text-emerald-600" : "text-amber-600")}>
                {gap <= 0 ? "Maqsadga yetdingiz" : `Maqsadgacha ${format(gap)}`}
              </div>
            )}
          </div>
          </Ring>
        </div>
      </div>
    </div>
  );
}

/** Faollik: ketma-ket kunlar + oxirgi 16 hafta xaritasi. */
export function ActivityCard({ attempts, now }: { attempts: Attempt[]; now: number }) {
  const s = streak(attempts, now);
  const week = now ? attempts.filter((a) => now - a.at < 7 * 86400000).length : 0;
  return (
    <div className="card flex flex-col justify-between p-6 lg:col-span-4">
      <div className="flex items-start justify-between">
        <div>
          <div className="eyebrow text-ink-500">Faollik</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-5xl font-semibold tracking-tighter tabular-nums">{s}</span>
            <span className="text-sm text-ink-600">kun ketma-ket</span>
          </div>
        </div>
        <span className={cn("grid h-11 w-11 place-items-center rounded-2xl", s > 0 ? "bg-red-500/25 text-red-600 shadow-[0_0_24px_rgba(254,94,65,0.45)]" : "bg-ink-900/10 text-ink-500")}>
          <Flame className="h-5 w-5" />
        </span>
      </div>
      <div className="mt-5">
        <Heatmap counts={dailyCounts(attempts)} now={now} />
        <div className="mt-3 flex justify-between text-xs text-ink-500">
          <span>Oxirgi 16 hafta</span>
          <span>Shu hafta: {week} ta mashq</span>
        </div>
      </div>
    </div>
  );
}

export interface PlanTask {
  id: string;
  title: string;
  sub: string;
  href: string;
  /** Bugungi natijalardan avtomatik aniqlangan bo'lsa true */
  auto?: boolean;
}

/** Bugungi reja: 3 ta vazifa, belgilab borish mumkin. */
export function DailyPlan({ exam, tasks, now, className }: { exam: string; tasks: PlanTask[]; now: number; className?: string }) {
  const today = now ? new Date(now).toDateString() : "";
  const [state, setState] = useStore<{ date: string; done: string[] }>(`plan:${exam}`, { date: "", done: [] });
  const manual = state.date === today ? state.done : [];
  const isDone = (t: PlanTask) => !!t.auto || manual.includes(t.id);
  const count = tasks.filter(isDone).length;
  const toggle = (id: string) => setState({ date: today, done: manual.includes(id) ? manual.filter((x) => x !== id) : [...manual, id] });
  return (
    <div className={cn("card p-6", className)}>
      <div className="flex items-center justify-between">
        <div>
          <div className="eyebrow text-ink-500">Bugungi reja</div>
          <h2 className="mt-1.5 text-2xl">{count === tasks.length ? "Bugun hammasi bajarildi" : "Bugun nima qilamiz?"}</h2>
        </div>
        <div className="text-right">
          <div className="text-2xl font-semibold tabular-nums">
            {count}
            <span className="text-ink-500">/{tasks.length}</span>
          </div>
        </div>
      </div>
      <div className="mt-2 h-1 overflow-hidden rounded-full bg-ink-900/10">
        <div className="h-full rounded-full bg-emerald-500 transition-all duration-500" style={{ width: `${(count / tasks.length) * 100}%` }} />
      </div>
      <div className="mt-5 space-y-2">
        {tasks.map((t) => {
          const done = isDone(t);
          return (
            <div key={t.id} className={cn("group flex items-center gap-3 rounded-2xl border border-ink-900/10 bg-black/20 p-3 transition hover:border-ink-900/25", done && "opacity-60")}>
              <button
                onClick={() => !t.auto && toggle(t.id)}
                aria-label={done ? "Bajarilmagan deb belgilash" : "Bajarildi deb belgilash"}
                className={cn("grid h-6 w-6 shrink-0 place-items-center rounded-full border transition", done ? "border-emerald-500 bg-emerald-500 text-white" : "border-ink-900/30 hover:border-ink-900")}
              >
                {done && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
              </button>
              <Link href={t.href} className="min-w-0 flex-1">
                <div className={cn("truncate text-sm font-medium", done && "line-through")}>{t.title}</div>
                <div className="truncate text-xs text-ink-500">{t.sub}</div>
              </Link>
              <Link href={t.href} className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-ink-900/10 text-ink-700 transition group-hover:bg-ink-900 group-hover:text-white">
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** Yutuqlar: nishonlar to'ri. `limit` berilsa, eng yaqinlari ko'rsatiladi. */
export function Achievements({ items, limit, className }: { items: Achievement[]; limit?: number; className?: string }) {
  const done = items.filter((a) => a.done).length;
  const sorted = limit
    ? [...items].sort((a, b) => Number(b.done) - Number(a.done) || b.progress - a.progress).slice(0, limit)
    : items;
  return (
    <div className={cn("card p-6", className)}>
      <div className="flex items-center justify-between">
        <div>
          <div className="eyebrow text-ink-500">Yutuqlar</div>
          <h2 className="mt-1.5 text-2xl">
            {done} <span className="text-ink-500">/ {items.length}</span>
          </h2>
        </div>
        {limit && (
          <Link href="/progress" className="btn-ghost btn-sm">
            Hammasi <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>
      <div className={cn("mt-5 grid gap-2.5", limit ? "grid-cols-1" : "sm:grid-cols-2 lg:grid-cols-3")}>
        {sorted.map((a) => {
          const Icon = ICONS[a.icon];
          return (
            <div key={a.id} className={cn("flex items-center gap-3 rounded-2xl border p-3", a.done ? "border-amber-500/40 bg-amber-500/10" : "border-ink-900/10 bg-black/20")}>
              <span className={cn("grid h-10 w-10 shrink-0 place-items-center rounded-xl", a.done ? "bg-amber-500 text-white shadow-[0_0_20px_rgba(242,187,5,0.5)]" : "bg-ink-900/10 text-ink-500")}>
                <Icon className="h-[18px] w-[18px]" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-semibold">{a.title}</div>
                <div className="truncate text-xs text-ink-500">{a.desc}</div>
                {!a.done && (
                  <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-ink-900/10">
                    <div className="h-full rounded-full bg-ink-600" style={{ width: `${a.progress * 100}%` }} />
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** Zaif joylar: aniqlik bo'yicha eng past turlar. */
export function WeakSpots({ rows, labels, href, className }: { rows: { type: string; pct: number; correct: number; total: number }[]; labels: Record<string, string>; href: (type: string) => string; className?: string }) {
  return (
    <div className={cn("card p-6", className)}>
      <div className="eyebrow text-ink-500">Tahlil</div>
      <h2 className="mt-1.5 text-2xl">Zaif joylaringiz</h2>
      {rows.length === 0 ? (
        <p className="mt-6 text-sm leading-relaxed text-ink-500">Bir nechta mashq bajarganingizdan so&apos;ng qaysi savol turlarida oqsayotganingiz shu yerda ko&apos;rinadi.</p>
      ) : (
        <div className="mt-5 space-y-4">
          {rows.slice(0, 5).map((w) => (
            <Link key={w.type} href={href(w.type)} className="group block text-sm">
              <div className="flex justify-between">
                <span className="transition group-hover:text-amber-600">{labels[w.type] ?? w.type}</span>
                <span className="font-mono font-medium tabular-nums">{Math.round(w.pct * 100)}%</span>
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-ink-900/10">
                <div className={cn("h-full rounded-full", w.pct >= 0.75 ? "bg-emerald-500" : w.pct >= 0.5 ? "bg-amber-500" : "bg-red-500")} style={{ width: `${Math.max(w.pct * 100, 3)}%` }} />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

/** So'nggi faoliyat ro'yxati. */
export function RecentList({ attempts, labelOf, valueOf, className }: { attempts: Attempt[]; labelOf: (a: Attempt) => string; valueOf: (a: Attempt) => string; className?: string }) {
  return (
    <div className={cn("card p-6", className)}>
      <div className="flex items-center justify-between">
        <div>
          <div className="eyebrow text-ink-500">Tarix</div>
          <h2 className="mt-1.5 text-2xl">So&apos;nggi faoliyat</h2>
        </div>
        <Link href="/progress" className="btn-ghost btn-sm">
          Hammasi <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
      {attempts.length === 0 ? (
        <p className="mt-6 text-sm text-ink-500">Hali mashq bajarilmagan. Birinchi mashqdan so&apos;ng tarix shu yerda paydo bo&apos;ladi.</p>
      ) : (
        <div className="mt-4 divide-y divide-ink-900/10">
          {attempts.slice(0, 6).map((a) => (
            <div key={a.id} className="flex items-center gap-3 py-3 text-sm">
              <div className="min-w-0 flex-1">
                <div className="truncate font-medium">{a.title}</div>
                <div className="text-xs text-ink-500">
                  {labelOf(a)} · {fmtDate(a.at)}
                </div>
              </div>
              <span className="rounded-full bg-ink-900/10 px-2.5 py-1 font-mono text-xs font-medium tabular-nums">{valueOf(a)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
