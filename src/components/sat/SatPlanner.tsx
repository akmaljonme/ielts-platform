"use client";
import { useMemo, useState } from "react";
import { Check, Plus, Trash2 } from "lucide-react";
import { useOlympiads } from "@/lib/olympiad";
import { useStore } from "@/lib/storage";
import { cn } from "@/lib/utils";
import { Container, PageHeader } from "../AppShell";
import { MiniCalendar } from "./MiniCalendar";
import { PlanRows } from "./PlanRows";
import { dayKey, usePlan, useSatData } from "./useSatData";

interface Note { id: string; text: string; done: boolean }

/** Study Planner: maqsad va imtihon sanasi, bugungi vazifalar, kalendar va kunlar bo'yicha shaxsiy reja. */
export function SatPlanner() {
  const d = useSatData();
  const { now, tasks } = d;
  const plan = usePlan(tasks, now);
  const [notes, setNotes] = useStore<Record<string, Note[]>>("sat-notes", {});
  const [picked, setPicked] = useState<string | null>(null);
  const [text, setText] = useState("");
  const olys = useOlympiads("sat");
  const day = picked ?? d.today;
  const list = notes[day] ?? [];

  const active = useMemo(() => new Set(d.all.map((a) => dayKey(a.at))), [d.all]);
  const marks = useMemo(() => {
    const m: Record<string, string> = {};
    for (const [k, v] of Object.entries(notes)) if (v.length) m[k] = `${v.length} ta reja`;
    for (const o of olys ?? []) m[dayKey(Date.parse(o.starts_at))] = `Olimpiada: ${o.title}`;
    if (d.profile.examDate) m[d.profile.examDate] = "SAT imtihoni kuni";
    return m;
  }, [notes, olys, d.profile.examDate]);

  const save = (next: Note[]) => setNotes((p) => {
    const all = { ...p, [day]: next };
    if (!next.length) delete all[day];
    return all;
  });
  function add() {
    const t = text.trim();
    if (!t || list.length >= 20) return;
    save([...list, { id: crypto.randomUUID(), text: t.slice(0, 160), done: false }]);
    setText("");
  }
  const label = day ? new Date(`${day}T00:00:00`).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" }) : "";

  return (
    <Container className="max-w-6xl">
      <PageHeader eyebrow="SAT" title="Study Planner" desc="Maqsad ball va imtihon sanasini belgilang, bugungi vazifalarni bajaring va kunlar bo'yicha o'z rejangizni yozib boring." />
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="flex min-w-0 flex-col gap-4">
          <section className="glass-3 grid gap-4 p-5 sm:grid-cols-2 sm:p-6">
            <label className="block">
              <span className="text-sm font-bold">Maqsad ball (400–1600)</span>
              <input
                type="number" min={400} max={1600} step={10} value={d.profile.target}
                onChange={(e) => d.setProfile((p) => ({ ...p, target: Math.min(Math.max(Math.round(Number(e.target.value) / 10) * 10 || 400, 400), 1600) }))}
                className="input mt-1"
              />
            </label>
            <label className="block">
              <span className="text-sm font-bold">Imtihon sanasi</span>
              <input type="date" value={d.profile.examDate} onChange={(e) => d.setProfile((p) => ({ ...p, examDate: e.target.value }))} className="input mt-1" />
              {d.daysLeft !== null && d.daysLeft >= 0 && <span className="mt-1 block text-[13px] text-ink-600">Imtihongacha {d.daysLeft} kun qoldi.</span>}
            </label>
          </section>

          <section className="glass-3 p-5 sm:p-6">
            <h2 className="text-3xl">Today&apos;s plan</h2>
            <p className="mt-1 text-sm text-ink-600">Vazifalar natijalaringizga qarab tuziladi: zaif yo&apos;nalishlar birinchi turadi. Mashqni yechsangiz, o&apos;zi belgilanadi.</p>
            <div className="mt-4"><PlanRows tasks={tasks} isDone={plan.isDone} toggle={plan.toggle} doneCount={plan.doneCount} /></div>
          </section>
        </div>

        <div className="flex min-w-0 flex-col gap-4">
          <section className="glass-3 p-5">
            <MiniCalendar now={now} active={active} marks={marks} selected={day} onSelect={setPicked} />
            <p className="mt-3 border-t border-ink-900/10 pt-3 text-[12px] text-ink-600">Nuqta — mashq qilingan kun. Sariq — reja, olimpiada yoki imtihon belgilangan kun.</p>
          </section>
          <section className="glass-3 p-5">
            <h2 className="text-2xl">{label || "Reja"}</h2>
            {marks[day] && <p className="mt-1 text-[13px] font-semibold text-brand-700">{marks[day]}</p>}
            <ul className="mt-3 space-y-1.5">
              {list.map((n) => (
                <li key={n.id} className="flex items-center gap-2.5 rounded-xl bg-white/50 px-3 py-2">
                  <button
                    role="checkbox" aria-checked={n.done} aria-label={`${n.text} — bajarildi`}
                    onClick={() => save(list.map((x) => (x.id === n.id ? { ...x, done: !x.done } : x)))}
                    className={cn("grid h-5 w-5 shrink-0 place-items-center rounded border-2", n.done ? "border-brand-500 bg-brand-500 text-white" : "border-ink-900/40")}
                  >
                    {n.done && <Check className="h-3.5 w-3.5" strokeWidth={3.5} />}
                  </button>
                  <span className={cn("min-w-0 flex-1 break-words text-sm font-medium", n.done && "text-ink-500 line-through")}>{n.text}</span>
                  <button onClick={() => save(list.filter((x) => x.id !== n.id))} aria-label={`${n.text} — o'chirish`} className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-ink-500 hover:bg-red-500/10 hover:text-red-700"><Trash2 className="h-3.5 w-3.5" /></button>
                </li>
              ))}
              {!list.length && <li className="text-sm text-ink-600">Bu kun uchun reja yozilmagan.</li>}
            </ul>
            <form onSubmit={(e) => { e.preventDefault(); add(); }} className="mt-3 flex gap-2">
              <input value={text} onChange={(e) => setText(e.target.value)} maxLength={160} placeholder="Masalan: 2 ta Math modul" aria-label="Yangi reja" className="input min-w-0 flex-1" />
              <button type="submit" disabled={!text.trim()} aria-label="Qo'shish" className="btn-primary shrink-0 px-3"><Plus className="h-4 w-4" /></button>
            </form>
          </section>
        </div>
      </div>
    </Container>
  );
}
