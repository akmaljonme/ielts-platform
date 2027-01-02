"use client";
import type { RunnerPart } from "./types";
import type { IeltsDaily } from "@/lib/ielts-daily";
import { useState, useEffect, useRef } from "react";
import { useStore } from "@/lib/storage";
import type { Pending, Notes } from "@/lib/grade";
export type RequestReview = {
  rows: Pending[];
  score?: number;
  finish: (v: Notes) => void;
};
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
  parts,
  daily,
}: {
  request: RequestReview;
  test: string;
  summary?: string;
  parts?: RunnerPart[];
  daily?: NonNullable<IeltsDaily[keyof IeltsDaily]>;
}) {
  const rows = [...original].sort(
    (a, b) => Number(!b.ok && b.s) - Number(!a.ok && a.s),
  );
  const [step, set] = useState(1),
    [index, next] = useState(0);
  const [notes, write] = useStore<Notes>("reflection-" + test, {});
  const row = rows[index],
    key = JSON.stringify([row.ref, row.k, row.v]);
  const item = notes[key] ?? { thought: "", cause: "", rule: "" };
  const field = step === 2 ? "thought" : "rule";
  const match = parts
    ?.flatMap((part) =>
      part.groups.flatMap((group) =>
        group.questions.map((question) => ({ part, group, question })),
      ),
    )
    .find(({ question: q }) => q.gk?.ref === row.ref && q.gk.k === row.k);
  const { part, group, question } = match ?? {};
  const paragraphs =
    part?.paragraphs ??
    (daily && "paragraphs" in daily ? daily.paragraphs : undefined);
  const audio =
    part?.listening ?? (daily && "audioUrl" in daily ? daily : undefined);
  const options = question?.options?.length
    ? question.options
    : (group?.sharedOptions ?? daily?.options ?? row.o);
  const source = step > 1 && (paragraphs?.length || audio);
  const top = useRef<HTMLElement>(null);
  useEffect(() => {
    top.current?.scrollIntoView({ block: "start" });
  }, [index, step]);
  return (
    <main
      ref={top}
      className={
        "mx-auto w-full min-w-0 p-3 sm:p-6 [overflow-wrap:anywhere] " +
        (source
          ? "grid items-start gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] max-w-[1600px]"
          : "max-w-2xl")
      }
    >
      {source ? (
        <article
          key={part?.id ?? daily?.title}
          aria-label="Savol manbasi"
          className="card min-w-0 space-y-4 p-4 sm:p-6 lg:sticky lg:top-4 lg:max-h-[calc(100dvh-2rem)] lg:overflow-y-auto"
        >
          <h2 className="text-xl font-bold">{part?.title ?? daily?.title}</h2>
          {paragraphs?.map((para, i) => (
            <p
              key={i}
              className="whitespace-pre-wrap font-serif text-lg leading-8"
            >
              {para.label && <strong>{para.label}. </strong>}
              {para.text}
            </p>
          ))}
          {audio && (
            <>
              <p className="whitespace-pre-wrap">{audio.context}</p>
              {audio.audioUrl && (
                <audio controls className="w-full" src={audio.audioUrl} />
              )}
            </>
          )}
        </article>
      ) : null}
      <section className="min-w-0 space-y-5 py-2">
        {summary && <h2 className="text-2xl font-bold">{summary}</h2>}
        <p className="text-sm font-bold">Xatolar tahlili · {step}/4</p>
        {step === 1 ? (
          <>
            <h1 className="text-2xl font-bold">
              Tahlil qilamiz · {rows.length} ta javob
            </h1>
            {rows.map((r) => (
              <div className="card p-4" key={r.i}>
                {r.i + 1}. {r.p}
                <p className="font-bold">
                  {r.v} ·{" "}
                  {r.ok
                    ? "Ishonchsiz to‘g‘ri"
                    : r.s
                      ? "Ishonchli xato"
                      : "Xato"}
                </p>
              </div>
            ))}
            <button className="btn-primary" onClick={() => set(2)}>
              Tahlilni boshlash
            </button>
          </>
        ) : (
          <>
            <div className="card space-y-3 whitespace-pre-wrap p-4 sm:p-6">
              <p className="text-sm font-bold">
                {index + 1} / {rows.length}
                {question && " · " + question.number + "-savol"}
              </p>
              <p className="leading-7">
                {group?.instructions ?? daily?.instructions}
              </p>
              {group?.title && <h3 className="font-bold">{group.title}</h3>}
              {group?.table && (
                <div className="overflow-x-auto">
                  <table>
                    <thead>
                      <tr>
                        {group.table.head.map((t, i) => (
                          <th key={i} className="border p-2">
                            {t}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {group.table.rows.map((cells, i) => (
                        <tr key={i}>
                          {cells.map((t, j) => (
                            <td key={j} className="border p-2">
                              {t}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              <h2 className="text-lg font-semibold leading-7">
                {question?.prompt || daily?.prompt || row.p}
              </h2>
              {options?.map((o) => (
                <p
                  key={o.value}
                  className={
                    o.value === row.v
                      ? "rounded-xl bg-orange-500/15 p-2 font-semibold"
                      : "px-2"
                  }
                >
                  {o.value !== o.label &&
                    !o.label.startsWith(o.value + ".") &&
                    o.value + ". "}
                  {o.label}
                </p>
              ))}
              <p className="border-t pt-3 font-bold">Javobingiz — {row.v}</p>
            </div>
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
                  onChange={(e) =>
                    write({
                      ...notes,
                      [key]: { ...item, [field]: e.target.value },
                    })
                  }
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
                    finish(
                      Object.fromEntries(
                        rows.map((r) => [
                          r.i,
                          notes[JSON.stringify([r.ref, r.k, r.v])],
                        ]),
                      ),
                    );
                    write({});
                  }}
                >
                  {step === 4 && index === rows.length - 1
                    ? "Javob va dalilni ko‘rish"
                    : "Davom etish"}
                </button>
              </>
            )}
            <button className="btn-secondary" onClick={() => set(step - 1)}>
              Orqaga
            </button>
          </>
        )}
      </section>
    </main>
  );
}
