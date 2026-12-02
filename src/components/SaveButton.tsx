"use client";
import { Bookmark } from "lucide-react";
import { toggleSaved, useSaved, type SavedQ } from "@/lib/saved";
import { cn } from "@/lib/utils";

/** Savolni "Saved & Mistakes" bo'limiga saqlash tugmasi (qayta bosilsa — olib tashlaydi). */
export function SaveButton({ item, className }: { item: Omit<SavedQ, "at" | "note" | "collections">; className?: string }) {
  const [saved] = useSaved();
  const on = saved.some((x) => x.key === item.key);
  return (
    <button type="button" onClick={() => toggleSaved(item)} aria-pressed={on} title={on ? "Saqlanganlardan olib tashlash" : "Savolni saqlash"} className={cn("btn-sm", on ? "btn bg-amber-400/40 text-ink-900" : "btn-ghost", className)}>
      <Bookmark className="h-4 w-4" fill={on ? "currentColor" : "none"} /> {on ? "Saqlangan" : "Saqlash"}
    </button>
  );
}
