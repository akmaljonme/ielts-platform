"use client";
// Tahlil kutayotgan xatolar: fikr -> sabab -> qoida. Saqlangach 1-3-7 takrorlash boshlanadi (shartnoma 7-8-bandlar).
import { useEffect, useState } from "react";
import { supabase, useUser } from "@/lib/account";

interface Row {
  id: string;
  prompt: string;
  given: string;
  was_correct: boolean;
  sure: boolean | null;
}
const CAUSES = [
  ["vocabulary", "Lug'at"],
  ["paraphrase","Boshqacha ifoda"],
  ["time", "Vaqt"],
  ["misread", "Noto'g'ri o'qish"],
  ["trap", "Tuzoq"],
] as const;

export function MistakeReview() {
  const user = useUser();
  const [rows, setRows] = useState<Row[]>([]);
  const [refresh,renew]=useState(0);
  useEffect(()=>{const update=()=>renew(x=>x+1);window.addEventListener("idrok-review",update);return()=>window.removeEventListener("idrok-review",update)},[]);
  const [error, setError] = useState("");
  const [done, setDone] = useState("");

  useEffect(() => {
    if (!user) return;
    let on = true;
    void supabase()
      .from("mistakes")
      .select("id,prompt,given,was_correct,sure")
      .eq("status", "needs_review")
      .order("sure", { ascending: false, nullsFirst: false }) // "ishongan, lekin xato" birinchi
      .order("created_at")
      .limit(50)
      .then(({ data, error }) => {
        if (!on) return;
        if (error) setError("Tahlil ro'yxatini yuklab bo'lmadi. Sahifani yangilang.");
        else setRows((data as Row[]) ?? []);
      });
    return () => {
      on = false;
    };
  }, [user,refresh]);

  if (error) return <p className="mb-4 text-sm text-red-600">{error}</p>;
  const row = rows[0];
  if (!row) return done ? <p className="mb-4 text-sm font-semibold">{done}</p> : null;

  return (
    <section className="card mb-6 p-5">
      <p className="text-sm font-bold">Tahlil qilinadigan xatolar: {rows.length}</p>
      {done && <p className="mt-1 text-xs text-ink-500">{done}</p>}
      <ReviewForm
        key={row.id}
        row={row}
        onSaved={(due) => {
          setDone(`Saqlandi. Bu savol ${due} kuni qaytadi.`);
          setRows((r) => r.slice(1));
        }}
      />
    </section>
  );
}

function ReviewForm({ row, onSaved }: { row: Row; onSaved: (due: string) => void }) {
  const [thought, setThought] = useState("");
  const [cause, setCause] = useState("");
  const [rule, setRule] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const ready = thought.trim().length >= 3 && rule.trim().length >= 3 && cause !== "";

  async function save() {
    setBusy(true);
    setError("");
    const { data, error } = await supabase().rpc("save_mistake_review", { p_id: row.id, p_thought: thought, p_cause: cause, p_rule: rule });
    setBusy(false);
    if (error) return setError("Saqlab bo'lmadi. Internetni tekshirib, qayta urinib ko'ring.");
    onSaved(data as string);
  }

  return (
    <div className="mt-3 space-y-3">
      <p className="whitespace-pre-line text-[15px] text-ink-900">{row.prompt}</p>
      <p className="text-sm">
        Sizning javobingiz: <b>{row.given}</b> ({row.was_correct ? "to'g'ri, lekin ishonchsiz" : "xato"})
      </p>
      <label className="block text-sm font-bold">
        Nega bu javobni tanladingiz?
        <textarea value={thought} onChange={(e) => setThought(e.target.value)} maxLength={1000} rows={2} className="mt-1 w-full rounded-xl border border-ink-400/40 bg-transparent p-2 font-normal" />
      </label>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Xato sababi">
        {CAUSES.map(([v, label]) => (
          <button key={v} type="button" aria-pressed={cause === v} onClick={() => setCause(v)} className={cause === v ? "btn-primary btn-sm" : "btn-secondary btn-sm"}>
            {label}
          </button>
        ))}
      </div>
      <label className="block text-sm font-bold">
        Keyingi safar qanday qoida qo&apos;llaysiz?
        <textarea value={rule} onChange={(e) => setRule(e.target.value)} maxLength={500} rows={2} className="mt-1 w-full rounded-xl border border-ink-400/40 bg-transparent p-2 font-normal" />
      </label>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button type="button" disabled={!ready || busy} onClick={() => void save()} className="btn-primary">
        {busy ? "Saqlanmoqda…" : "Saqlash"}
      </button>
    </div>
  );
}
