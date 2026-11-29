"use client";
// Admin yashirgan tayyor testlar: bo'lim sahifalari shu ro'yxat bo'yicha testlarni ko'rsatmaydi.
import { useSyncExternalStore } from "react";
import { supabase } from "./account";

const EMPTY = new Set<string>();
let data: Set<string> = EMPTY;
let started = false;
const listeners = new Set<() => void>();

export function reloadHidden() {
  void supabase()
    .from("hidden_tests")
    .select("ref_id")
    .then(({ data: rows }) => {
      data = new Set((rows ?? []).map((r) => r.ref_id as string));
      listeners.forEach((l) => l());
    });
}

function subscribe(cb: () => void) {
  if (!started) {
    started = true;
    reloadHidden();
  }
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

/** Yashirilgan testlarning id lari. Yuklanmaguncha bo'sh to'plam. */
export function useHidden(): Set<string> {
  return useSyncExternalStore(
    subscribe,
    () => data,
    () => EMPTY,
  );
}
