"use client";
import { useAttempts, useProfile, useSatProfile, useSavedWords } from "@/lib/storage";
import { accuracyByType, doneToday, forExam, streak } from "@/lib/progress";
import { SAT_DOMAIN_LABELS } from "../skills";
import { useNow } from "../useNow";
import { SimpleDash } from "../dash/Simple";
import type { PlanTask } from "../dash/blocks";
import { daysUntil } from "@/lib/utils";

const MATH_DOMAINS = new Set(["algebra", "advanced-math", "data-analysis", "geometry-trig"]);

export function SatDashboard() {
  const [profile] = useSatProfile();
  const [ielts] = useProfile();
  const [all] = useAttempts();
  const [words] = useSavedWords();
  const now = useNow();
  const attempts = forExam(all, "sat");
  const lastMock = attempts.find((a) => a.kind === "sat-mock" && a.satScore);
  const daysLeft = profile.examDate && now ? daysUntil(profile.examDate, now) : null;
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

  const lastRw = attempts.find((a) => a.satSections?.rw)?.satSections?.rw ?? null;
  const lastMath = attempts.find((a) => a.satSections?.math)?.satSections?.math ?? null;
  const total = lastMock?.satScore ?? null;
  const gap = total === null ? null : Math.max(profile.target - total, 0);

  return (
    <SimpleDash
      exam="sat"
      name={ielts.name.trim()}
      score={total === null ? null : String(total)}
      scoreHelp={
        total === null
          ? "Hali ball yo'q. To'liq mock yechsangiz, darajangiz shu yerda chiqadi. SAT'da umumiy ball 400 dan 1600 gacha."
          : "Oxirgi to'liq mock testingiz natijasi. SAT'da umumiy ball 400 dan 1600 gacha: ikki bo'lim, har biri 200–800."
      }
      target={String(profile.target)}
      gap={gap === null ? null : gap > 0 ? `Yana ${gap} ball kerak` : "Maqsadga yetdingiz"}
      progress={total === null ? 0 : Math.min((total - 400) / Math.max(profile.target - 400, 1), 1)}
      daysLeft={daysLeft}
      items={[
        { href: "/sat/rw", label: "Reading & Writing", value: lastRw ? String(lastRw) : null, hint: lastRw ? "Oxirgi natijangiz, 200–800 oralig'ida." : "Hali natija yo'q. Modul yoki mock yechsangiz, ball chiqadi.", block: "bg-brand-500 text-white", image: "/brand/icons/sat-rw.webp" },
        { href: "/sat/math", label: "Math", value: lastMath ? String(lastMath) : null, hint: lastMath ? "Oxirgi natijangiz, 200–800 oralig'ida." : "Hali natija yo'q. Modul yoki mock yechsangiz, ball chiqadi.", block: "bg-red-500 text-ink-900", image: "/brand/icons/sat-math.webp" },
        { href: "/sat/mock", label: "To'liq mock", value: total === null ? null : String(total), hint: total === null ? "Haqiqiy imtihondek to'liq test: 98 savol, 2 soat 14 daqiqa." : "Ikki bo'lim yig'indisi. Qayta yechib, o'sishni ko'ring.", block: "bg-ink-900 text-white", image: "/brand/icons/mock.webp" },
      ]}
      itemsHelp="SAT ikki bo'limdan iborat: Reading & Writing va Math. Raqam — oxirgi natijangiz. Blokni bossangiz, mashqlarga o'tasiz."
      tasks={
        total === null
          ? [{ id: "first", title: "Birinchi mock testni yeching", sub: "To'liq mock — hozirgi darajangizni ko'rsatadi", href: "/sat/mock" }, ...tasks.slice(0, 2)]
          : tasks
      }
      now={now}
      streakDays={now ? streak(all, now) : 0}
      coach={
        attempts.length && now
          ? {
              exam: "sat", target: String(profile.target), current: total === null ? "" : String(total), daysLeft,
              byType: accuracyByType(attempts).slice(0, 20).map((w) => ({ type: SAT_DOMAIN_LABELS[w.type] ?? w.type, correct: w.correct, total: w.total })),
              recent: attempts.slice(0, 10).map((a) => ({ title: a.title.slice(0, 160), result: a.satScore ? String(a.satScore) : `${a.score ?? 0}/${a.total ?? 0}`, daysAgo: Math.max(0, Math.floor((now - a.at) / 86400000)) })),
            }
          : null
      }
    />
  );
}
