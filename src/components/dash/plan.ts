"use client";
import { useStore } from "@/lib/storage";
import type { PlanTask } from "./blocks";

export const dayKey = (ts: number) => {
  const d = new Date(ts);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

/** Kunlik sinov natijalari: kun -> bo'lim -> to'g'ri yechildimi */
/** Bugungi rejadagi belgilar: avtomatik bajarilganlar + qo'lda belgilanganlar (kun almashganda tozalanadi) */
export function usePlan(tasks: PlanTask[], now: number, key: string) {
  const today = now ? new Date(now).toDateString() : "";
  const [plan, setPlan] = useStore<{ date: string; done: string[] }>(key, { date: "", done: [] });
  const manual = plan.date === today ? plan.done : [];
  const isDone = (t: PlanTask) => !!t.auto || manual.includes(t.id);
  const toggle = (id: string) => setPlan({ date: today, done: manual.includes(id) ? manual.filter((x) => x !== id) : [...manual, id] });
  return { isDone, toggle, doneCount: tasks.filter(isDone).length, nextTask: tasks.find((t) => !isDone(t)) };
}
