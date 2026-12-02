"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Trophy } from "lucide-react";
import { olympiadHref, olympiadState, useBoard, useOlympiads, type Olympiad } from "@/lib/olympiad";
import { cn } from "@/lib/utils";
import { Container, PageHeader } from "../AppShell";
import { useNow } from "../useNow";

const fmt = (iso: string) => new Date(iso).toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const STATE = { soon: ["Kutilmoqda", "bg-amber-400/40 text-ink-900"], live: ["Hozir ochiq", "bg-emerald-500/25 text-emerald-900"], done: ["Yakunlangan", "bg-ink-900/10 text-ink-700"] } as const;

/** Weekly Olympiad: jadval, qatnashish va reyting (server tekshirgan natijalar bo'yicha). */
export function SatOlympiad() {
  const now = useNow();
  const olys = useOlympiads("sat");
  const [pickedId, setPickedId] = useState<string | null>(null);
  const first = now && olys ? (olys.find((o) => olympiadState(o, now) === "live") ?? olys.find((o) => olympiadState(o, now) === "done") ?? olys[0]) : undefined;
  const picked: Olympiad | undefined = olys?.find((o) => o.id === pickedId) ?? first;
  const board = useBoard(picked?.id);
  const st = picked && now ? olympiadState(picked, now) : null;
  const mine = board?.find((r) => r.me);

  return (
    <Container className="max-w-5xl">
      <PageHeader eyebrow="SAT" title="Weekly Olympiad" desc="Har hafta bitta test — hamma bir xil sharoitda, imtihon rejimida yechadi. Reytingga faqat birinchi urinishingiz kiradi va natijani server tekshiradi." />
      {olys === null || !now ? (
        <div className="glass-3 h-48 animate-pulse" />
      ) : !olys.length ? (
        <div className="glass-3 p-8 text-center">
          <Trophy className="mx-auto h-9 w-9 text-amber-500" />
          <p className="mt-3 text-lg font-bold">Hali olimpiada e&apos;lon qilinmagan</p>
          <p className="mx-auto mt-1 max-w-md text-sm text-ink-600">Ustozlar navbatdagi olimpiadani belgilaganda, sana va test shu yerda ko&apos;rinadi.</p>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-[320px_minmax(0,1fr)]">
          <ul className="glass-3 space-y-1.5 p-3">
            {olys.map((o) => {
              const s = olympiadState(o, now);
              return (
                <li key={o.id}>
                  <button onClick={() => setPickedId(o.id)} aria-pressed={picked?.id === o.id} className={cn("w-full rounded-[16px] px-3.5 py-3 text-left transition-colors", picked?.id === o.id ? "bg-white shadow-md" : "hover:bg-white/60")}>
                    <span className="flex items-center justify-between gap-2">
                      <span className="truncate font-bold">{o.title}</span>
                      <span className={cn("chip shrink-0", STATE[s][1])}>{STATE[s][0]}</span>
                    </span>
                    <span className="mt-0.5 block text-[13px] text-ink-600">{fmt(o.starts_at)}</span>
                  </button>
                </li>
              );
            })}
          </ul>

          {picked && st && (
            <section className="glass-3 p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="text-3xl">{picked.title}</h2>
                  <p className="mt-1 text-sm text-ink-600">{picked.test_title && `${picked.test_title} · `}{fmt(picked.starts_at)} — {fmt(picked.ends_at)}</p>
                </div>
                {st === "live" && !mine && <Link href={olympiadHref(picked)} className="btn-primary shrink-0">Boshlash <ArrowRight className="h-4 w-4" /></Link>}
              </div>
              {st === "soon" && <p className="mt-4 rounded-2xl bg-white/50 p-4 text-sm text-ink-700">Olimpiada hali boshlanmagan. Boshlanish vaqti kelganda shu yerda &quot;Boshlash&quot; tugmasi chiqadi.</p>}
              {st === "live" && !mine && <p className="mt-4 rounded-2xl bg-white/50 p-4 text-sm text-ink-700">Test imtihon rejimida ochiladi: vaqt cheklangan, javoblar oxirida ko&apos;rsatiladi. Reytingga faqat <b>birinchi</b> urinishingiz kiradi — tayyor bo&apos;lgach boshlang.</p>}
              {st === "live" && mine && <p className="mt-4 rounded-2xl bg-brand-500/15 p-4 text-sm font-semibold">Siz qatnashdingiz. Hozirgi o&apos;rningiz: {mine.place}. Yakuniy o&apos;rin olimpiada tugagach aniq bo&apos;ladi.</p>}

              {st !== "soon" && (
                <>
                  <h3 className="mt-6 text-xl">Reyting{board?.[0] ? ` · ${board[0].participants} qatnashchi` : ""}</h3>
                  {board === null ? (
                    <div className="mt-3 h-24 animate-pulse rounded-2xl bg-white/50" />
                  ) : !board.length ? (
                    <p className="mt-2 text-sm text-ink-600">Hali hech kim topshirmagan.</p>
                  ) : (
                    <ol className="mt-3 space-y-1">
                      {board.map((r, i) => (
                        <li key={r.place} className={cn("flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-sm", r.me ? "bg-brand-500/15 font-bold" : "bg-white/50", r.me && r.place > 10 && i > 0 && "mt-3")}>
                          <span className="truncate"><span className="num mr-3 inline-block w-7">{r.place}.</span>{r.name}{r.me && " (siz)"}</span>
                          <span className="flex items-center gap-3"><span className="text-[13px] text-ink-600">{r.score}/{r.total}</span>{r.sat_score !== null && <span className="num text-base">{r.sat_score}</span>}</span>
                        </li>
                      ))}
                    </ol>
                  )}
                </>
              )}
            </section>
          )}
        </div>
      )}
    </Container>
  );
}
