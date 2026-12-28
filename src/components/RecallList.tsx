"use client";
// Bugun qaytadigan xatolar (1-3-7). Javobni server tekshiradi (shartnoma 8-band).
import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase, useUser } from "@/lib/account";

interface Row {
  id: string;
  prompt: string;
  qtype: string;
  step: number;
  path: string | null;
  options: { value: string; label: string }[] | null;
}
const FIXED: Record<string, string[]> = { tfng: ["TRUE", "FALSE", "NOT GIVEN"], ynng: ["YES", "NO", "NOT GIVEN"] };

export function RecallList() {
  const user = useUser();
  const [rows, setRows] = useState<Row[]>([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!user) return;
    let on = true;
    void supabase()
      .rpc("due_mistakes")
      .then(({ data, error }) => {
        if (!on) return;
        if (error) setMessage("Takrorlash ro'yxatini yuklab bo'lmadi. Sahifani yangilang.");
        else setRows((data as Row[]) ?? []);
      });
    return () => {
      on = false;
    };
  }, [user]);

  const row = rows[0];
  if (!row && !message) return null;
  return (
    <section className="card mb-6 p-5">
      {row && <p className="text-sm font-bold">Bugun takrorlanadi: {rows.length}</p>}
      {message && <p role="status" className="mt-1 text-sm font-semibold">{message}</p>}
      {row && (
        <Item
          key={row.id}
          row={row}
          onDone={(text) => {
            setMessage(text);
            setRows((r) => r.slice(1));
          }}
        />
      )}
    </section>
  );
}

function Item({ row, onDone }: { row: Row; onDone: (text: string) => void }) {
  const [answer, setAnswer] = useState("");
  const [sure, setSure] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const options = row.options ?? FIXED[row.qtype]?.map((v) => ({ value: v, label: v })) ?? null;

  async function check() {
    setBusy(true);
    setError("");
    const { data, error } = await supabase().rpc("answer_recall", { p_id: row.id, p_answer: answer, p_sure: sure });
    setBusy(false);
    if (error) return setError("Tekshirib bo'lmadi. Qayta urinib ko'ring.");
    const r = data as { correct: boolean; status: string; due_on: string | null };
    if (!r.correct) onDone("Xato. Bu savol pastda qayta tahlil qilinadi (sahifani yangilang).");
    else if (r.status === "fixed") onDone("To'g'ri! Bu xato tuzatildi.");
    else onDone(`To'g'ri. Keyingi takrorlash: ${r.due_on}.`);
  }

  return (
    <div className="mt-3 space-y-3">
      <p className="whitespace-pre-line text-[15px] text-ink-900">{row.prompt}</p>
      {row.path && (
        <Link href={row.path} className="text-sm font-bold underline underline-offset-4">
          Matn yoki audioni ochish
        </Link>
      )}
      {options ? (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Javob">
          {options.map((o) => (
            <button key={o.value} type="button" aria-pressed={answer === o.value} onClick={() => setAnswer(o.value)} className={answer === o.value ? "btn-primary btn-sm" : "btn-secondary btn-sm"}>
              {o.label}
            </button>
          ))}
        </div>
      ) : (
        <input value={answer} onChange={(e) => setAnswer(e.target.value)} maxLength={200} aria-label="Javobingiz" placeholder="Javobingiz (so'z yoki harf)" className="input text-base" />
      )}
      <div className="flex flex-wrap gap-2" role="group" aria-label="Ishonch">
        {([[true, "Ishonchim komil"], [false, "Ishonchim komil emas"]] as const).map(([v, label]) => (
          <button key={label} type="button" aria-pressed={sure === v} onClick={() => setSure(v)} className={sure === v ? "btn-primary btn-sm" : "btn-secondary btn-sm"}>
            {label}
          </button>
        ))}
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button type="button" className="btn-primary" disabled={busy || !answer.trim() || sure === null} onClick={() => void check()}>
        {busy ? "Tekshirilmoqda…" : "Tekshirish"}
      </button>
    </div>
  );
}
