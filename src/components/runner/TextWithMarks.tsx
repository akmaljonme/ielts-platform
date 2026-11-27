"use client";
import { Fragment } from "react";

export interface Mark {
  text: string; // aynan iqtibos
  n: number; // savol raqami
  active?: boolean;
}

/** Matn ichidagi dalil (evidence) iqtiboslarini <mark> bilan belgilaydi. */
export function TextWithMarks({ text, marks }: { text: string; marks: Mark[] }) {
  if (!marks.length) return <>{text}</>;
  const found: { start: number; end: number; m: Mark[] }[] = [];
  for (const m of marks) {
    if (!m.text) continue;
    const i = text.indexOf(m.text);
    if (i < 0) continue;
    const existing = found.find((f) => f.start === i && f.end === i + m.text.length);
    if (existing) existing.m.push(m);
    else found.push({ start: i, end: i + m.text.length, m: [m] });
  }
  found.sort((a, b) => a.start - b.start);
  const out: React.ReactNode[] = [];
  let pos = 0;
  for (const f of found) {
    if (f.start < pos) continue; // ustma-ust tushganlarni o'tkazib yuborish
    out.push(<Fragment key={`t${pos}`}>{text.slice(pos, f.start)}</Fragment>);
    const active = f.m.some((m) => m.active);
    out.push(
      <mark key={`m${f.start}`} data-evidence={f.m.map((m) => m.n).join(",")} className={`evidence ${active ? "active" : ""}`}>
        <sup className="mr-0.5 rounded bg-amber-600 px-1 font-sans text-[10px] font-bold text-white">{f.m.map((m) => m.n).join(",")}</sup>
        {text.slice(f.start, f.end)}
      </mark>,
    );
    pos = f.end;
  }
  out.push(<Fragment key="end">{text.slice(pos)}</Fragment>);
  return <>{out}</>;
}
