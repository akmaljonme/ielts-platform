"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useAttempts, useProfile, useSatProfile, useSavedWords } from "@/lib/storage";
import { accuracyByType, achievements, forExam, streak } from "@/lib/progress";
import { formatBand } from "@/lib/scoring";
import { cn, fmtDate } from "@/lib/utils";
import { Container, PageHeader, useExam } from "./AppShell";
import { QUESTION_TYPE_LABELS, SAT_DOMAIN_LABELS } from "./skills";
import { useNow } from "./useNow";
import { TrendChart } from "./ui/Charts";
import { Achievements } from "./dash/blocks";

const KIND_LABEL: Record<string, string> = {
  "reading-drill": "Reading · savol turi", "reading-passage": "Reading · passage", "reading-mock": "Reading · mock",
  "listening-drill": "Listening · savol turi", "listening-section": "Listening · bo'lim", "listening-mock": "Listening · mock", writing: "Writing",
  "sat-drill": "SAT · ko'nikma", "sat-module": "SAT · modul", "sat-mock": "SAT · mock",
};

export function Progress() {
  const [exam] = useExam();
  const [all] = useAttempts();
  const [words] = useSavedWords();
  const [profile] = useProfile();
  const [satProfile] = useSatProfile();
  const now = useNow();
  const [filter, setFilter] = useState("all");
  const sat = exam === "sat";
  const attempts = forExam(all, exam);

  const filters = sat
    ? [["all", "Hammasi"], ["sat-mock", "Mock"], ["sat-module", "Modullar"], ["sat-drill", "Ko'nikmalar"]]
    : [["all", "Hammasi"], ["reading", "Reading"], ["listening", "Listening"], ["writing", "Writing"]];
  const shown = attempts.filter((a) => filter === "all" || a.kind.startsWith(filter));

  // O'sish grafigi: IELTS — band berilgan urinishlar; SAT — mock ballari
  // SAT'da faqat to'liq mock (400–1600): bitta bo'lim balli (200–800) grafikda "pasayish" bo'lib ko'rinmasin
  const scored = [...shown].reverse().filter((a) => (sat ? a.kind === "sat-mock" && a.satScore : a.band));
  const points = scored.map((a) => ({ at: a.at, value: sat ? a.satScore! : a.band! }));

  const answered = attempts.reduce((n, a) => n + (a.total ?? 0), 0);
  const correct = attempts.reduce((n, a) => n + (a.score ?? 0), 0);
  const best = sat ? Math.max(0, ...attempts.filter((a) => a.kind === "sat-mock").map((a) => a.satScore ?? 0)) : Math.max(0, ...attempts.map((a) => a.band ?? 0));
  // O'qish vaqti: testlarga haqiqatan sarflangan vaqt yig'indisi
  const sec = attempts.reduce((n, a) => n + (a.durationSec ?? 0), 0);
  const studied = sec >= 3600 ? `${Math.floor(sec / 3600)} soat ${Math.round((sec % 3600) / 60)} daq` : sec >= 60 ? `${Math.round(sec / 60)} daq` : "—";
  const stats = [
    { label: "Bajarilgan mashq", value: String(attempts.length) },
    { label: "Yechilgan savol", value: String(answered) },
    { label: "O'rtacha aniqlik", value: answered ? `${Math.round((correct / answered) * 100)}%` : "—" },
    { label: sat ? "Eng yaxshi ball" : "Eng yaxshi band", value: best ? (sat ? String(best) : formatBand(best)) : "—" },
    { label: "Ketma-ket kun", value: String(streak(attempts, now)) },
    { label: "Testlarga sarflangan vaqt", value: studied },
  ];
  // Oxirgi 14 kun: har kuni yechilgan savollar va shundan to'g'risi
  const days = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(now || 0);
    d.setDate(d.getDate() - (13 - i));
    const key = d.toDateString();
    const mine = now ? attempts.filter((a) => new Date(a.at).toDateString() === key) : [];
    return { label: d.getDate(), wd: ["Ya", "Du", "Se", "Ch", "Pa", "Ju", "Sh"][d.getDay()], total: mine.reduce((n, a) => n + (a.total ?? 0), 0), correct: mine.reduce((n, a) => n + (a.score ?? 0), 0), sessions: mine.length };
  });
  const peak = Math.max(1, ...days.map((d) => d.total));
  const acc = accuracyByType(attempts);
  const labels = sat ? SAT_DOMAIN_LABELS : QUESTION_TYPE_LABELS;

  return (
    <Container>
      <PageHeader image="/brand/icons/results.webp" eyebrow={sat ? "Digital SAT" : "IELTS Academic"} title="Analytics" desc="Barcha urinishlaringiz, ball o'zgarishi va savol turlari bo'yicha aniqlik. Ma'lumot shu brauzerda saqlanadi." />

      <div className="stagger grid gap-4 *:min-w-0 lg:grid-cols-12">
        <div className="card grid grid-cols-2 divide-ink-900/10 sm:grid-cols-3 sm:divide-x lg:col-span-12 lg:grid-cols-6">
          {stats.map((s) => (
            <div key={s.label} className="p-5">
              <div className="text-3xl num">{s.value}</div>
              <div className="mt-1 text-xs text-ink-500">{s.label}</div>
            </div>
          ))}
        </div>

        <div className="card relative overflow-hidden p-6 lg:col-span-8">
          <span className="orb -right-20 -top-24 h-64 w-64 bg-amber-500/30" />
          <div className="relative flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="eyebrow text-ink-500">O&apos;sish grafigi</div>
              <h2 className="mt-1.5 text-2xl">{sat ? "Mock ballari" : "Band o'zgarishi"}</h2>
            </div>
            <div className="flex rounded-lg bg-ink-100 p-1 text-xs font-semibold">
              {filters.map(([k, l]) => (
                <button key={k} onClick={() => setFilter(k)} className={cn("rounded-md px-3 py-1.5 transition", filter === k ? "bg-white text-ink-900 shadow-sm" : "text-ink-500 hover:text-ink-800")}>
                  {l}
                </button>
              ))}
            </div>
          </div>
          <div className="relative mt-4">
            {points.length === 0 ? (
              <div className="grid h-60 place-items-center text-center">
                <div>
                  <p className="max-w-xs text-sm leading-relaxed text-ink-500">
                    {sat ? "Grafik to'liq mock testlardan quriladi. Birinchi mockni yechganingizdan so'ng shu yerda paydo bo'ladi." : "Grafik mock testlar va AI baholagan esselardan quriladi."}
                  </p>
                  <Link href={sat ? "/sat/mock" : "/reading#mocks"} className="btn-secondary btn-sm mt-4">
                    Mock testga o&apos;tish <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ) : (
              <TrendChart
                points={points}
                min={sat ? 400 : 4}
                max={sat ? 1600 : 9}
                target={sat ? satProfile.target : profile.target}
                color={sat ? "#0f7b6c" : "#3bb5a3"}
                format={(v) => (sat ? String(Math.round(v)) : formatBand(Math.round(v * 2) / 2))}
              />
            )}
          </div>
        </div>

        <div className="card p-6 lg:col-span-4">
          <div className="eyebrow text-ink-500">Aniqlik</div>
          <h2 className="mt-1.5 text-2xl">{sat ? "Yo'nalishlar bo'yicha" : "Savol turlari bo'yicha"}</h2>
          {acc.length === 0 ? (
            <p className="mt-6 text-sm leading-relaxed text-ink-500">Mashq bajarganingizdan so&apos;ng shu yerda tahlil paydo bo&apos;ladi.</p>
          ) : (
            <div className="mt-5 space-y-3.5">
              {acc.map((w) => (
                <div key={w.type} className="text-sm">
                  <div className="flex justify-between gap-3">
                    <span className="truncate">{labels[w.type] ?? w.type}</span>
                    <span className="shrink-0 font-mono text-xs tabular-nums text-ink-600">
                      {w.correct}/{w.total} · {Math.round(w.pct * 100)}%
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-ink-900/10">
                    <div className={cn("h-full rounded-full", w.pct >= 0.75 ? "bg-emerald-500" : w.pct >= 0.5 ? "bg-amber-500" : "bg-red-500")} style={{ width: `${Math.max(w.pct * 100, 3)}%` }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card p-6 lg:col-span-12">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="eyebrow text-ink-500">Faollik</div>
              <h2 className="mt-1.5 text-2xl">Oxirgi 14 kun</h2>
            </div>
            <div className="flex items-center gap-4 text-xs font-semibold text-ink-600">
              <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-brand-500" /> to&apos;g&apos;ri</span>
              <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-ink-900/20" /> xato</span>
              <span className="num text-sm text-ink-900">{days.reduce((n, d) => n + d.total, 0)} savol</span>
            </div>
          </div>
          <div className="mt-5 grid h-40 grid-cols-[repeat(14,minmax(0,1fr))] items-end gap-1.5 sm:gap-2.5" role="img" aria-label={`Oxirgi 14 kunda ${days.reduce((n, d) => n + d.total, 0)} ta savol yechilgan`}>
            {days.map((d, i) => (
              <div key={i} className="flex h-full flex-col justify-end" title={d.total ? `${d.total} savol, ${d.correct} tasi to'g'ri · ${d.sessions} mashq` : "Mashq qilinmagan"}>
                {d.total > 0 && <div className="num mb-1 text-center text-[11px] text-ink-600">{d.total}</div>}
                <div className="flex w-full flex-col justify-end overflow-hidden rounded-md bg-ink-900/[0.06]" style={{ height: `${Math.max((d.total / peak) * 100, 4)}%` }}>
                  <div className="bg-ink-900/20" style={{ height: `${d.total ? ((d.total - d.correct) / d.total) * 100 : 0}%` }} />
                  <div className="bg-brand-500" style={{ height: `${d.total ? (d.correct / d.total) * 100 : 0}%` }} />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-2 grid grid-cols-[repeat(14,minmax(0,1fr))] gap-1.5 text-center text-[11px] text-ink-500 sm:gap-2.5">
            {days.map((d, i) => <div key={i}><div className="font-bold text-ink-700">{d.label}</div><div className="hidden sm:block">{d.wd}</div></div>)}
          </div>
        </div>

        <Achievements items={achievements(all, words, now)} className="lg:col-span-12" />

        <div className="card overflow-hidden lg:col-span-12">
          <div className="p-6 pb-3">
            <div className="eyebrow text-ink-500">Tarix</div>
            <h2 className="mt-1.5 text-2xl">Barcha urinishlar</h2>
          </div>
          {shown.length === 0 ? (
            <p className="px-6 pb-8 text-sm text-ink-500">Hali urinishlar yo&apos;q.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-ink-900/10 text-left text-xs uppercase tracking-wider text-ink-500">
                    <th className="px-6 py-3 font-medium">Mashq</th>
                    <th className="px-4 py-3 font-medium">Turi</th>
                    <th className="px-4 py-3 font-medium">Rejim</th>
                    <th className="px-4 py-3 font-medium">Sana</th>
                    <th className="px-6 py-3 text-right font-medium">Natija</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink-900/[0.07]">
                  {shown.slice(0, 50).map((a) => (
                    <tr key={a.id} className="transition hover:bg-ink-900/[0.04]">
                      <td className="max-w-xs truncate px-6 py-3 font-medium">{a.title}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-ink-600">{KIND_LABEL[a.kind] ?? a.kind}</td>
                      <td className="px-4 py-3 text-ink-600">{a.mode === "exam" ? "Imtihon" : a.mode === "practice" ? "Mashq" : "—"}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-ink-600">{fmtDate(a.at, true)}</td>
                      <td className="whitespace-nowrap px-6 py-3 text-right font-mono tabular-nums">
                        {a.satScore ? a.satScore : a.band ? `Band ${formatBand(a.band)}` : ""}
                        {a.total ? <span className="ml-2 text-ink-500">{a.score}/{a.total}</span> : null}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </Container>
  );
}
