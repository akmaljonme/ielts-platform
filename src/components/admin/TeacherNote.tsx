"use client";
import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { supabase } from "@/lib/account";

interface Row { id: string; band: number | null; comment: string; teacher_name: string | null; updated_at: string }

/** O'quvchi ishiga ustozning bahosi va izohi. O'quvchi buni o'z kabinetida ko'radi. */
export function TeacherNote({ student, attempt, exam, title, onSaved }: { student: string; attempt: string; exam: "ielts" | "sat"; title: string; onSaved?: () => void }) {
  const [row, setRow] = useState<Row | null | undefined>(undefined);
  const [band, setBand] = useState("");
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    let on = true;
    void supabase()
      .from("teacher_feedback")
      .select("id,band,comment,teacher_name,updated_at")
      .eq("student", student)
      .eq("attempt_id", attempt)
      .maybeSingle()
      .then(({ data }) => {
        if (!on) return;
        const r = (data as Row | null) ?? null;
        setRow(r);
        setBand(r?.band != null ? String(r.band) : "");
        setComment(r?.comment ?? "");
      });
    return () => {
      on = false;
    };
  }, [student, attempt]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const b = band.trim() === "" ? null : Number(band.replace(",", "."));
    if (b !== null && (Number.isNaN(b) || b < 0 || b > 9 || (b * 2) % 1 !== 0)) return setMsg("Band 0 dan 9 gacha, 0.5 qadam bilan bo'lsin (masalan 6.5).");
    if (comment.trim().length < 3) return setMsg("Izoh yozing.");
    setBusy(true);
    setMsg(null);
    const db = supabase();
    const { data: me } = await db.auth.getUser();
    const teacher_name = (me.user?.user_metadata?.name as string | undefined) ?? me.user?.email?.split("@")[0] ?? "Ustoz";
    const payload = { band: b, comment: comment.trim(), teacher_name, title: title.slice(0, 200), updated_at: new Date().toISOString() };
    const { error } = row
      ? await db.from("teacher_feedback").update(payload).eq("id", row.id)
      : await db.from("teacher_feedback").insert({ ...payload, student, attempt_id: attempt, exam, teacher: me.user?.id });
    setBusy(false);
    if (error) return setMsg("Saqlab bo'lmadi. Bu o'quvchi sizga biriktirilganini tekshiring.");
    setMsg("Saqlandi. O'quvchi bahoyingizni o'z kabinetida ko'radi.");
    if (!row) {
      const { data } = await db.from("teacher_feedback").select("id,band,comment,teacher_name,updated_at").eq("student", student).eq("attempt_id", attempt).maybeSingle();
      setRow((data as Row | null) ?? null);
    }
    onSaved?.();
  }

  if (row === undefined) return <Loader2 className="h-4 w-4 animate-spin text-ink-500" />;
  return (
    <form onSubmit={save} className="rounded-2xl border-2 border-ink-200 p-4">
      <div className="text-sm font-bold">Ustoz bahosi</div>
      <p className="mt-0.5 text-xs text-ink-500">AI bahosi taxminiy. Bu yerga o&apos;z bahoyingiz va izohingizni yozing — o&apos;quvchiga ko&apos;rinadi.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <input value={band} onChange={(e) => setBand(e.target.value)} placeholder="Band (masalan 6.5)" inputMode="decimal" className="input w-44" />
      </div>
      <textarea value={comment} onChange={(e) => setComment(e.target.value.slice(0, 4000))} rows={4} placeholder="Nima yaxshi, nimani tuzatish kerak, keyingi inshoda nimaga e'tibor berish kerak…" className="input mt-2 resize-y text-sm leading-relaxed" />
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <button disabled={busy} className="btn-primary btn-sm">{busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />} {row ? "Yangilash" : "Saqlash"}</button>
        {msg && <span className="text-sm font-medium text-ink-700">{msg}</span>}
      </div>
    </form>
  );
}
