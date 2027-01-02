"use client";
import { useSyncExternalStore } from "react";

let cached = 0;
const listeners = new Set<() => void>();
let wired = false;

function subscribe(cb: () => void) {
  listeners.add(cb);
  if (!wired && typeof document !== "undefined") {
    wired = true;
    // Sahifa ochiq turganda ham Toshkent kuni almashishi bilan rejani yangilaymiz.
    window.setInterval(() => {
      const now = Date.now();
      if (Math.floor((now+18_000_000)/86_400_000) !== Math.floor((cached+18_000_000)/86_400_000)) {
        cached = now;
        listeners.forEach((listener) => listener());
      }
    }, 60_000);
    // Vkladkaga qaytilganda vaqt yangilanadi: sahifa tun bo'yi ochiq qolsa ham "bugun" to'g'ri bo'ladi
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState !== "visible" || Date.now() - cached < 60_000) return;
      cached = Date.now();
      listeners.forEach((l) => l());
    });
  }
  return () => {
    listeners.delete(cb);
  };
}

/**
 * Sahifa ochilgan (yoki oxirgi marta unga qaytilgan) paytdagi vaqt. Serverda (prerender) 0 qaytaradi,
 * brauzerda haqiqiy vaqt — shunda render toza (pure) qoladi.
 */
export function useNow() {
  return useSyncExternalStore(subscribe, () => (cached ||= Date.now()), () => 0);
}
