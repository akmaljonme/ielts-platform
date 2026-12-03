"use client";
import { useAttempts, useProfile, useSatProfile, useSavedWords, useStore } from "@/lib/storage";
import { accuracyByType, doneToday, forExam, streak } from "@/lib/progress";
import { SAT_DOMAIN_LABELS } from "../skills";
import { useNow } from "../useNow";
import type { PlanTask } from "../dash/blocks";
import { daysUntil } from "@/lib/utils";

const MATH_DOMAINS = new Set(["algebra", "advanced-math", "data-analysis", "geometry-trig"]);

/** Mahalliy sana: "2026-12-02" */
export const dayKey = (ts: number) => {
  const d = new Date(ts);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

/** Kunlik sinov natijalari: kun -> bo'lim -> to'g'ri yechildimi */
export type DailyLog = Record<string, { math?: boolean; rw?: boolean }>;
export const useDailyLog = () => useStore<DailyLog>("sat-daily", {});

/** SAT kabineti uchun umumiy ma'lumot: ballar, bugungi vazifalar, ketma-ket kunlar, dinarlar (ochko). */
export function useSatData() {
  const [profile, setProfile] = useSatProfile();
  const [base] = useProfile();
  const [all] = useAttempts();
  const [words] = useSavedWords();
  const [daily] = useDailyLog();
  const now = useNow();
  const attempts = forExam(all, "sat");
  const mocks = attempts.filter((a) => a.kind === "sat-mock" && a.satScore);
  const lastMock = mocks[0] ?? null;
  const firstMock = mocks.at(-1) ?? null;
  const today = now ? dayKey(now) : "";
  const todayDaily = daily[today] ?? {};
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
    { id: "daily", title: "Daily Challenge: 2 ta qiyin savol", sub: "Bitta Math, bitta R&W — o'zingizni sinang", href: "/sat/daily", auto: todayDaily.math !== undefined && todayDaily.rw !== undefined },
    { id: "vocab", title: due > 0 ? `${due} ta so'zni takrorlang` : "Vocab: yangi so'zlar", sub: "Words in Context savollari uchun asos", href: "/vocab" },
    lastMock
      ? { id: "mistakes", title: "Xatolarni ko'rib chiqing", sub: "Saved & Mistakes — noto'g'ri javoblaringiz", href: "/mistakes" }
      : { id: "first", title: "Birinchi mock testni yeching", sub: "Hozirgi darajangizni ko'rsatadi", href: "/sat/mock", auto: false },
  ];

  // Dinar (ochko): har bir to'g'ri javob — 10, to'g'ri yechilgan kunlik sinov — 50
  const correct = attempts.reduce((n, a) => n + (a.score ?? 0), 0);
  const dailyWins = Object.values(daily).reduce((n, d) => n + (d.math ? 1 : 0) + (d.rw ? 1 : 0), 0);

  return {
    now, today, profile, setProfile, name: base.name.trim(), attempts, all,
    lastMock, firstMock, tasks, todayDaily,
    streakDays: now ? streak(all, now) : 0,
    points: correct * 10 + dailyWins * 50,
    daysLeft: profile.examDate && now ? daysUntil(profile.examDate, now) : null,
  };
}

/** Bugungi rejadagi belgilar: avtomatik bajarilganlar + qo'lda belgilanganlar (kun almashganda tozalanadi) */
export function usePlan(tasks: PlanTask[], now: number, key = "plan:sat") {
  const today = now ? new Date(now).toDateString() : "";
  const [plan, setPlan] = useStore<{ date: string; done: string[] }>(key, { date: "", done: [] });
  const manual = plan.date === today ? plan.done : [];
  const isDone = (t: PlanTask) => !!t.auto || manual.includes(t.id);
  const toggle = (id: string) => setPlan({ date: today, done: manual.includes(id) ? manual.filter((x) => x !== id) : [...manual, id] });
  return { isDone, toggle, doneCount: tasks.filter(isDone).length, nextTask: tasks.find((t) => !isDone(t)) };
}
