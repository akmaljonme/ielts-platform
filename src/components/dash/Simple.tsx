"use client";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { useStore } from "@/lib/storage";
import { cn } from "@/lib/utils";
import { Container } from "../AppShell";
import type { PlanTask } from "./blocks";

/**
 * Minimal bosh sahifa: salomlashuv, bir qatorli holat va bugungi uchta vazifa.
 * Batafsil tahlil (ballar, grafik, zaif joylar) "Natijalar" sahifasida.
 */
export function SimpleDash({
  exam, name, status, tasks, now,
}: {
  exam: "ielts" | "sat";
  name: string;
  /** Bir qatorli holat: "Hozirgi band 6.5 · maqsad 7.5 · imtihongacha 40 kun" */
  status: string;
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
      <div className="stagger mx-auto max-w-2xl pt-4 sm:pt-10">
        <h1 className="text-5xl sm:text-6xl">{name ? `Salom, ${name}.` : "Salom."}</h1>
        <p className="mt-4 text-lg font-medium text-ink-600">{status}</p>

        <div className="mt-10 flex items-baseline justify-between px-1">
          <h2 className="plain-heading text-lg">{count === tasks.length ? "Bugungi vazifalar bajarildi" : "Bugungi vazifalar"}</h2>
          <span className="text-sm font-semibold text-ink-500">
            {count} / {tasks.length}
          </span>
        </div>

        <ul className="mt-3 space-y-2">
          {tasks.map((t) => {
            const done = isDone(t);
            const active = t === next;
            return (
              <li key={t.id} className={cn("flex items-center gap-4 rounded-3xl p-4 sm:p-5", active ? "bg-ink-900 text-white" : "bg-white")}>
                <button
                  type="button"
                  onClick={() => !t.auto && toggle(t.id)}
                  aria-label={done ? "Bajarilmagan deb belgilash" : "Bajarildi deb belgilash"}
                  className={cn(
                    "grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 transition-colors",
                    done ? "border-emerald-500 bg-emerald-500 text-white" : active ? "border-white/40 hover:border-white" : "border-ink-900/25 hover:border-ink-900",
                  )}
                >
                  {done && <Check className="h-4 w-4" strokeWidth={3} />}
                </button>
                <Link href={t.href} className="min-w-0 flex-1">
                  <div className={cn("text-[15px] font-semibold", done && "line-through opacity-60")}>{t.title}</div>
                  <div className={cn("mt-0.5 text-sm", active ? "text-white/60" : "text-ink-500")}>{t.sub}</div>
                </Link>
                {active ? (
                  <Link href={t.href} className="btn shrink-0 bg-amber-500 text-ink-900 hover:bg-amber-400">
                    Boshlash <ArrowRight className="h-4 w-4" />
                  </Link>
                ) : (
                  !done && (
                    <Link href={t.href} aria-label={t.title} className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-ink-500 transition-colors hover:text-ink-900">
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  )
                )}
              </li>
            );
          })}
        </ul>

        <Link href="/progress" className="mt-8 inline-flex items-center gap-1.5 px-1 text-sm font-semibold text-ink-600 transition-colors hover:text-ink-900">
          Natijalarimni ko&apos;rish <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </Container>
  );
}
