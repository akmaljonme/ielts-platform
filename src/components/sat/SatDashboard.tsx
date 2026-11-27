"use client";
import Link from "next/link";
import { ArrowRight, BookOpen, CalendarDays, Sigma, Target, Timer } from "lucide-react";
import type { SatHubData } from "@/content/sat";
import { useAttempts, useStore } from "@/lib/storage";
import { cn } from "@/lib/utils";
import { Container } from "../AppShell";
import { SAT_DOMAIN_LABELS } from "../skills";
import { useNow } from "../useNow";

interface SatProfile {
  target: number;
  examDate: string;
}

const KIND: Record<string, string> = { "sat-drill": "Ko'nikma mashqi", "sat-module": "Modul", "sat-mock": "To'liq mock" };

export function SatDashboard({ data }: { data: SatHubData }) {
  const [profile, setProfile] = useStore<SatProfile>("sat-profile", { target: 1400, examDate: "" });
  const [all] = useAttempts();
  const now = useNow();
  const attempts = all.filter((a) => a.kind.startsWith("sat"));
  const lastMock = attempts.find((a) => a.kind === "sat-mock");
  const lastRw = attempts.find((a) => a.satSections?.rw)?.satSections?.rw;
  const lastMath = attempts.find((a) => a.satSections?.math)?.satSections?.math;
  const daysLeft = profile.examDate && now ? Math.ceil((new Date(profile.examDate).getTime() - now) / 86400000) : null;

  const stats: Record<string, { c: number; t: number }> = {};
  for (const a of attempts)
    for (const [d, v] of Object.entries(a.byType ?? {})) {
      stats[d] ??= { c: 0, t: 0 };
      stats[d].c += v.correct;
      stats[d].t += v.total;
    }
  const domains = Object.entries(stats)
    .map(([d, v]) => ({ d, pct: v.c / v.t, ...v }))
    .sort((a, b) => a.pct - b.pct);

  const sections = [
    { href: "/sat/rw", label: "Reading & Writing", icon: BookOpen, tint: "bg-brand-500/15 text-brand-700", score: lastRw, sub: `${data.drills.filter((d) => d.section === "rw").length} ko'nikma · 2 modul` },
    { href: "/sat/math", label: "Math", icon: Sigma, tint: "bg-red-500/15 text-red-700", score: lastMath, sub: `${data.drills.filter((d) => d.section === "math").length} ko'nikma · 2 modul` },
    { href: "/sat/mock", label: "To'liq mock", icon: Timer, tint: "bg-amber-500/25 text-amber-800", score: lastMock?.satScore, sub: "98 savol · 2 soat 14 daqiqa" },
  ];

  return (
    <Container>
      <div className="glass-dark relative mb-6 overflow-hidden rounded-[2rem] p-8 sm:p-10">
        <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-brand-500/40 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 right-40 h-64 w-64 rounded-full bg-red-500/35 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 -left-10 h-56 w-56 rounded-full bg-amber-500/25 blur-3xl" />
        <div className="relative grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <div className="eyebrow text-white/60">Digital SAT</div>
            <h1 className="mt-3 text-4xl leading-[1.05] sm:text-6xl">
              {lastMock?.satScore ? (
                <>Oxirgi natija: <span className="italic text-amber-300">{lastMock.satScore}</span></>
              ) : (
                <>Birinchi mock — darajangizni ko&apos;rsatadi</>
              )}
            </h1>
            <div className="mt-6 flex flex-wrap gap-2.5 text-sm">
              <label className="flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 backdrop-blur">
                <Target className="h-4 w-4" /> Maqsad:
                <select value={profile.target} onChange={(e) => setProfile({ ...profile, target: Number(e.target.value) })} className="bg-transparent font-semibold outline-none [&>option]:text-ink-900">
                  {[1000, 1100, 1200, 1300, 1400, 1450, 1500, 1550, 1600].map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </label>
              <label className="flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 backdrop-blur">
                <CalendarDays className="h-4 w-4" /> Imtihon:
                <input type="date" value={profile.examDate} onChange={(e) => setProfile({ ...profile, examDate: e.target.value })} className="bg-transparent font-medium outline-none [color-scheme:dark]" />
              </label>
              {daysLeft !== null && daysLeft >= 0 && <span className="rounded-full bg-amber-400 px-4 py-2 font-semibold text-ink-900">{daysLeft} kun qoldi</span>}
            </div>
          </div>
          {lastMock?.satScore ? (
            <div className="w-full lg:w-80">
              <div className="mb-1.5 flex justify-between text-xs text-white/60">
                <span>400</span>
                <span>Maqsad {profile.target}</span>
                <span>1600</span>
              </div>
              <div className="relative h-2 rounded-full bg-white/15">
                <div className="h-full rounded-full bg-amber-400" style={{ width: `${((lastMock.satScore - 400) / 1200) * 100}%` }} />
                <div className="absolute -top-1 h-4 w-0.5 bg-white" style={{ left: `${((profile.target - 400) / 1200) * 100}%` }} />
              </div>
            </div>
          ) : (
            <Link href="/sat/mock" className="btn bg-white text-ink-900 hover:bg-white/90">
              Mock testni boshlash <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </div>
      </div>

      <div className="mb-8 grid gap-4 md:grid-cols-3">
        {sections.map((s) => (
          <Link key={s.href} href={s.href} className="card group p-6 transition hover:-translate-y-0.5 hover:bg-white/75">
            <div className="flex items-start justify-between">
              <div className={cn("grid h-12 w-12 place-items-center rounded-full", s.tint)}>
                <s.icon className="h-5 w-5" />
              </div>
              <div className="text-right">
                <div className="font-display text-4xl tabular-nums">{s.score ?? "—"}</div>
                <div className="text-[11px] text-ink-500">oxirgi ball</div>
              </div>
            </div>
            <div className="mt-5 font-display text-2xl">{s.label}</div>
            <div className="flex items-center justify-between text-sm text-ink-500">
              <span>{s.sub}</span>
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </div>
          </Link>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card p-7">
          <h2 className="text-2xl">Yo&apos;nalishlar bo&apos;yicha natija</h2>
          <p className="mb-5 text-sm text-ink-500">Eng zaif yo&apos;nalish yuqorida turadi</p>
          {domains.length === 0 ? (
            <div className="py-8 text-center text-sm text-ink-500">Mashq bajarganingizdan so&apos;ng shu yerda tahlil paydo bo&apos;ladi.</div>
          ) : (
            <div className="space-y-4">
              {domains.map((w) => (
                <div key={w.d} className="text-sm">
                  <div className="flex justify-between">
                    <span>{SAT_DOMAIN_LABELS[w.d] ?? w.d}</span>
                    <span className="font-semibold">{Math.round(w.pct * 100)}%</span>
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-ink-900/10">
                    <div className={cn("h-full rounded-full", w.pct >= 0.75 ? "bg-emerald-500" : w.pct >= 0.5 ? "bg-amber-500" : "bg-red-500")} style={{ width: `${w.pct * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="card p-7">
          <h2 className="mb-5 text-2xl">So&apos;nggi faoliyat</h2>
          {attempts.length === 0 ? (
            <div className="py-8 text-center text-sm text-ink-500">Hali mashq bajarilmagan. Yuqoridagi bo&apos;limlardan birini tanlang.</div>
          ) : (
            <div className="divide-y divide-ink-900/10">
              {attempts.slice(0, 7).map((a) => (
                <div key={a.id} className="flex items-center gap-3 py-3 text-sm">
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-medium">{a.title}</div>
                    <div className="text-xs text-ink-500">{KIND[a.kind]} · {new Date(a.at).toLocaleDateString("uz-UZ")}</div>
                  </div>
                  <span className="chip bg-ink-900/[0.07] text-ink-800">{a.satScore ?? `${a.score}/${a.total}`}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Container>
  );
}
