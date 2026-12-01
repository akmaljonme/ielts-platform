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
  root.classList.add("theme-switching");
  root.dataset.theme = t;
  try {
    localStorage.setItem("theme", t);
  } catch {}
  listeners.forEach((l) => l());
  window.setTimeout(() => root.classList.remove("theme-switching"), 400);
}

/** Kunduzgi / tungi rejim almashtirgichi: quyosh va oy, tanlangani zumrad. `onDark` — eski chaqiriqlar uchun. */
export function ThemeToggle(_props: { onDark?: boolean }) {
  void _props;
  const theme = useSyncExternalStore<Theme>(subscribe, current, () => "light");
  const dark = theme === "dark";
  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      onClick={() => setTheme(dark ? "light" : "dark")}
      aria-label={dark ? "Tungi rejim yoqilgan — kunduzgiga o'tish" : "Kunduzgi rejim yoqilgan — tungiga o'tish"}
      title={dark ? "Kunduzgi rejimga o'tish" : "Tungi rejimga o'tish"}
      className="theme-switch shrink-0"
    >
      <span data-on={!dark}><Sun className="h-4 w-4" /></span>
      <span data-on={dark}><Moon className="h-4 w-4" /></span>
    </button>
  );
}
