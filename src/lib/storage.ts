"use client";
// Brauzerdagi (localStorage) oddiy reaktiv saqlash. Hisobga kirilganda
// lib/account.ts shu yozuvlarni bulut (Supabase) bilan sinxronlaydi.
import { useCallback, useSyncExternalStore } from "react";

const PREFIX = "bandup:";
const listeners = new Set<() => void>();
const cache = new Map<string, unknown>();

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  if (cache.has(key)) return cache.get(key) as T;
  try {
    const raw = window.localStorage.getItem(PREFIX + key);
    const v = raw ? (JSON.parse(raw) as T) : fallback;
    cache.set(key, v);
    return v;
  } catch {
    return fallback;
  }
}

let writeHook: ((key: string, value: unknown) => void) | null = null;
/** Har bir yozuvdan xabardor bo'lish (bulut bilan sinxronlash uchun). */
export function setWriteHook(fn: typeof writeHook) {
  writeHook = fn;
}

/** `silent` — bulutdan kelgan qiymat: qayta bulutga yuborilmaydi. */
export function writeStore<T>(key: string, value: T, silent = false) {
  cache.set(key, value);
  try {
    window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {}
  listeners.forEach((l) => l());
  if (!silent) writeHook?.(key, value);
}

/** Brauzerda saqlangan barcha kalitlar (prefikssiz). */
export function localKeys() {
  return Object.keys(window.localStorage).filter((k) => k.startsWith(PREFIX)).map((k) => k.slice(PREFIX.length));
}

export function readStore<T>(key: string, fallback: T): T {
  return read(key, fallback);
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key?.startsWith(PREFIX)) {
      cache.delete(e.key.slice(PREFIX.length));
      cb();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

export function useStore<T>(key: string, fallback: T): [T, (v: T | ((prev: T) => T)) => void] {
  const value = useSyncExternalStore(
    subscribe,
    () => read(key, fallback),
    () => fallback,
  );
  const set = useCallback(
    (v: T | ((prev: T) => T)) => {
      const next = typeof v === "function" ? (v as (p: T) => T)(read(key, fallback)) : v;
      writeStore(key, next);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key],
  );
  return [value, set];
}

// ---------- Domen tiplari ----------

export interface SavedWord {
  word: string;
  pos?: string;
  definition: string;
  uz: string;
  example?: string;
  context?: string; // qaysi gapdan olingan
  source: string; // "Reading: The Silk Road" ...
  addedAt: number;
  /** Takrorlash: 0 = yangi, 1-4 = o'rganilmoqda, 5 = o'rganildi */
  level: number;
  nextReview: number;
}

export interface Attempt {
  id: string;
  kind: "reading-drill" | "reading-passage" | "reading-mock" | "listening-drill" | "listening-section" | "listening-mock" | "writing" | "speaking" | "sat-drill" | "sat-module" | "sat-mock";
  refId: string;
  title: string;
  mode?: "exam" | "practice";
  score?: number;
  total?: number;
  band?: number;
  /** SAT: umumiy ball (400–1600) yoki bo'lim balli (200–800) */
  satScore?: number;
  satSections?: { rw?: number; math?: number };
  at: number;
  /** Writing uchun: esse matni va baho */
  essay?: string;
  feedback?: unknown;
  /** Savol turi bo'yicha natija (zaif joylarni topish uchun) */
  byType?: Record<string, { correct: number; total: number }>;
  /** Testga sarflangan vaqt, soniyada (o'qish vaqti statistikasi uchun) */
  durationSec?: number;
  /** Xato qilingan savollar ("Xatolar daftari" uchun). Faqat oxirgi urinishlarda saqlanadi. */
  wrong?: WrongItem[];
}
export interface WrongItem {
  n: number;
  type: string;
  prompt: string;
  yours: string;
  correct: string;
}
/** Xatolar ro'yxati shuncha oxirgi urinishda saqlanadi (xotira to'lib ketmasligi uchun) */
const KEEP_WRONG = 60;

export function useAttempts() {
  return useStore<Attempt[]>("attempts", []);
}

export function useSavedWords() {
  return useStore<SavedWord[]>("vocab", []);
}

export function addAttempt(a: Omit<Attempt, "id" | "at">) {
  const list = readStore<Attempt[]>("attempts", []);
  // Daftarga faqat noto'g'ri javob berilgan savollar yoziladi (javobsiz qoldirilganlari emas)
  const wrong = a.wrong?.filter((w) => w.yours.trim()).slice(0, 40).map((w) => ({ ...w, prompt: w.prompt.slice(0, 220), yours: w.yours.slice(0, 80), correct: w.correct.slice(0, 120) }));
  const item = { ...a, wrong, id: crypto.randomUUID(), at: Date.now() };
  const next = [item, ...list].slice(0, 500);
  // Eski urinishlardan xatolar ro'yxati olib tashlanadi, ball va boshqa ma'lumot qoladi
  let withWrong = 0;
  writeStore("attempts", next.map((x) => (x.wrong && ++withWrong > KEEP_WRONG ? { ...x, wrong: undefined } : x)));
  return item.id;
}

/** Keyinroq kelgan natijani mavjud urinishga yozish (masalan, AI bahosi kechiksa). */
export function updateAttempt(id: string, patch: Partial<Omit<Attempt, "id" | "at">>) {
  const list = readStore<Attempt[]>("attempts", []);
  if (!list.some((a) => a.id === id)) return;
  writeStore("attempts", list.map((a) => (a.id === id ? { ...a, ...patch } : a)));
}

export function saveWord(w: Omit<SavedWord, "addedAt" | "level" | "nextReview">) {
  const list = readStore<SavedWord[]>("vocab", []);
  if (list.some((x) => x.word.toLowerCase() === w.word.toLowerCase())) return false;
  writeStore("vocab", [{ ...w, addedAt: Date.now(), level: 0, nextReview: Date.now() }, ...list]);
  return true;
}

/** Brauzerdagi barcha platforma ma'lumotini o'chirish (profil sahifasidagi "Tozalash"). */
export function clearAll() {
  for (const k of Object.keys(window.localStorage)) if (k.startsWith(PREFIX)) window.localStorage.removeItem(k);
  cache.clear();
  listeners.forEach((l) => l());
}

export interface Profile {
  name: string;
  target: number;
  examDate: string;
}
export interface SatProfile {
  target: number;
  examDate: string;
}
export const useProfile = () => useStore<Profile>("profile", { name: "", target: 7, examDate: "" });
export const useSatProfile = () => useStore<SatProfile>("sat-profile", { target: 1400, examDate: "" });
