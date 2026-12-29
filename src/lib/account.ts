"use client";
// Hisob (Supabase Auth) va brauzerdagi ma'lumotni bulut bilan sinxronlash.
// Mehmon rejimi saqlanadi: kirmagan o'quvchi ma'lumoti faqat brauzerda turadi.
import { useSyncExternalStore } from "react";
import { createClient, type SupabaseClient, type User } from "@supabase/supabase-js";
import { SUPABASE_KEY, SUPABASE_URL } from "./supabase-config";
import { clearDrafts } from "./exam-draft";
import { clearAll, localKeys, readStore, setWriteHook, writeStore, type Attempt, type SavedWord } from "./storage";

let client: SupabaseClient | null = null;
export function supabase() {
  client ??= createClient(SUPABASE_URL, SUPABASE_KEY);
  return client;
}

// ---------- Foydalanuvchi holati ----------

/** undefined = hali aniqlanmagan, null = kirmagan */
let user: User | null | undefined;
const listeners = new Set<() => void>();
let started = false;

function start() {
  if (started) return;
  started = true;
  supabase().auth.onAuthStateChange((event, session) => {
    const prev = user;
    user = session?.user ?? null;
    listeners.forEach((l) => l());
    // Supabase bu callback ichida o'z so'rovlarini kutishni taqiqlaydi — keyinga qoldiramiz.
    if (user && user.id !== prev?.id) setTimeout(() => void pull(), 0);
    if (event === "SIGNED_OUT") {
      synced = null;
      // Yuborilmay qolgan yozuvlar keyingi kirgan odamning hisobiga tushib qolmasin
      pending.clear();
      if (timer) clearTimeout(timer);
      timer = null;
      clearAll();
      clearDrafts();
    }
  });
}

function subscribe(cb: () => void) {
  start();
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

export function useUser() {
  return useSyncExternalStore(
    subscribe,
    () => user,
    () => undefined,
  );
}

export async function signOut() {
  // Saqlanmagan natija yo'qolmasligi uchun: birinchi urinish o'tmasa, yana bir marta
  await flush();
  if (pending.size) await flush();
  await supabase().auth.signOut();
}

/** AI yo'llariga so'rov: kirgan bo'lsa, hisob tokenini qo'shadi. */
export async function aiFetch(url: string, body: unknown, signal?: AbortSignal) {
  start();
  const { data } = await supabase().auth.getSession();
  const token = data.session?.access_token;
  return fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: JSON.stringify(body),
    signal,
  });
}

// ---------- Sinxronlash ----------

let synced: string | null = null;
const pending = new Map<string, unknown>();
let timer: ReturnType<typeof setTimeout> | null = null;

function mergeAttempts(a: Attempt[], b: Attempt[]) {
  const map = new Map<string, Attempt>();
  for (const x of [...a, ...b]) if (x?.id && !map.has(x.id)) map.set(x.id, x);
  return [...map.values()].sort((x, y) => y.at - x.at).slice(0, 500);
}

function mergeWords(a: SavedWord[], b: SavedWord[]) {
  const map = new Map<string, SavedWord>();
  for (const x of [...a, ...b]) {
    if (!x?.word) continue;
    const k = x.word.toLowerCase();
    const old = map.get(k);
    if (!old || x.level > old.level) map.set(k, x);
  }
  return [...map.values()].sort((x, y) => y.addedAt - x.addedAt);
}

/** Kirgandan so'ng: bulutdagi va brauzerdagi ma'lumotni birlashtiradi. */
async function pull() {
  const u = user;
  if (!u || synced === u.id) return;
  synced = u.id;
  const { data, error } = await supabase().from("user_state").select("key,value");
  if (error) {
    synced = null;
    return;
  }
  const remote = new Map<string, unknown>(data.map((r) => [r.key as string, r.value]));
  const local = localKeys();
  for (const [key, value] of remote) {
    if (key === "attempts") {
      const merged = mergeAttempts(readStore<Attempt[]>(key, []), (value as Attempt[]) ?? []);
      writeStore(key, merged, true);
      if (merged.length !== ((value as Attempt[]) ?? []).length) pending.set(key, merged);
    } else if (key === "vocab") {
      const merged = mergeWords(readStore<SavedWord[]>(key, []), (value as SavedWord[]) ?? []);
      writeStore(key, merged, true);
      if (merged.length !== ((value as SavedWord[]) ?? []).length) pending.set(key, merged);
    } else {
      writeStore(key, value, true);
      // Bulutda bor sozlama (profil, maqsad, kurs) ustun: yuklanish paytida brauzerda yozilgan
      // standart qiymatlar uni bosib ketmasin
      pending.delete(key);
    }
  }
  // Mehmon sifatida to'plangan, bulutda hali yo'q ma'lumot
  for (const key of local) if (!remote.has(key)) pending.set(key, readStore<unknown>(key, null));
  await flush();
}

export async function flush() {
  if (timer) clearTimeout(timer);
  timer = null;
  const u = user;
  if (!u || !pending.size) return;
  // Natijalar va lug'at ro'yxat bo'lgani uchun: yuborishdan oldin bulutdagi nusxa bilan birlashtiriladi.
  // Aks holda ikki qurilmada ishlaganda oxirgi yozgan qurilma ikkinchisining natijalarini o'chirib yuborardi.
  const lists = [...pending.keys()].filter((k) => k === "attempts" || k === "vocab");
  if (lists.length) {
    const { data } = await supabase().from("user_state").select("key,value").in("key", lists);
    for (const r of data ?? []) {
      if (!pending.has(r.key as string)) continue;
      if (r.key === "attempts") {
        const merged = mergeAttempts(pending.get("attempts") as Attempt[], (r.value as Attempt[]) ?? []);
        pending.set("attempts", merged);
        writeStore("attempts", merged, true);
      } else {
        const merged = mergeWords(pending.get("vocab") as SavedWord[], (r.value as SavedWord[]) ?? []);
        pending.set("vocab", merged);
        writeStore("vocab", merged, true);
      }
    }
  }
  if (user?.id !== u.id) return;
  const rows = [...pending].map(([key, value]) => ({ user_id: u.id, key, value, updated_at: new Date().toISOString() }));
  pending.clear();
  const { error } = await supabase().from("user_state").upsert(rows);
  if (error) for (const r of rows) if (!pending.has(r.key)) pending.set(r.key, r.value);
}

/** Bulutdagi barcha ma'lumotni o'chirish (profildagi "Tozalash"). */
export async function clearRemote() {
  pending.clear();
  if (user) await supabase().from("user_state").delete().eq("user_id", user.id);
}

setWriteHook((key, value) => {
  if (!user) return;
  pending.set(key, value);
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => void flush(), 1200);
});

if (typeof window !== "undefined") {
  window.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") void flush();
    else {
      // Sahifaga qaytilganda boshqa qurilmada saqlangan ma'lumot qayta olinadi
      synced = null;
      void flush().then(pull);
    }
  });
}
