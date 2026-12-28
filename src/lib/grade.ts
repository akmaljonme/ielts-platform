"use client";
// Xavfsiz tekshiruv: to'g'ri javoblar brauzerga yuborilmaydi. Javoblar serverga (Supabase "grade" funksiyasi)
// jo'natiladi; u tekshirib, shundan keyingina to'g'ri javob, izoh va dalilni qaytaradi.
import type { Question, ScriptLine } from "@/content/types";
import type { RunnerPart } from "@/components/runner/types";
import { supabase } from "./account";
import { scriptLines } from "./custom";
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
export interface GradeItem {
  ref: string;
  k: string;
  v: string;
  /** "Ishonchim komil" belgisi (mashq rejimi) */
  s?: boolean;
  /** Savol matni (xatolar daftari uchun) */
  p?: string;
  /** Javob variantlari (takrorlashda ko'rsatish uchun) */
  o?: { value: string; label: string }[];
}

export const gradeRemote = async (items: GradeItem[], final?: GradeFinal): Promise<GradeResult[]> => (await gradeFull(items, final)).results;

/** Listening skriptlari: test nomi (ref) -> replikalar ro'yxati yoki "Speaker: matn" ko'rinishidagi matn */
export type GradeScripts = Record<string, ScriptLine[] | string>;

export async function gradeFull(items: GradeItem[], final?: GradeFinal, skill?: string): Promise<{ results: GradeResult[]; scripts: GradeScripts }> {
  const { data } = await supabase().auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new Error("Sessiya muddati tugagan. Sahifani yangilab, qayta kiring — javoblaringiz saqlanib turadi.");
  let res: Response;
  try {
    res = await fetch(`${SUPABASE_URL}/functions/v1/grade`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}`, apikey: SUPABASE_KEY },
      body: JSON.stringify({ items: items.map(({ ref, k, v, s, p }) => ({ ref, k, v, s, p })), final, skill }),
    });
  } catch {
    throw new Error("Internet bilan aloqa yo'q. Javoblaringiz saqlanib turibdi — aloqa tiklangach qayta urinib ko'ring.");
  }
  if (res.status === 401) throw new Error("Sessiya muddati tugagan. Sahifani yangilab, qayta kiring — javoblaringiz saqlanib turadi.");
  if (res.status === 403) throw new Error("Bu test hali e'lon qilinmagan.");
  if (!res.ok) throw new Error("Javoblarni tekshirib bo'lmadi. Birozdan so'ng qayta urinib ko'ring.");
  const j = (await res.json()) as { results?: GradeResult[]; scripts?: GradeScripts };
  if (!Array.isArray(j.results)) throw new Error("Javoblarni tekshirib bo'lmadi. Birozdan so'ng qayta urinib ko'ring.");
  if (skill === "reading" || skill === "listening") {
    // Xatolar daftariga variantlar va mashq manzilini biriktirish (takrorlash uchun). Natijani kutmaymiz.
    const path = window.location.pathname + (window.location.pathname === "/custom" ? window.location.search : "");
    void supabase()
      .rpc("attach_mistake_context", { p_items: items.filter((i) => i.v.trim()).map((i) => ({ ref: i.ref, k: i.k, o: i.o ?? null, path })) })
      .then(({ error }) => error && console.warn("attach_mistake_context", error.message));
  }
  return { results: j.results, scripts: j.scripts ?? {} };
}

/** Serverga yuboriladigan ro'yxat: faqat kaliti bor (yopiq) savollar */
export const gradeItems = (questions: Question[], answers: Record<string, string>, sure: Record<string, boolean> = {}): GradeItem[] =>
  questions.filter((q) => q.gk).map((q) => ({ ref: q.gk!.ref, k: q.gk!.k, v: answers[q.id] ?? "", s: sure[q.id], p: q.prompt, o: q.options }));

const toLines = (s: ScriptLine[] | string | undefined): ScriptLine[] =>
  Array.isArray(s) ? s.filter((l) => l && typeof l.text === "string").map((l) => ({ speaker: String(l.speaker ?? "Speaker"), text: l.text })) : typeof s === "string" ? scriptLines(s) : [];

/** Serverdan kelgan javob, izoh va dalilni savollarga joylaydi (shundan keyin natija va tahlil odatdagidek ishlaydi). */
export function hydrateParts(parts: RunnerPart[], results: GradeResult[], scripts: GradeScripts = {}): RunnerPart[] {
  const by = new Map(results.map((r) => [`${r.ref}|${r.k}`, r]));
  return parts.map((p) => ({
    ...p,
    ...(p.listening && !p.listening.script.length ? { listening: { ...p.listening, script: toLines(scripts[p.groups[0]?.questions[0]?.gk?.ref ?? ""]) } } : {}),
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
