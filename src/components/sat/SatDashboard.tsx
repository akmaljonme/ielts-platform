"use client";
import Link from "next/link";
import { ArrowUpRight, BookOpen, Sigma, Timer } from "lucide-react";
import type { SatHubData } from "@/content/sat";
import { useAttempts, useSatProfile, useSavedWords } from "@/lib/storage";
import { accuracyByType, achievements, doneToday, forExam } from "@/lib/progress";
import { cn } from "@/lib/utils";
import { Container } from "../AppShell";
import { SAT_DOMAIN_LABELS } from "../skills";
import { useNow } from "../useNow";
import { Sparkline } from "../ui/Charts";
import { Achievements, ActivityCard, DailyPlan, HeroScore, RecentList, WeakSpots, type PlanTask } from "../dash/blocks";

const KIND: Record<string, string> = { "sat-drill": "Ko'nikma mashqi", "sat-module": "Modul", "sat-mock": "To'liq mock" };
const MATH_DOMAINS = new Set(["algebra", "advanced-math", "data-analysis", "geometry-trig"]);

export function SatDashboard({ data }: { data: SatHubData }) {
  const [profile, setProfile] = useSatProfile();
  const [all] = useAttempts();
  const [words] = useSavedWords();
  const now = useNow();
  const attempts = forExam(all, "sat");
  const lastMock = attempts.find((a) => a.kind === "sat-mock" && a.satScore);
  const lastRw = attempts.find((a) => a.satSections?.rw)?.satSections?.rw ?? null;
  const lastMath = attempts.find((a) => a.satSections?.math)?.satSections?.math ?? null;
  const daysLeft = profile.examDate && now ? Math.ceil((new Date(profile.examDate).getTime() - now) / 86400000) : null;
  const weak = accuracyByType(attempts).filter((w) => w.total >= 3);
  const due = now ? words.filter((w) => w.level < 5 && w.nextReview <= now).length : 0;

  const isSection = (sec: "rw" | "math") => (a: (typeof attempts)[number]) => {
    const types = Object.keys(a.byType ?? {});
    return types.length > 0 && types.every((t) => MATH_DOMAINS.has(t) === (sec === "math"));
  };
  const series = (sec: "rw" | "math") => [...attempts.filter(isSection(sec))].reverse().map((a) => (a.score ?? 0) / (a.total ?? 1));

  const weakRw = weak.find((w) => !MATH_DOMAINS.has(w.type) && w.pct < 0.7);
  const weakMath = weak.find((w) => MATH_DOMAINS.has(w.type) && w.pct < 0.7);
  const tasks: PlanTask[] = [
    {
      id: "rw",
      title: weakRw ? `R&W: ${SAT_DOMAIN_LABELS[weakRw.type]}` : "Reading & Writing: bitta ko'nikma",
      sub: weakRw ? `Aniqligingiz ${Math.round(weakRw.pct * 100)}% — mustahkamlang` : "5 ta savol, strategiya bilan — 10 daqiqa",
      href: "/sat/rw",
      auto: doneToday(attempts, now, isSection("rw")),
    },
    {
      id: "math",
      title: weakMath ? `Math: ${SAT_DOMAIN_LABELS[weakMath.type]}` : "Math: bitta ko'nikma",
      sub: weakMath ? `Aniqligingiz ${Math.round(weakMath.pct * 100)}% — mustahkamlang` : "5 ta savol, yechimi bilan — 10 daqiqa",
      href: "/sat/math",
      auto: doneToday(attempts, now, isSection("math")),
    },
    { id: "vocab", title: due > 0 ? `${due} ta so'zni takrorlang` : "Lug'at: yangi so'zlar", sub: "Words in Context savollari uchun asos", href: "/vocab" },
  ];

  const sections = [
    { key: "rw", href: "/sat/rw", label: "Reading & Writing", icon: BookOpen, tint: "bg-brand-500/20 text-brand-600", color: "#41abf9", score: lastRw, sub: `${data.drills.filter((d) => d.section === "rw").length} ko'nikma · 2 modul`, values: series("rw") },
    { key: "math", href: "/sat/math", label: "Math", icon: Sigma, tint: "bg-red-500/20 text-red-600", color: "#ff7d66", score: lastMath, sub: `${data.drills.filter((d) => d.section === "math").length} ko'nikma · 2 modul`, values: series("math") },
    { key: "mock", href: "/sat/mock", label: "To'liq mock", icon: Timer, tint: "bg-amber-500/20 text-amber-600", color: "#f5c822", score: lastMock?.satScore ?? null, sub: "98 savol · 2 soat 14 daqiqa", values: [...attempts.filter((a) => a.satScore)].reverse().map((a) => a.satScore!) },
  ];

  return (
    <Container>
      <div className="stagger grid gap-4 *:min-w-0 lg:grid-cols-12">
        <HeroScore
          eyebrow="Digital SAT"
          headline={!lastMock?.satScore ? <>Birinchi mock darajangizni ko&apos;rsatadi</> : lastMock.satScore >= profile.target ? <>Maqsadga yetdingiz. Yuqoriroq qo&apos;yamizmi?</> : <>Maqsadgacha {profile.target - lastMock.satScore} ball qoldi</>}
          score={lastMock?.satScore ?? null}
          scoreLabel="oxirgi mock"
          format={(v) => String(Math.round(v))}
          min={400}
          max={1600}
          target={profile.target}
          targets={[1000, 1100, 1200, 1300, 1400, 1450, 1500, 1550, 1600]}
          onTarget={(target) => setProfile({ ...profile, target })}
          examDate={profile.examDate}
          onDate={(examDate) => setProfile({ ...profile, examDate })}
          daysLeft={daysLeft}
          cta={lastMock ? { href: "/progress", label: "O'sish grafigi" } : { href: "/sat/mock", label: "Mock testni boshlash" }}
          color="#1098f7"
        />
        <ActivityCard attempts={attempts} now={now} />

        {sections.map((s) => (
          <Link key={s.key} href={s.href} className="card group flex flex-col p-5 transition duration-300 hover:-translate-y-1 lg:col-span-4">
            <div className="flex items-center justify-between">
              <span className={cn("grid h-10 w-10 place-items-center rounded-2xl", s.tint)}>
                <s.icon className="h-[18px] w-[18px]" />
              </span>
              <ArrowUpRight className="h-4 w-4 text-ink-500 transition group-hover:rotate-45 group-hover:text-ink-900" />
            </div>
            <div className="mt-5 flex items-end justify-between gap-3">
              <div>
                <div className="text-lg font-semibold">{s.label}</div>
                <div className="text-xs text-ink-500">{s.sub}</div>
              </div>
              <div className="text-3xl font-semibold tracking-tighter tabular-nums">{s.score ?? "—"}</div>
            </div>
            <Sparkline values={s.values} color={s.color} className="mt-4" />
          </Link>
        ))}

        <DailyPlan exam="sat" tasks={tasks} now={now} className="lg:col-span-5" />
        <WeakSpots rows={weak} labels={SAT_DOMAIN_LABELS} href={(t) => (MATH_DOMAINS.has(t) ? "/sat/math#skills" : "/sat/rw#skills")} className="lg:col-span-4" />
        <Achievements items={achievements(all, words, now)} limit={3} className="lg:col-span-3" />
        <RecentList attempts={attempts} labelOf={(a) => KIND[a.kind] ?? a.kind} valueOf={(a) => String(a.satScore ?? `${a.score}/${a.total}`)} className="lg:col-span-12" />
      </div>
    </Container>
  );
}
