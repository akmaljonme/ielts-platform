"use client";
import { useSyncExternalStore } from "react";

let cached = 0;
const subscribe = () => () => {};

/**
 * Sahifa ochilgan paytdagi vaqt. Serverda (prerender) 0 qaytaradi,
 * brauzerda haqiqiy vaqt — shunda render toza (pure) qoladi.
 */
export function useNow() {
  return useSyncExternalStore(subscribe, () => (cached ||= Date.now()), () => 0);
}
