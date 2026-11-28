"use client";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { useStore } from "@/lib/storage";
import { cn } from "@/lib/utils";
import { Container } from "../AppShell";
import type { PlanTask } from "./blocks";

export interface SimpleItem {
  href: string;
  label: string;
  /** Ball yoki null (hali natija yo'q) */
  value: string | null;
  /** Ball ostidagi bir qatorli izoh */
  hint: string;
  /** Kichik rangli nuqta (Tailwind bg klassi) */
  dot: string;
}

/**
 * Bosh sahifa: uchta blok, har birida nima ekani oddiy so'zlar bilan yozilgan.
 * 1) hozirgi daraja va maqsad, 2) bugungi vazifalar, 3) bo'limlar bo'yicha ballar.
 */
export function SimpleDash({
  exam, name, score, scoreLabel, scoreHelp, progress, goal, items, itemsHelp, tasks, now,
}: {
  exam: "ielts" | "sat";
  name: string;
  score: string | null;
  scoreLabel: string;
  /** Ball nimani bildirishi (1–2 gap) */
  scoreHelp: string;
  /** Maqsadgacha yo'l: 0..1 (ball yo'q bo'lsa 0) */
  progress: number;
  /** Maqsad haqida qatorlar: "Maqsad: 7.5", "Yana 1.0 band kerak", "Imtihongacha 40 kun" */
  goal: string[];
  items: SimpleItem[];
  itemsHelp: string;
  tasks: PlanTask[];
  now: number;
}) {
  const today = now ? new Date(now).toDateString() : "";
  const [state, setState] = useStore<{ date: string; done: string[] }>(`plan:${exam}`, { date: "", done: [] });
  const manual = state.date === today ? state.done : [];
  const isDone = (t: PlanTask) => !!t.auto || manual.includes(t.id);
  const toggle = (id: string) => setState({ date: today, done: manual.includes(id) ? manual.filter((x) => x !== id) : [...manual, id] });
  const count = tasks.filter(isDone).length;
  const next = tasks.find((t) => !isDone(t));

  return (
    <Container>
      <div className="stagger mx-auto max-w-4xl space-y-4">
        <header className="pb-1 pt-2">
          <h1 className="text-5xl sm:text-6xl">{name ? `Salom, ${name}.` : "Salom."}</h1>
          <p className="mt-3 text-[17px] font-medium text-ink-600">
            {next ? "Bugun nima qilish kerakligi quyida. Birinchi vazifadan boshlang." : "Bugungi vazifalarni bajardingiz. Ajoyib!"}
          </p>
        </header>

        {/* ---------- 1. Daraja va maqsad ---------- */}
        <section className="rounded-[28px] bg-ink-900 p-6 text-white sm:p-8">
          <div className="grid gap-8 sm:grid-cols-2 sm:items-end">
            <div>
              <div className="eyebrow text-amber-400">{scoreLabel}</div>
              <div className="num mt-3 text-[5.5rem] sm:text-[6.5rem]">{score ?? "—"}</div>
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/70">{scoreHelp}</p>
            </div>
            <div>
              <div className="eyebrow text-amber-400">Maqsadingiz</div>
              <ul className="mt-3 space-y-1.5 text-[17px] font-semibold">
                {goal.map((g) => (
                  <li key={g}>{g}</li>
                ))}
              </ul>
              <div className="mt-5 h-3 overflow-hidden rounded-full bg-white/15">
                <div className="h-full rounded-full bg-amber-500 transition-all duration-700" style={{ width: `${Math.round(Math.min(Math.max(progress, 0), 1) * 100)}%` }} />
              </div>
              <div className="mt-2 flex justify-between text-xs font-medium text-white/60">
                <span>Boshlanish</span>
                <span>Maqsad</span>
              </div>
              <Link href="/profile" className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-white/70 transition-colors hover:text-white">
                Maqsad yoki sanani o&apos;zgartirish <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* ---------- 2. Bugungi vazifalar ---------- */}
        <section className="card p-6 sm:p-8">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="eyebrow text-red-600">Bugungi vazifalar</div>
              <h2 className="mt-2 text-3xl sm:text-4xl">{next ? "Bugun nima qilasiz" : "Hammasi bajarildi"}</h2>
            </div>
            <div className="text-sm font-semibold text-ink-500">
              {count} / {tasks.length} bajarildi
            </div>
          </div>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink-600">
            Har kuni uchta qisqa vazifa beriladi. Tartib bilan bajaring: &quot;Boshlash&quot; tugmasi sizni kerakli mashqqa olib boradi. Bajarganingizdan so&apos;ng doirachani belgilang.
          </p>

          <ol className="mt-6 space-y-2">
            {tasks.map((t, i) => {
              const done = isDone(t);
              const active = t === next;
              return (
                <li key={t.id} className={cn("flex flex-wrap items-center gap-4 rounded-3xl p-4 sm:flex-nowrap sm:p-5", active ? "bg-amber-500 text-ink-900" : "bg-ink-100")}>
                  <button
                    type="button"
                    onClick={() => !t.auto && toggle(t.id)}
                    aria-label={done ? "Bajarilmagan deb belgilash" : "Bajarildi deb belgilash"}
                    title={done ? "Bajarilgan" : "Bajarildi deb belgilash"}
                    className={cn(
                      "grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 text-sm font-bold transition-colors",
                      done ? "border-emerald-500 bg-emerald-500 text-white" : "border-ink-900/30 hover:border-ink-900",
                    )}
                  >
                    {done ? <Check className="h-4 w-4" strokeWidth={3} /> : i + 1}
                  </button>
                  <Link href={t.href} className="min-w-0 flex-1">
                    <div className={cn("text-[15px] font-bold", done && "line-through opacity-60")}>{t.title}</div>
                    <div className={cn("mt-0.5 text-sm", active ? "text-ink-900/70" : "text-ink-600")}>{t.sub}</div>
                  </Link>
                  {active ? (
                    <Link href={t.href} className="btn w-full shrink-0 bg-ink-900 text-white hover:bg-ink-800 sm:w-auto">
                      Boshlash <ArrowRight className="h-4 w-4" />
                    </Link>
                  ) : (
                    !done && (
                      <Link href={t.href} className="hidden shrink-0 text-sm font-semibold text-ink-600 transition-colors hover:text-ink-900 sm:block">
                        Ochish
                      </Link>
                    )
                  )}
                </li>
              );
            })}
          </ol>
        </section>

        {/* ---------- 3. Bo'limlar bo'yicha ballar ---------- */}
        <section className="card p-6 sm:p-8">
          <div className="eyebrow text-red-600">Bo&apos;limlar</div>
          <h2 className="mt-2 text-3xl sm:text-4xl">Ballaringiz</h2>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink-600">{itemsHelp}</p>

          <div className={cn("mt-6 grid grid-cols-2 gap-2", items.length === 3 ? "sm:grid-cols-3" : "sm:grid-cols-4")}>
            {items.map((it) => (
              <Link key={it.href} href={it.href} className="group flex flex-col rounded-3xl bg-ink-100 p-4 transition-colors hover:bg-ink-200 sm:p-5">
                <div className="flex items-center gap-2 text-sm font-bold">
                  <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${it.dot}`} />
                  {it.label}
                </div>
                <div className="num mt-4 text-5xl">{it.value ?? "—"}</div>
                <div className="mt-3 flex-1 text-xs leading-relaxed text-ink-600">{it.hint}</div>
                <div className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-ink-900">
                  {it.value ? "Mashq qilish" : "Boshlash"} <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </div>
              </Link>
            ))}
          </div>

          <Link href="/progress" className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-ink-600 transition-colors hover:text-ink-900">
            O&apos;sish grafigi va batafsil tahlil <ArrowRight className="h-4 w-4" />
          </Link>
        </section>
      </div>
    </Container>
  );
}
