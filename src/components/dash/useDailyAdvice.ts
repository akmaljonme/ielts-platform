"use client";
import { useEffect, useState } from "react";
import { aiFetch, useUser } from "@/lib/account";
import { useStore } from "@/lib/storage";

export interface DailyPayload {
  exam: "ielts" | "sat";
  target: string;
  current: string;
  daysLeft: number | null;
  byType: { type: string; correct: number; total: number }[];
  recent: { title: string; result: string; daysAgo: number }[];
}
export interface DailyAdvice {
  headline: string;
  why: string;
  steps: { title: string; detail: string; area: string }[];
  tip: string;
}
/** AI aytgan yo'nalish -> saytdagi sahifa */
export const AREA_HREF: Record<string, string> = {
  reading: "/reading", listening: "/listening", writing: "/writing", speaking: "/speaking", vocab: "/vocab", videos: "/videos", mock: "/mocks",
  "sat-rw": "/sat/rw", "sat-math": "/sat/math", "sat-mock": "/sat/mock",
};

/**
 * Kunlik AI yo'l-yo'riq: kuniga bir marta, o'quvchining natijalari asosida olinadi va
 * shu kun davomida saqlanadi. Hisobga kirmagan yoki hali natijasi yo'q bo'lsa — null.
 */
export function useDailyAdvice(payload: DailyPayload | null, today: string) {
  const user = useUser();
  const exam = payload?.exam ?? "ielts";
  const [saved, setSaved] = useStore<{ date: string; data: DailyAdvice | null }>(`ai-daily:${exam}`, { date: "", data: null });
  const [loading, setLoading] = useState(false);
  // Bugun allaqachon so'ralgan bo'lsa (xato bilan bo'lsa ham) qayta so'ramaymiz.
  const fresh = saved.date === today;
  const need = Boolean(user && payload && today && !fresh);
  const body = need ? JSON.stringify(payload) : "";

  useEffect(() => {
    if (!body) return;
    let on = true;
    void Promise.resolve()
      .then(() => {
        if (on) setLoading(true);
        return aiFetch("/api/ai/daily", JSON.parse(body));
      })
      .then(async (res) => {
        const j = res.ok ? ((await res.json()) as DailyAdvice) : null;
        // Xato bo'lsa ham bugun qayta so'ramaymiz — limitni bekorga sarflamaslik uchun
        if (on) setSaved({ date: today, data: j });
      })
      .catch(() => {})
      .finally(() => on && setLoading(false));
    return () => {
      on = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [body, today]);

  return { advice: fresh ? saved.data : null, loading };
}
