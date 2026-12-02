"use client";
// Xavfsiz tekshiruv: to'g'ri javoblar brauzerga yuborilmaydi. Javoblar serverga (Supabase "grade" funksiyasi)
// jo'natiladi; u tekshirib, shundan keyingina to'g'ri javob, izoh va dalilni qaytaradi.
import type { Question } from "@/content/types";
import type { RunnerPart } from "@/components/runner/types";
import { supabase } from "./account";
import { SUPABASE_KEY, SUPABASE_URL } from "./supabase-config";

export interface GradeResult {
  ref: string;
  k: string;
  ok: boolean;
  /** Qabul qilinadigan to'g'ri javob(lar) */
  a: string[];
  ex: string;
  ev: string;
}
export interface GradeFinal {
  refId: string;
  kind: string;
  title: string;
  mode: "exam" | "practice";
  durationSec?: number;
}

/** Xato bo'lsa — o'quvchiga ko'rsatiladigan o'zbekcha matn bilan Error tashlaydi. */
export async function gradeRemote(items: { ref: string; k: string; v: string }[], final?: GradeFinal): Promise<GradeResult[]> {
  const { data } = await supabase().auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new Error("Sessiya muddati tugagan. Sahifani yangilab, qayta kiring — javoblaringiz saqlanib turadi.");
  let res: Response;
  try {
    res = await fetch(`${SUPABASE_URL}/functions/v1/grade`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}`, apikey: SUPABASE_KEY },
      body: JSON.stringify({ items, final }),
    });
  } catch {
    throw new Error("Internet bilan aloqa yo'q. Javoblaringiz saqlanib turibdi — aloqa tiklangach qayta urinib ko'ring.");
  }
  if (res.status === 401) throw new Error("Sessiya muddati tugagan. Sahifani yangilab, qayta kiring — javoblaringiz saqlanib turadi.");
  if (res.status === 403) throw new Error("Bu test hali e'lon qilinmagan.");
  if (!res.ok) throw new Error("Javoblarni tekshirib bo'lmadi. Birozdan so'ng qayta urinib ko'ring.");
  const j = (await res.json()) as { results?: GradeResult[] };
  if (!Array.isArray(j.results)) throw new Error("Javoblarni tekshirib bo'lmadi. Birozdan so'ng qayta urinib ko'ring.");
  return j.results;
}

/** Serverga yuboriladigan ro'yxat: faqat kaliti bor (yopiq) savollar */
export const gradeItems = (questions: Question[], answers: Record<string, string>) =>
  questions.filter((q) => q.gk).map((q) => ({ ref: q.gk!.ref, k: q.gk!.k, v: answers[q.id] ?? "" }));

/** Serverdan kelgan javob, izoh va dalilni savollarga joylaydi (shundan keyin natija va tahlil odatdagidek ishlaydi). */
export function hydrateParts(parts: RunnerPart[], results: GradeResult[]): RunnerPart[] {
  const by = new Map(results.map((r) => [`${r.ref}|${r.k}`, r]));
  return parts.map((p) => ({
    ...p,
    groups: p.groups.map((g) => ({
      ...g,
      questions: g.questions.map((q) => {
        const r = q.gk ? by.get(`${q.gk.ref}|${q.gk.k}`) : undefined;
        return r ? { ...q, answer: r.a, explanation: r.ex, evidence: r.ev } : q;
      }),
    })),
  }));
}

// ---------- SAT ----------
import type { SatModule, SatQuestion } from "@/content/sat/types";

/** Test yopiqmi: hamma savolda kalit bor va javoblar bo'sh */
export const satIsSecure = (modules: SatModule[]) => {
  const qs = modules.flatMap((m) => m.questions);
  return qs.length > 0 && qs.every((q) => q.gk && q.answer.every((a) => !a));
};
export const satGradeItems = (questions: SatQuestion[], answers: Record<string, string>) =>
  questions.filter((q) => q.gk).map((q) => ({ ref: q.gk!.ref, k: q.gk!.k, v: answers[q.id] ?? "" }));

export function hydrateSat(modules: SatModule[], results: GradeResult[]): SatModule[] {
  const by = new Map(results.map((r) => [`${r.ref}|${r.k}`, r]));
  return modules.map((m) => ({
    ...m,
    questions: m.questions.map((q) => {
      const r = q.gk ? by.get(`${q.gk.ref}|${q.gk.k}`) : undefined;
      return r ? { ...q, answer: r.a, explanation: r.ex, ...(r.ev ? { evidence: r.ev } : {}) } : q;
    }),
  }));
}
