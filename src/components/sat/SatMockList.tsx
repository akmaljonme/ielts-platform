"use client";
import Link from "next/link";
import { ArrowRight, Clock, Coffee } from "lucide-react";
import type { SatHubData } from "@/content/sat";
import { useAttempts } from "@/lib/storage";
import { useHidden } from "@/lib/hidden";
import { Container, PageHeader } from "../AppShell";
import { AiReview, type ReviewInput } from "../AiReview";
import { SAT_DOMAIN_LABELS } from "../skills";

export function SatMockList({ data: all }: { data: SatHubData }) {
  const [attempts] = useAttempts();
  const hidden = useHidden();
  const data = { ...all, mocks: all.mocks.filter((m) => !hidden.has(m.id)) };
  /** Mock ostidagi AI ustoz: oxirgi urinishning xatolaridan tahlil tayyorlaydi */
  const reviewOf = (title: string, id: string): ReviewInput | null => {
    const a = attempts.find((x) => x.refId === id && (x.satScore !== undefined || x.score !== undefined));
    if (!a) return null;
    const byType = Object.entries(a.byType ?? {}).slice(0, 20).map(([d, v]) => ({ type: SAT_DOMAIN_LABELS[d] ?? d, ...v }));
    if (!a.wrong?.length && !byType.length) return null;
    return {
      exam: "sat",
      title,
      wrong: a.wrong ?? [],
      score: a.satScore !== undefined ? `${a.satScore} (${a.score ?? 0}/${a.total ?? 0} to'g'ri)` : `${a.score ?? 0}/${a.total ?? 0}`,
      byType,
    };
  };
  return (
    <Container className="max-w-5xl">
      <PageHeader image="/brand/icons/mock.webp" eyebrow="Digital SAT" title="To'liq mock testlar" desc="Haqiqiy imtihon tartibida: ikki Reading & Writing moduli, 10 daqiqa tanaffus, ikki Math moduli. Oxirida taxminiy 400–1600 ball va yo'nalishlar bo'yicha tahlil." />
      <div className="card mb-6 grid divide-y divide-ink-900/10 text-sm sm:grid-cols-5 sm:divide-x sm:divide-y-0">
        {[
          ["R&W · Modul 1", "27 savol · 32 daq"],
          ["R&W · Modul 2", "27 savol · 32 daq"],
          ["Tanaffus", "10 daqiqa"],
          ["Math · Modul 1", "22 savol · 35 daq"],
          ["Math · Modul 2", "22 savol · 35 daq"],
        ].map(([t, d], i) => (
          <div key={t} className="flex items-center gap-3 p-4 sm:block">
            <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-ink-900/[0.07] text-xs font-semibold sm:mb-2">{i === 2 ? <Coffee className="h-4 w-4" /> : i > 2 ? i : i + 1}</div>
            <div>
              <div className="font-semibold">{t}</div>
              <div className="text-xs text-ink-500">{d}</div>
            </div>
          </div>
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {data.mocks.map((m) => {
          const tries = attempts.filter((a) => a.refId === m.id && a.satScore);
          const best = tries.length ? Math.max(...tries.map((t) => t.satScore ?? 0)) : null;
          return (
            <div key={m.id} className="card p-7">
              <div className="flex items-start justify-between">
                <div>
                  <div className="num text-3xl">{m.title}</div>
                  <div className="mt-1 flex items-center gap-1.5 text-sm text-ink-500"><Clock className="h-4 w-4" /> 98 savol · 2 soat 14 daqiqa</div>
                </div>
                {best !== null && (
                  <div className="text-right">
                    <div className="text-[11px] text-ink-500">Eng yaxshi</div>
                    <div className="num text-4xl tabular-nums">{best}</div>
                  </div>
                )}
              </div>
              <Link href={`/sat/test/${m.id}`} className="btn-primary mt-6 w-full py-3">
                {tries.length ? "Qayta yechish" : "Boshlash"} <ArrowRight className="h-4 w-4" />
              </Link>
              {tries.length > 0 && <div className="mt-2 text-center text-xs text-ink-500">{tries.length} marta urinilgan</div>}
              {(() => {
                const r = reviewOf(m.title, m.id);
                return r ? (
                  <div className="mt-4">
                    <AiReview input={r} />
                  </div>
                ) : null;
              })()}
            </div>
          );
        })}
        <div className="card grid place-items-center border-dashed p-7 text-center text-sm text-ink-500">Yangi mock testlar tez orada qo&apos;shiladi</div>
      </div>
    </Container>
  );
}
