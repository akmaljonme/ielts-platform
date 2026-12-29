"use client";
// Bosh sahifadagi "Natijalarimiz": admin panel orqali kiritilgan natijalarni bazadan o'qiydi.
import { useSyncExternalStore } from "react";
import type { StudentResult } from "@/content/results";
import { SUPABASE_KEY, SUPABASE_URL } from "./supabase-config";

export interface ResultRow {
  id: string;
  exam: "ielts";
  name: string;
  score: string;
  detail: string | null;
  progress: string | null;
  quote: string | null;
  certificate_url: string | null;
  sort: number;
  published: boolean;
  created_at: string;
}

let data: StudentResult[] | null = null;
let started = false;
const listeners = new Set<() => void>();

function load() {
  if (started) return;
  started = true;
  // supabase-js'siz oddiy REST so'rov: bosh sahifa ~250 KB kichikroq yuklanadi.
  const q = "select=exam,name,score,detail,progress,quote,certificate_url&exam=eq.ielts&published=eq.true&order=sort.asc,created_at.desc";
  void fetch(`${SUPABASE_URL}/rest/v1/results?${q}`, { headers: { apikey: SUPABASE_KEY } })
    .then((r) => (r.ok ? (r.json() as Promise<(Omit<Partial<ResultRow>, "exam"> & { exam?: string })[]>) : []))
    .then((rows) => {
      const list = (rows ?? []).filter((r) => r.exam === "ielts");
      if (!list.length) return;
      data = list.map((r) => ({
        name: r.name as string,
        exam: "IELTS",
        score: r.score as string,
        detail: r.detail ?? undefined,
        progress: r.progress ?? undefined,
        quote: r.quote ?? undefined,
        certificate: r.certificate_url ?? undefined,
      }));
      listeners.forEach((l) => l());
    })
    .catch(() => {});
}

function subscribe(cb: () => void) {
  load();
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

/** Bazadagi natijalar; hali yuklanmagan yoki bo'sh bo'lsa null (namuna ko'rsatiladi). */
export function useLiveResults() {
  return useSyncExternalStore(
    subscribe,
    () => data,
    () => null,
  );
}
