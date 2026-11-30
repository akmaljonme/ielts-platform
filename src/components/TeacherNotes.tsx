"use client";
import { useEffect, useState } from "react";
import { GraduationCap } from "lucide-react";
import { supabase, useUser } from "@/lib/account";
import { fmtDate } from "@/lib/utils";

interface Row { id: string; title: string | null; band: number | null; comment: string; teacher_name: string | null; updated_at: string }

/** O'quvchi kabinetida: ustoz yozgan baho va izohlar. Bo'lmasa, hech narsa ko'rsatmaydi. */
export function TeacherNotes({ exam, className }: { exam: "ielts" | "sat"; className?: string }) {
  const user = useUser();
  const [rows, setRows] = useState<Row[]>([]);
  const uid = user?.id;
  useEffect(() => {
    if (!uid) return;
    let on = true;
    void supabase()
      .from("teacher_feedback")
      .select("id,title,band,comment,teacher_name,updated_at")
      .eq("student", uid)
      .eq("exam", exam)
      .order("updated_at", { ascending: false })
      .limit(5)
      .then(({ data }) => on && setRows((data as Row[]) ?? []));
    return () => {
      on = false;
    };
  }, [uid, exam]);

  if (!uid || !rows.length) return null;
  return (
    <section className={className}>
      <div className="card p-5 sm:p-6">
        <div className="flex items-center gap-2 text-sm font-extrabold">
          <GraduationCap className="h-4 w-4 text-brand-600" /> Ustozingizdan
        </div>
        <ul className="mt-3 space-y-3">
          {rows.map((r) => (
            <li key={r.id} className="rounded-2xl bg-ink-100 p-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div className="font-bold">{r.title ?? "Ishingiz"}</div>
                {r.band !== null && <div className="num text-2xl">{Number(r.band).toFixed(1)}</div>}
              </div>
              <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-ink-700">{r.comment}</p>
              <div className="mt-2 text-xs text-ink-500">{r.teacher_name ?? "Ustoz"} · {fmtDate(r.updated_at, true)}</div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
