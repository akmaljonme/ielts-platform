"use client";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Container } from "../AppShell";
import { DailyPlan, type PlanTask } from "./blocks";

export interface SimpleItem {
  href: string;
  label: string;
  value: string;
  /** Kichik rangli nuqta (Tailwind bg klassi) */
  dot: string;
}

/**
 * Minimal bosh sahifa: bitta ball, ko'nikmalar qatori va bugungi reja.
 * Batafsil tahlil (grafik, zaif joylar, yutuqlar) "Natijalar" sahifasida.
 */
export function SimpleDash({
  exam, eyebrow, name, score, scoreLabel, facts, cta, items, tasks, now,
}: {
  exam: "ielts" | "sat";
  eyebrow: string;
  name: string;
  score: string | null;
  scoreLabel: string;
  /** Ball ostidagi qisqa ma'lumotlar: maqsad, qolgan kun... */
  facts: string[];
  cta: { href: string; label: string };
  items: SimpleItem[];
  tasks: PlanTask[];
  now: number;
}) {
  return (
    <Container className="max-w-4xl">
      <div className="stagger space-y-4">
        <header className="pb-2 pt-2">
          <div className="eyebrow text-red-600">{eyebrow}</div>
          <h1 className="mt-2 text-5xl sm:text-6xl">{name ? `Salom, ${name}.` : "Salom."}</h1>
        </header>

        <section className="card p-6 sm:p-8">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <div className="num text-[5.5rem] sm:text-[7rem]">{score ?? "—"}</div>
              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm font-medium text-ink-600">
                <span className="text-ink-900">{score === null ? "Hali ball yo'q" : scoreLabel}</span>
                {facts.map((f) => (
                  <span key={f}>{f}</span>
                ))}
              </div>
            </div>
            <Link href={cta.href} className="btn-primary px-6 py-3.5 text-[15px]">
              {cta.label} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className={`mt-8 grid grid-cols-2 gap-2 ${items.length === 3 ? "sm:grid-cols-3" : "sm:grid-cols-4"}`}>
            {items.map((it) => (
              <Link key={it.href} href={it.href} className="rounded-2xl bg-ink-100 p-4 transition-colors hover:bg-ink-200">
                <div className="flex items-center gap-2 text-sm font-semibold text-ink-700">
                  <span className={`h-2 w-2 rounded-full ${it.dot}`} />
                  {it.label}
                </div>
                <div className="num mt-3 text-4xl">{it.value}</div>
              </Link>
            ))}
          </div>
        </section>

        <DailyPlan exam={exam} tasks={tasks} now={now} />

        <div className="flex justify-end px-2 pt-1">
          <Link href="/progress" className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-600 transition-colors hover:text-ink-900">
            Batafsil natijalar <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </Container>
  );
}
