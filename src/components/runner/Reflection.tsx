"use client";
import { useState } from "react";
import { useStore } from "@/lib/storage";
import type { Pending, Notes } from "@/lib/grade";
export type RequestReview = { rows: Pending[]; score?: number; finish: (v: Notes) => void };
const causes = {
  vocabulary: "Lug‘at",
  paraphrase: "Parafraz",
  misread: "Noto‘g‘ri o‘qish",
  trap: "Tuzoq",
  time: "Vaqt",
};
export function Reflection({
  request: { rows: original, finish },
  test,
  summary,
  passage,
}: {
  request: RequestReview;
  test: string;
  summary?: string;
  passage?: string;
}) {
  const rows = [...original].sort((a,b)=> Number(!b.ok && b.s) - Number(!a.ok && a.s));
  const [step, set] = useState(1),
    [index, next] = useState(0);
  const [notes, write] = useStore<Notes>("reflection-" + test, {});
  const row = rows[index],
    key = JSON.stringify([row.ref, row.k, row.v]);
  const item = notes[key] ?? { thought: "", cause: "", rule: "" };
  const field = step === 2 ? "thought" : "rule";
  return (
    <main className="mx-auto max-w-xl space-y-5 p-5">
      {summary && <h2 className="text-2xl font-bold">{summary}</h2>}
      {passage && <details className="card p-4"><summary className="cursor-pointer font-bold">Matnni ko‘rish</summary><div className="mt-3 max-h-[48dvh] overflow-y-auto whitespace-pre-line leading-7">{passage}</div></details>}
      <p className="text-sm font-bold">Xatolar tahlili · {step}/4</p>
      {step === 1 ? (
        <>
          <h1 className="text-2xl font-bold">Tahlil qilamiz · {rows.length} ta javob</h1>
          {rows.map((r) => (
            <div className="card p-4" key={r.i}>
              {r.i + 1}. {r.p}
              <p className="font-bold">
                {r.v} · {r.ok ? "Ishonchsiz to‘g‘ri" : r.s ? "Ishonchli xato" : "Xato"}
              </p>
            </div>
          ))}
          <button className="btn-primary" onClick={() => set(2)}>
            Tahlilni boshlash
          </button>
        </>
      ) : (
        <>
          <p>
            {index + 1} / {rows.length} · {row.p}
          </p>
          <p>Javobingiz — {row.v}</p>
          <h2 className="text-xl font-bold">
            {step === 2
              ? "Javob tanlashda qaysi dalilga tayandingiz?"
              : step === 3
                ? "Sababini tanlang"
                : "Keyingi savolda javobingizni qanday tekshirasiz?"}
          </h2>
          {step === 3 ? (
            Object.entries(causes).map(([cause, label]) => (
              <button
                className="btn-secondary w-full"
                key={cause}
                onClick={() => {
                  write({ ...notes, [key]: { ...item, cause } });
                  set(4);
                }}
              >
                {label}
              </button>
            ))
          ) : (
            <>
              <textarea
                key={field}
                className="w-full rounded-xl border p-4"
                maxLength={500}
                placeholder="Kamida ikki so‘z yozing"
                value={item[field]}
                onChange={(e) => write({ ...notes, [key]: { ...item, [field]: e.target.value } })}
              />
              <button
                className="btn-primary"
                disabled={item[field].trim().split(/\s+/).length < 2}
                onClick={() => {
                  if (step === 2) return set(3);
                  if (index + 1 < rows.length) {
                    next(index + 1);
                    set(2);
                    return;
                  }
                  finish(Object.fromEntries(rows.map((r) => [r.i, notes[JSON.stringify([r.ref, r.k, r.v])]])));
                  write({});
                }}
              >
                {step === 4 && index === rows.length - 1 ? "Javob va dalilni ko‘rish" : "Davom etish"}
              </button>
            </>
          )}
          <button className="btn-secondary" onClick={() => set(step - 1)}>
            Orqaga
          </button>
        </>
      )}
    </main>
  );
}
