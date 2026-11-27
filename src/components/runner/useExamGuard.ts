"use client";
import { useEffect, useState } from "react";

/**
 * Exam rejimidagi qat'iy qoidalar:
 * to'liq ekran, boshqa oynaga o'tishni hisoblash, nusxa olish/qo'yish va o'ng tugmani bloklash,
 * sahifadan chiqishda ogohlantirish.
 */
export function useExamGuard(active: boolean) {
  const [violations, setViolations] = useState(0);
  const [warning, setWarning] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(true);

  useEffect(() => {
    if (!active) return;
    const block = (e: Event) => e.preventDefault();
    const onVis = () => {
      if (document.hidden) {
        setViolations((v) => v + 1);
        setWarning("Diqqat! Imtihon vaqtida boshqa oyna yoki ilovaga o'tish mumkin emas. Bu holat natijada qayd etiladi.");
      }
    };
    const onFs = () => {
      const fs = !!document.fullscreenElement;
      setIsFullscreen(fs);
      if (!fs) setViolations((v) => v + 1);
    };
    const onUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    const onKey = (e: KeyboardEvent) => {
      // Ctrl+F (qidiruv), Ctrl+C/V/X, F12 ni bloklash
      if ((e.ctrlKey || e.metaKey) && ["f", "c", "v", "x", "p", "s", "u"].includes(e.key.toLowerCase())) e.preventDefault();
      if (e.key === "F12") e.preventDefault();
    };
    document.addEventListener("contextmenu", block);
    document.addEventListener("copy", block);
    document.addEventListener("cut", block);
    document.addEventListener("paste", block);
    document.addEventListener("visibilitychange", onVis);
    document.addEventListener("fullscreenchange", onFs);
    document.addEventListener("keydown", onKey);
    window.addEventListener("beforeunload", onUnload);
    return () => {
      document.removeEventListener("contextmenu", block);
      document.removeEventListener("copy", block);
      document.removeEventListener("cut", block);
      document.removeEventListener("paste", block);
      document.removeEventListener("visibilitychange", onVis);
      document.removeEventListener("fullscreenchange", onFs);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("beforeunload", onUnload);
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    };
  }, [active]);

  return {
    violations,
    warning,
    dismissWarning: () => setWarning(null),
    isFullscreen,
    enterFullscreen: () => document.documentElement.requestFullscreen?.().catch(() => {}),
  };
}
