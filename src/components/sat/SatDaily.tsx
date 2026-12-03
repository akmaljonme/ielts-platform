"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, Loader2, X } from "lucide-react";
import type { SatQuestion } from "@/content/sat/types";
import { gradeRemote, type GradeResult } from "@/lib/grade";
import { cn } from "@/lib/utils";
import { Container } from "../AppShell";
import { useNow } from "../useNow";
import { MathText } from "./MathText";
import { Mascot } from "./Mascot";
import { dayKey, useDailyLog } from "./useSatData";

type Sec = "math" | "rw";
const LABEL: Record<Sec, string> = { math: "Math", rw: "Reading & Writing" };

/** Kunlik sinov: bitta qiyin Math va bitta qiyin R&W savoli. Javobni server tekshiradi. */
export function SatDaily() {
  const now = useNow();
  const day = now ? dayKey(now) : "";
  const [log, setLog] = useDailyLog();
  const [qs, setQs] = useState<{ day: string; math: SatQuestion | null; rw: SatQuestion | null } | null>(null);
  const [failed, setFailed] = useState(false);
  const [tab, setTab] = useState<Sec>("math");
  const [given, setGiven] = useState<Record<Sec, string>>({ math: "", rw: "" });
  const [res, setRes] = useState<Partial<Record<Sec, GradeResult>>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!day) return;
    let on = true;
    void fetch("/api/sat/daily", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ day }) })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((j: { math: SatQuestion | null; rw: SatQuestion | null }) => on && setQs({ day, ...j }))
      .catch(() => on && setFailed(true));
    return () => {
      on = false;
    };
  }, [day]);

  const q = qs?.[tab] ?? null;
  const r = res[tab];
  const done = log[day]?.[tab];

  async function check() {
    if (!q?.gk || busy || !given[tab].trim()) return;
    setBusy(true);
    setError(null);
    try {
      const [one] = await gradeRemote([{ ref: q.gk.ref, k: q.gk.k, v: given[tab] }]);
      setRes((p) => ({ ...p, [tab]: one }));
      // Faqat birinchi urinish hisobga olinadi
      if (log[day]?.[tab] === undefined) setLog((p) => ({ ...Object.fromEntries(Object.entries(p).slice(-60)), [day]: { ...p[day], [tab]: one.ok } }));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Javobni tekshirib bo'lmadi.");
    }
    setBusy(false);
  }

  return (
    <Container className="max-w-3xl">
      <Link href="/sat" className="btn-ghost btn-sm mb-4"><ArrowLeft className="h-4 w-4" /> Home</Link>
      <div className="flex items-end justify-between gap-4">
        <div>
          <div className="eyebrow track-eyebrow">Daily Challenge</div>
          <h1 className="mt-2 text-4xl sm:text-5xl">Bugungi qiyin savollar</h1>
          <p className="mt-2 text-[15px] text-ink-600">Har kuni ikkita savol: bitta Math, bitta Reading &amp; Writing. Birinchi javobingiz hisobga olinadi.</p>
        </div>
        <Mascot pose={!r ? "wave" : r.ok ? "cheer" : "think"} className="hidden h-28 w-28 shrink-0 sm:block" />
      </div>

      <div className="mt-6 flex gap-2">
        {(["math", "rw"] as const).map((s) => {
          const d = log[day]?.[s];
          return (
            <button key={s} onClick={() => { setTab(s); setError(null); }} className={cn("flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition-colors", tab === s ? "bg-ink-900 text-white" : "bg-white text-ink-900 hover:bg-brand-100")}>
              {LABEL[s]}
              <span className="chip bg-red-500/15 py-0.5 text-red-700">Hard</span>
              {d !== undefined && (d ? <Check className="h-4 w-4" strokeWidth={3} /> : <X className="h-4 w-4" strokeWidth={3} />)}
            </button>
          );
        })}
      </div>

      <div className="glass-3 mt-4 p-5 sm:p-7">
        {failed ? (
          <p className="text-sm font-semibold text-red-700">Savollarni yuklab bo&apos;lmadi. Internetni tekshirib, sahifani yangilang.</p>
        ) : !qs ? (
          <div className="grid h-40 place-items-center"><Loader2 className="h-6 w-6 animate-spin text-ink-500" /></div>
        ) : !q ? (
          <p className="text-sm text-ink-600">Bu bo&apos;lim uchun savol topilmadi.</p>
        ) : (
          <>
            {q.passage && (
              <div className="mb-5 rounded-[20px] bg-white p-5 font-serif text-[16px] leading-[1.7] text-ink-800">
                {q.passage2 && <div className="mb-1 font-sans text-xs font-bold uppercase tracking-wide text-ink-500">Text 1</div>}
                {q.passage.split("\n\n").map((p, i) => <p key={i} className="mb-3 last:mb-0"><MathText>{p}</MathText></p>)}
                {q.passage2 && (
                  <>
                    <div className="mb-1 mt-4 font-sans text-xs font-bold uppercase tracking-wide text-ink-500">Text 2</div>
                    {q.passage2.split("\n\n").map((p, i) => <p key={i} className="mb-3 last:mb-0"><MathText>{p}</MathText></p>)}
                  </>
                )}
              </div>
            )}
            {q.table && (
              <div className="mb-5 overflow-x-auto rounded-[16px] bg-white p-3">
                {q.table.title && <div className="mb-2 text-center text-sm font-bold">{q.table.title}</div>}
                <table className="w-full text-sm">
                  <thead><tr>{q.table.headers.map((h, i) => <th key={i} className="border-b border-ink-200 px-3 py-2 text-left font-bold"><MathText>{h}</MathText></th>)}</tr></thead>
                  <tbody>{q.table.rows.map((row, i) => <tr key={i}>{row.map((c, k) => <td key={k} className="border-b border-ink-100 px-3 py-2"><MathText>{c}</MathText></td>)}</tr>)}</tbody>
                </table>
              </div>
            )}
            <div className="text-[17px] font-semibold leading-relaxed"><MathText>{q.prompt}</MathText></div>

            {q.kind === "choice" ? (
              <div className="mt-5 grid gap-2.5">
                {q.options?.map((o) => {
                  const chosen = given[tab] === o.value;
                  const isAns = !!r && r.a.includes(o.value);
                  return (
                    <button
                      key={o.value}
                      disabled={!!r}
                      onClick={() => setGiven((p) => ({ ...p, [tab]: o.value }))}
                      className={cn(
                        "flex items-center gap-4 rounded-2xl border px-4 py-3.5 text-left transition",
                        !r && (chosen ? "border-ink-900 bg-white shadow-md" : "border-ink-900/10 bg-white/50 hover:bg-white"),
                        r && isAns && "border-emerald-500 bg-emerald-500/15",
                        r && chosen && !isAns && "border-red-400 bg-red-500/10",
                        r && !chosen && !isAns && "border-transparent bg-white/40 opacity-70",
                      )}
                    >
                      <span className={cn("grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-bold", chosen || isAns ? "bg-ink-900 text-white" : "bg-ink-100")}>{o.value}</span>
                      <span><MathText>{o.label}</MathText></span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <input
                value={given[tab]}
                disabled={!!r}
                onChange={(e) => setGiven((p) => ({ ...p, [tab]: e.target.value }))}
                onKeyDown={(e) => e.key === "Enter" && void check()}
                placeholder="Javobingiz (masalan 3/4 yoki 0.75)"
                aria-label="Javobingiz"
                className="input mt-5 max-w-xs"
              />
            )}

            {error && <p role="alert" className="mt-4 text-sm font-semibold text-red-700">{error}</p>}

            {!r ? (
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button onClick={() => void check()} disabled={busy || !given[tab].trim()} className="btn-primary">
                  {busy && <Loader2 className="h-4 w-4 animate-spin" />} Tekshirish
                </button>
                {done !== undefined && <span className="text-sm text-ink-600">Bugun bu savolga javob bergansiz ({done ? "to'g'ri" : "xato"}). Qayta yechishingiz mumkin, lekin hisob o&apos;zgarmaydi.</span>}
              </div>
            ) : (
              <div className={cn("mt-5 rounded-[20px] p-5", r.ok ? "bg-emerald-500/15" : "bg-red-500/10")}>
                <div className="flex items-center gap-2 text-lg font-bold">
                  {r.ok ? <Check className="h-5 w-5" strokeWidth={3} /> : <X className="h-5 w-5" strokeWidth={3} />}
                  {r.ok ? "To'g'ri! Barakalla." : `Xato. To'g'ri javob: ${r.a[0] ?? ""}`}
                </div>
                {r.ex && <div className="mt-2 text-[15px] leading-relaxed text-ink-800"><MathText>{r.ex}</MathText></div>}
                <div className="mt-4 flex flex-wrap gap-2">
                  {tab === "math" && !res.rw && <button onClick={() => setTab("rw")} className="btn-primary">R&amp;W savoliga o&apos;tish</button>}
                  {tab === "rw" && !res.math && <button onClick={() => setTab("math")} className="btn-primary">Math savoliga o&apos;tish</button>}
                  <Link href="/sat" className="btn-secondary">Home</Link>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </Container>
  );
}
