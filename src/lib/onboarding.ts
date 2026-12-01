"use client";
// Ro'yxatdan o'tgandan keyingi qisqa so'rovnoma: ism, familiya va qaysi kursni o'rganmoqchi.
// Javoblar hisobning user_metadata'sida saqlanadi (har qanday qurilmada bir xil) va
// brauzerdagi profilga (salomlashish, IELTS/SAT tanlovi) ko'chiriladi.
import type { User } from "@supabase/supabase-js";
import { supabase } from "./account";
import { readStore, writeStore, type Profile } from "./storage";

export type Course = "ielts" | "sat" | "both";
export const COURSES: { id: Course; title: string; sub: string }[] = [
  { id: "ielts", title: "IELTS", sub: "Academic · band 1–9" },
  { id: "sat", title: "SAT", sub: "Digital SAT · 400–1600" },
  { id: "both", title: "Ikkalasi", sub: "IELTS va SAT" },
];

export interface OnboardingAnswers {
  first: string;
  last: string;
  course: Course;
}

/** Bu sanadan oldin ochilgan hisoblardan qayta so'ralmaydi. */
const SINCE = "2026-12-01T00:00:00Z";

const meta = (u: User | null | undefined) => (u?.user_metadata ?? {}) as Record<string, unknown>;

export function needsOnboarding(u: User | null | undefined) {
  if (!u) return false;
  if (meta(u).onboarded) return false;
  return !u.created_at || u.created_at >= SINCE;
}

/** So'rovnomadan keyin Pro tariflari reklamasi hali ko'rsatilmaganmi. */
export const needsProPromo = (u: User | null | undefined) => Boolean(u && meta(u).onboarded && !meta(u).promo_seen);

/** Google'dan kelgan ism-familiyani oldindan to'ldirish uchun. */
export function guessName(u: User | null | undefined): { first: string; last: string } {
  const m = meta(u);
  const first = (m.first_name ?? m.given_name ?? "") as string;
  const last = (m.last_name ?? m.family_name ?? "") as string;
  if (first || last) return { first, last };
  const full = ((m.full_name ?? m.name ?? "") as string).trim().split(/\s+/);
  return { first: full[0] ?? "", last: full.slice(1).join(" ") };
}

export const metadataFor = (a: OnboardingAnswers) => {
  const first = a.first.trim();
  const last = a.last.trim();
  return { first_name: first, last_name: last, full_name: [first, last].filter(Boolean).join(" "), course: a.course, onboarded: true };
};

/** Javoblarni brauzerdagi profilga yozadi (salomlashish va IELTS/SAT menyusi shundan olinadi). */
export function seedLocal(first: string, course: Course) {
  const p = readStore<Profile>("profile", { name: "", target: 7, examDate: "" });
  writeStore("profile", { ...p, name: first.trim() });
  writeStore("exam", course === "sat" ? "sat" : "ielts");
}

/** Hisobda javoblar bor, lekin shu brauzerda hali yo'q bo'lsa (yangi qurilma, email tasdiqlangandan keyin) — ko'chiradi. */
export function syncFromMetadata(u: User | null | undefined) {
  const m = meta(u);
  if (!m.onboarded || !m.first_name) return;
  if (readStore<Profile>("profile", { name: "", target: 7, examDate: "" }).name) return;
  seedLocal(m.first_name as string, (m.course as Course) ?? "ielts");
}

/** Google orqali kirganlar uchun: javoblarni hisobga va profilga saqlaydi. */
export async function saveOnboarding(u: User, a: OnboardingAnswers) {
  const data = metadataFor(a);
  const db = supabase();
  const { error } = await db.auth.updateUser({ data });
  if (error) throw error;
  await db.from("profiles").update({ name: data.full_name }).eq("id", u.id);
  seedLocal(data.first_name, a.course);
}

export async function markPromoSeen() {
  await supabase().auth.updateUser({ data: { promo_seen: true } });
}
