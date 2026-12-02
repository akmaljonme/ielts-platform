"use client";
// Saqlangan savollar, ularga yozilgan izohlar va to'plamlar. Hisob bilan sinxronlanadi (lib/storage -> lib/account).
import { readStore, useStore, writeStore } from "./storage";

export interface SavedQ {
  /** Takrorlanmas kalit: xatolar daftaridan — "urinish:savol", test tahlilidan — "sat:<savol id>" */
  key: string;
  exam: "ielts" | "sat";
  type: string;
  prompt: string;
  yours?: string;
  correct: string;
  /** Qaysi testdan */
  title: string;
  at: number;
  note: string;
  /** To'plam id lari */
  collections: string[];
}
export interface Collection { id: string; name: string; at: number }

const MAX = 400;
export const useSaved = () => useStore<SavedQ[]>("saved", []);
export const useCollections = () => useStore<Collection[]>("collections", []);

/** Saqlaydi yoki (allaqachon saqlangan bo'lsa) olib tashlaydi. Yangi holatni qaytaradi: saqlandimi. */
export function toggleSaved(q: Omit<SavedQ, "at" | "note" | "collections">): boolean {
  const list = readStore<SavedQ[]>("saved", []);
  if (list.some((x) => x.key === q.key)) {
    writeStore("saved", list.filter((x) => x.key !== q.key));
    return false;
  }
  writeStore("saved", [{ ...q, prompt: q.prompt.slice(0, 600), correct: q.correct.slice(0, 200), yours: q.yours?.slice(0, 120), at: Date.now(), note: "", collections: [] }, ...list].slice(0, MAX));
  return true;
}
export function patchSaved(key: string, patch: Partial<Pick<SavedQ, "note" | "collections">>) {
  writeStore("saved", readStore<SavedQ[]>("saved", []).map((x) => (x.key === key ? { ...x, ...patch } : x)));
}
export function removeCollection(id: string) {
  writeStore("collections", readStore<Collection[]>("collections", []).filter((c) => c.id !== id));
  writeStore("saved", readStore<SavedQ[]>("saved", []).map((x) => (x.collections.includes(id) ? { ...x, collections: x.collections.filter((c) => c !== id) } : x)));
}
