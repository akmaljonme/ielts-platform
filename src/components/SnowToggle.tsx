"use client";
import { useSyncExternalStore } from "react";

const EVENT = "snow-change";

export function snowEnabled() {
  try {
    return localStorage.getItem("snow") !== "off";
  } catch {
    return true;
  }
}
export function onSnowChange(cb: () => void) {
  window.addEventListener(EVENT, cb);
  return () => window.removeEventListener(EVENT, cb);
}

/** Navbar'dagi qor tugmasi (faqat qishki mavsumda ko'rinadi) */
export function SnowToggle() {
  const on = useSyncExternalStore(onSnowChange, snowEnabled, () => true);
  const toggle = () => {
    try {
      localStorage.setItem("snow", on ? "off" : "on");
    } catch {}
    window.dispatchEvent(new Event(EVENT));
  };
  const label = on ? "Qorni o'chirish" : "Qorni yoqish";
  return (
    <button type="button" onClick={toggle} aria-pressed={on} aria-label={label} title={label} className={on ? "snow-toggle" : "snow-toggle is-off"}>
      ❄
    </button>
  );
}
