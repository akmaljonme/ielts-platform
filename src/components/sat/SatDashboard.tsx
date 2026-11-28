"use client";
import { useAttempts, useSatProfile, useSavedWords } from "@/lib/storage";
import { accuracyByType, doneToday, forExam } from "@/lib/progress";
import { SAT_DOMAIN_LABELS } from "../skills";
import { useNow } from "../useNow";
import { SimpleDash } from "../dash/Simple";
import type { PlanTask } from "../dash/blocks";

const MATH_DOMAINS = new Set(["algebra", "advanced-math", "data-analysis", "geometry-trig"]);

export function SatDashboard() {
  const [profile] = useSatProfile();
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

  const first = tasks.find((t) => !t.auto) ?? tasks[0];

  return (
    <SimpleDash
      exam="sat"
      eyebrow="Digital SAT"
      name=""
      score={lastMock?.satScore ? String(lastMock.satScore) : null}
      scoreLabel="Oxirgi mock"
      facts={[`Maqsad ${profile.target}`, ...(daysLeft !== null && daysLeft >= 0 ? [`Imtihongacha ${daysLeft} kun`] : [])]}
      cta={lastMock ? { href: first.href, label: "Davom etish" } : { href: "/sat/mock", label: "Mock testni boshlash" }}
      items={[
        { href: "/sat/rw", label: "Reading & Writing", value: lastRw ? String(lastRw) : "—", dot: "bg-brand-500" },
        { href: "/sat/math", label: "Math", value: lastMath ? String(lastMath) : "—", dot: "bg-red-500" },
        { href: "/sat/mock", label: "To'liq mock", value: lastMock?.satScore ? String(lastMock.satScore) : "—", dot: "bg-amber-500" },
      ]}
      tasks={tasks}
      now={now}
    />
  );
}
