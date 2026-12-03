"use client";
import { useSyncExternalStore } from "react";
import { supabase } from "./account";
import { cleanSite, mergeSite, SITE_DEFAULTS, type SiteConfig } from "./site-config";

// Sozlamalar brauzerda keshlanadi (keyingi kirishda darhol to'g'ri nom va rang chiqadi) va fonda yangilanadi.
const KEY = "bandup-site";
let current: SiteConfig = SITE_DEFAULTS;
let loaded = false;
const listeners = new Set<() => void>();
const set = (c: SiteConfig) => {
  current = c;
  listeners.forEach((l) => l());
};

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) current = mergeSite(JSON.parse(raw));
  } catch {}
  void supabase().from("site_config").select("data").eq("id", 1).maybeSingle().then(({ data }) => {
    if (!data) return;
    const next = mergeSite(data.data);
    try {
      localStorage.setItem(KEY, JSON.stringify(cleanSite(data.data)));
    } catch {}
    if (JSON.stringify(next) !== JSON.stringify(current)) set(next);
  });
}
const subscribe = (cb: () => void) => {
  load();
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
};

/** Joriy sayt sozlamalari. Serverda va birinchi chizishda — koddagi standart qiymatlar. */
export const useSite = () => useSyncExternalStore(subscribe, () => current, () => SITE_DEFAULTS);

/** Super Admin: sozlamalarni saqlaydi. Xato bo'lsa matnini qaytaradi. */
export async function saveSite(patch: Partial<SiteConfig>): Promise<string | null> {
  const db = supabase();
  const { data: row } = await db.from("site_config").select("data").eq("id", 1).maybeSingle();
  const data = { ...cleanSite(row?.data), ...cleanSite(patch) };
  const { error, count } = await db.from("site_config").update({ data, updated_at: new Date().toISOString() }, { count: "exact" }).eq("id", 1);
  if (error || !count) return "Saqlab bo'lmadi. Bu amal faqat Super Admin uchun.";
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {}
  set(mergeSite(data));
  return null;
}

/** Super Admin: hamma sozlamani o'chiradi — sayt koddagi standart nom va ranglarga qaytadi. */
export async function resetSite(): Promise<string | null> {
  const { error, count } = await supabase().from("site_config").update({ data: {}, updated_at: new Date().toISOString() }, { count: "exact" }).eq("id", 1);
  if (error || !count) return "Saqlab bo'lmadi. Bu amal faqat Super Admin uchun.";
  try {
    localStorage.removeItem(KEY);
  } catch {}
  set(SITE_DEFAULTS);
  return null;
}
