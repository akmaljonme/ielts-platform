"use client";
// Haftalik hisobot: qaysi zaif tomonlar tuzatildi va qaysilari qoldi (shartnoma 9-band).
import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase, useUser } from "@/lib/account";
import { QUESTION_TYPE_LABELS } from "./skills";

interface Row {
  qtype: string;
  status: string;
  cause: string | null;
  sure: boolean | null;
  was_correct: boolean;
  created_at: string;
  fixed_at: string | null;
}
const CAUSE: Record<string, string> = { vocabulary: "Lug'at", paraphrase: "Parafraz", misread: "Noto'g'ri o'qish", trap: "Tuzoq", time: "Vaqt" };
const WEEK = 7 * 86_400_000;

function count(rows: Row[], key: (r: Row) => string) {
  const m = new Map<string, number>();
  for (const r of rows) m.set(key(r), (m.get(key(r)) ?? 0) + 1);
  return [...m].sort((a, b) => b[1] - a[1]);
}

export function WeeklyReport() {
  const user = useUser();
  const [data, setData] = useState<{ rows: Row[]; now: number } | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!user) return;
    let on = true;
    void supabase()
      .from("mistakes")
      .select("qtype,status,cause,sure,was_correct,created_at,fixed_at")
      .limit(1000)
      .then(({ data, error }) => {
        if (!on) return;
        if (error) setFailed(true);
        else setData({ rows: (data as Row[]) ?? [], now: Date.now() });
      });
    return () => {
      on = false;
    };
  }, [user]);

  if (!user) return null;
  if (failed) return <p className="card mb-4 p-5 text-sm">Haftalik hisobotni yuklab bo&apos;lmadi.</p>;
  if (!data) return null;
  const { rows, now } = data;
  if (!rows.length)
    return (
      <section className="card mb-4 p-5">
        <h2 className="text-xl">Haftalik hisobot</h2>
        <p className="mt-2 text-sm text-ink-600">Hali ma&apos;lumot yetarli emas.</p>
        <Link href="/dashboard" className="btn-primary btn-sm mt-3">Boshlash</Link>
      </section>
    );

  const age = (iso: string) => now - new Date(iso).getTime();
  const fixed = rows.filter((r) => r.fixed_at && age(r.fixed_at) < WEEK);
  const open = rows.filter((r) => r.status !== "fixed");
  const sureWrong = rows.filter((r) => r.sure === true && !r.was_correct);
  const thisWeek = sureWrong.filter((r) => age(r.created_at) < WEEK).length;
  const lastWeek = sureWrong.filter((r) => age(r.created_at) >= WEEK && age(r.created_at) < 2 * WEEK).length;
  const list = (rs: Row[]) =>
    rs.length ? (
      <ul className="mt-1 text-sm">
        {count(rs, (r) => (QUESTION_TYPE_LABELS as Record<string, string>)[r.qtype] ?? r.qtype).map(([k, n]) => (
          <li key={k}>{k}: {n}</li>
        ))}
      </ul>
    ) : (
      <p className="mt-1 text-sm text-ink-500">Hozircha yo&apos;q</p>
    );
  const causes = count(open.filter((r) => r.cause), (r) => r.cause!);

  return (
    <section className="card mb-4 p-5">
      <h2 className="text-xl">Haftalik hisobot</h2>
      <div className="mt-3 grid gap-4 sm:grid-cols-2">
        <div>
          <p className="font-bold">Tuzatildi (7 kunda): {fixed.length}</p>
          {list(fixed)}
        </div>
        <div>
          <p className="font-bold">Hali ochiq: {open.length}</p>
          {list(open)}
        </div>
      </div>
      <p className="mt-3 text-sm">Ishongan, lekin xato: {thisWeek} (oldingi 7 kun: {lastWeek})</p>
      {causes.length > 0 && <p className="mt-1 text-sm">Xato sabablari: {causes.map(([k, n]) => `${CAUSE[k] ?? k} ${n}`).join(", ")}</p>}
    </section>
  );
}
