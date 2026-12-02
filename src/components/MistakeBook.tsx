"use client";
import { SaveButton } from "./SaveButton";
import { useMemo, useState } from "react";
import Link from "next/link";
import { Check, RotateCcw } from "lucide-react";
import { forExam } from "@/lib/progress";
import { useAttempts, useStore } from "@/lib/storage";
import { cn, fmtDate } from "@/lib/utils";
import { Container, PageHeader, useExam } from "./AppShell";

interface Row {
  key: string;
  n: number;
  type: string;
  prompt: string;
  yours: string;
  correct: string;
  title: string;
  at: number;
}

/**
 * Xatolar daftari: testlarda noto'g'ri javob berilgan savollar bir joyda.
 * Ma'lumot haqiqiy urinishlardan olinadi (attempts[].wrong); "O'zlashtirdim" belgilari hisobda saqlanadi.
 */
export function MistakeBook({ embedded }: { embedded?: boolean } = {}) {
  const [navExam] = useExam();
  const [all] = useAttempts();
  // Qaysi imtihon xatolari: o'quvchi tanlamagan bo'lsa — oxirgi xatoli test qaysi imtihondan bo'lsa, o'sha
  const [pick, setPick] = useState<"ielts" | "sat" | null>(null);
  const latest = all.find((a) => a.wrong?.some((w) => w.yours.trim()));
  // Yorliq ichida — menyuda tanlangan imtihon (sahifaning boshqa yorliqlari bilan bir xil bo'lsin)
  const exam = embedded ? navExam : (pick ?? (latest ? (latest.kind.startsWith("sat") ? "sat" : "ielts") : navExam));
  const counts = {
    ielts: forExam(all, "ielts").reduce((n, a) => n + (a.wrong?.filter((w) => w.yours.trim()).length ?? 0), 0),
    sat: forExam(all, "sat").reduce((n, a) => n + (a.wrong?.filter((w) => w.yours.trim()).length ?? 0), 0),
  };
  const [done, setDone] = useStore<string[]>("mistakes-done", []);
  const [type, setType] = useState("all");
  const [showDone, setShowDone] = useState(false);
  const sat = exam === "sat";

  const rows = useMemo<Row[]>(
    () =>
      forExam(all, exam).flatMap((a) =>
        (a.wrong ?? []).filter((w) => w.yours.trim()).map((w) => ({ key: `${a.id}:${w.n}`, n: w.n, type: w.type, prompt: w.prompt, yours: w.yours, correct: w.correct, title: a.title, at: a.at })),
      ),
    [all, exam],
  );
  const doneSet = useMemo(() => new Set(done), [done]);
  const open = rows.filter((r) => !doneSet.has(r.key));
  const byType = useMemo(() => {
    const m = new Map<string, number>();
    for (const r of open) m.set(r.type, (m.get(r.type) ?? 0) + 1);
    return [...m].sort((a, b) => b[1] - a[1]);
  }, [open]);
  const shown = (showDone ? rows.filter((r) => doneSet.has(r.key)) : open).filter((r) => type === "all" || r.type === type);

  const toggle = (key: string) => setDone((d) => (d.includes(key) ? d.filter((x) => x !== key) : [key, ...d].slice(0, 3000)));

  // `embedded` — "Saved & Mistakes" sahifasining yorlig'i ichida: sarlavhasiz va tashqi ramkasiz
  const Wrap = embedded ? Bare : Container;
  return (
    <Wrap>
      {!embedded && (
        <PageHeader
          eyebrow={sat ? "Digital SAT" : "IELTS Academic"}
          title="Xatolar daftari"
          desc="Testlarda noto'g'ri javob bergan savollaringiz shu yerda to'planadi. Har birini qayta ko'rib chiqing va tushunganingizdan so'ng “O'zlashtirdim” deb belgilang."
        />
      )}

      {!embedded && counts.ielts > 0 && counts.sat > 0 && (
        <div className="mb-4 flex w-fit rounded-full bg-[var(--glass-strong)] p-1 text-sm font-bold">
          {(["ielts", "sat"] as const).map((e) => (
            <button key={e} onClick={() => { setPick(e); setType("all"); }} aria-pressed={exam === e} className={cn("rounded-full px-5 py-1.5 uppercase transition-colors", exam === e ? "bg-ink-900 text-white" : "text-ink-600 hover:text-ink-900")}>
              {e}
            </button>
          ))}
        </div>
      )}

      {rows.length === 0 ? (
        <div className="card p-8 text-center">
          <div className="text-lg font-extrabold">Hozircha xatolar yo&apos;q</div>
          <p className="mx-auto mt-2 max-w-md text-sm text-ink-600">Test yoki mashq yechganingizdan so&apos;ng noto&apos;g&apos;ri javoblar o&apos;zi shu yerga tushadi. Bu yangi imkoniyat — undan oldin yechilgan testlarning xatolari saqlanmagan.</p>
          <Link href={sat ? "/sat/mock" : "/mocks"} className="btn-primary mt-5">
            Test yechish
          </Link>
        </div>
      ) : (
        <>
          <div className="card grid grid-cols-2 divide-ink-900/10 sm:grid-cols-3 sm:divide-x">
            <div className="p-5">
              <div className="num text-3xl">{open.length}</div>
              <div className="mt-1 text-xs text-ink-500">Ko&apos;rib chiqilmagan xato</div>
            </div>
            <div className="p-5">
              <div className="num text-3xl">{rows.length - open.length}</div>
              <div className="mt-1 text-xs text-ink-500">O&apos;zlashtirilgan</div>
            </div>
            <div className="col-span-2 p-5 sm:col-span-1">
              <div className="truncate text-lg font-extrabold">{byType[0]?.[0] ?? "—"}</div>
              <div className="mt-1 text-xs text-ink-500">Eng ko&apos;p xato qilinayotgan savol turi{byType[0] ? ` · ${byType[0][1]} ta` : ""}</div>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <select value={type} onChange={(e) => setType(e.target.value)} aria-label="Savol turi" className="input w-auto py-2 text-sm">
              <option value="all">Hamma savol turlari</option>
              {[...new Set(rows.map((r) => r.type))].map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
            <div className="flex rounded-full bg-[var(--glass-strong)] p-1 text-sm font-bold">
              {[
                [false, `Ko'rib chiqish (${open.length})`],
                [true, `O'zlashtirilgan (${rows.length - open.length})`],
              ].map(([v, label]) => (
                <button key={String(v)} onClick={() => setShowDone(v as boolean)} aria-pressed={showDone === v} className={cn("rounded-full px-4 py-1.5 transition-colors", showDone === v ? "bg-ink-900 text-white" : "text-ink-600 hover:text-ink-900")}>
                  {label}
                </button>
              ))}
            </div>
          </div>

          <ul className="mt-4 space-y-3">
            {shown.slice(0, 150).map((r) => (
              <li key={r.key} className="card p-5">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-ink-500">
                  <span className="chip bg-ink-100 text-ink-700">{r.type}</span>
                  <span className="min-w-0 truncate">
                    {r.title} · {r.n}-savol
                  </span>
                  <span className="ml-auto shrink-0">{fmtDate(r.at, true)}</span>
                </div>
                <p className="mt-3 whitespace-pre-line text-[15px] leading-relaxed text-ink-900">{r.prompt}</p>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  <div className="rounded-2xl bg-red-500/10 px-4 py-2.5 text-sm">
                    <div className="text-xs font-bold text-red-700">Sizning javobingiz</div>
                    <div className="mt-0.5 font-semibold">{r.yours || "Javob berilmagan"}</div>
                  </div>
                  <div className="rounded-2xl bg-emerald-500/15 px-4 py-2.5 text-sm">
                    <div className="text-xs font-bold text-emerald-700">To&apos;g&apos;ri javob</div>
                    <div className="mt-0.5 font-semibold">{r.correct}</div>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap justify-end gap-2">
                  <SaveButton item={{ key: r.key, exam, type: r.type, prompt: r.prompt, yours: r.yours, correct: r.correct, title: `${r.title} · ${r.n}-savol` }} />
                  <button onClick={() => toggle(r.key)} className={doneSet.has(r.key) ? "btn-ghost btn-sm" : "btn-secondary btn-sm"}>
                    {doneSet.has(r.key) ? <RotateCcw className="h-3.5 w-3.5" /> : <Check className="h-3.5 w-3.5" />}
                    {doneSet.has(r.key) ? "Qayta ko'rib chiqishga qaytarish" : "O'zlashtirdim"}
                  </button>
                </div>
              </li>
            ))}
          </ul>
          {shown.length === 0 && <div className="card mt-4 p-8 text-center text-sm text-ink-600">{showDone ? "Hali hech bir xato o'zlashtirilgan deb belgilanmagan." : "Bu bo'limda ko'rib chiqilmagan xato qolmadi. Barakalla!"}</div>}
          {shown.length > 150 && <p className="mt-3 text-center text-xs text-ink-500">Oxirgi 150 ta ko&apos;rsatilmoqda.</p>}
        </>
      )}
    </Wrap>
  );
}

function Bare({ children }: { children: React.ReactNode }) {
  return <div>{children}</div>;
}
