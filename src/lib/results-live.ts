"use client";
// Bosh sahifadagi "Natijalarimiz": admin panel orqali kiritilgan natijalarni bazadan o'qiydi.
import { useSyncExternalStore } from "react";
import type { StudentResult } from "@/content/results";
import { supabase } from "./account";

export interface ResultRow {
  id: string;
  exam: "ielts" | "sat";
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
  void supabase()
    .from("results")
    .select("exam,name,score,detail,progress,quote,certificate_url")
    .eq("published", true)
    .order("sort", { ascending: true })
    .order("created_at", { ascending: false })
    .then(({ data: rows }) => {
      if (!rows?.length) return;
      data = rows.map((r) => ({
        name: r.name as string,
        exam: r.exam === "sat" ? "SAT" : "IELTS",
        score: r.score as string,
        detail: (r.detail as string | null) ?? undefined,
        progress: (r.progress as string | null) ?? undefined,
        quote: (r.quote as string | null) ?? undefined,
        certificate: (r.certificate_url as string | null) ?? undefined,
      }));
      listeners.forEach((l) => l());
    });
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
