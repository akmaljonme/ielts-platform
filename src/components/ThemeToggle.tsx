"use client";
import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";

// Ikki mavzu: "Pearl Emerald" (kunduzgi) va "Emerald Obsidian" (tungi).
// Tanlov localStorage'da saqlanadi; birinchi chizishdan oldin layout'dagi skript o'rnatadi.
type Theme = "light" | "dark";
const listeners = new Set<() => void>();

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}
const current = (): Theme => (document.documentElement.dataset.theme === "dark" ? "dark" : "light");

function setTheme(t: Theme) {
  const root = document.documentElement;
  // Almashish paytida ranglar yumshoq o'tadi
  root.classList.add("theme-switching");
  root.dataset.theme = t;
  try {
    localStorage.setItem("theme", t);
  } catch {}
  listeners.forEach((l) => l());
  window.setTimeout(() => root.classList.remove("theme-switching"), 450);
}

/** Kunduzgi / tungi rejim tugmasi (shisha doira). `onDark` — eski chaqiriqlar uchun qoldirilgan. */
export function ThemeToggle(_props: { onDark?: boolean }) {
  void _props;
  const theme = useSyncExternalStore<Theme>(subscribe, current, () => "light");
  const dark = theme === "dark";
  return (
    <button
      type="button"
      onClick={() => setTheme(dark ? "light" : "dark")}
      aria-label={dark ? "Kunduzgi rejimga o'tish" : "Tungi rejimga o'tish"}
      title={dark ? "Kunduzgi rejim" : "Tungi rejim"}
      className="theme-toggle grid h-10 w-10 shrink-0 place-items-center rounded-full"
    >
      {dark ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
    </button>
  );
}
