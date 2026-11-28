"use client";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { useStore } from "@/lib/storage";
import { Container } from "../AppShell";
import type { PlanTask } from "./blocks";

/**
 * Minimal bosh sahifa: salomlashuv, bir qatorli holat va bitta navbatdagi vazifa.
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
  const done = (id: string) => setState({ date: today, done: [...manual, id] });
  const count = tasks.filter(isDone).length;
  const next = tasks.find((t) => !isDone(t));

  return (
    <Container>
      <div className="stagger mx-auto max-w-xl pt-6 sm:pt-16">
        <h1 className="text-5xl sm:text-6xl">{name ? `Salom, ${name}.` : "Salom."}</h1>
        <p className="mt-4 text-lg font-medium text-ink-600">{status}</p>

        <div className="mt-14">
          <div className="text-sm font-semibold text-ink-500">
            Bugun · {Math.min(count + 1, tasks.length)} / {tasks.length}
          </div>
          {next ? (
            <>
              <h2 className="plain-heading mt-2 text-3xl">{next.title}</h2>
              <p className="mt-2 text-[15px] text-ink-600">{next.sub}</p>
              <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
                <Link href={next.href} className="btn-primary px-7 py-3.5 text-[15px]">
                  Boshlash <ArrowRight className="h-4 w-4" />
                </Link>
                <button type="button" onClick={() => done(next.id)} className="text-sm font-semibold text-ink-500 transition-colors hover:text-ink-900">
                  Bajardim, keyingisi
                </button>
              </div>
            </>
          ) : (
            <>
              <h2 className="plain-heading mt-2 flex items-center gap-3 text-3xl">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-emerald-500 text-white">
                  <Check className="h-5 w-5" strokeWidth={3} />
                </span>
                Bugungi vazifalar bajarildi
              </h2>
              <p className="mt-2 text-[15px] text-ink-600">Ertaga yangi vazifalar bo&apos;ladi. Xohlasangiz, chap menyudan istalgan bo&apos;limda davom eting.</p>
            </>
          )}
        </div>
      </div>
    </Container>
  );
}
