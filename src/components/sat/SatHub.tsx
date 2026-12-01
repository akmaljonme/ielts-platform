"use client";
import { CustomList } from "@/components/CustomList";
import { useHidden } from "@/lib/hidden";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Circle, Clock, Layers, PlayCircle, Timer, Trophy } from "lucide-react";
import type { SatHubData } from "@/content/sat";
import { useAttempts, type Attempt } from "@/lib/storage";
import { cn } from "@/lib/utils";
import { Container, PageHeader } from "../AppShell";
import { SAT_DOMAIN_LABELS } from "../skills";

const PASS = 0.7;
const bestOf = (attempts: Attempt[], refId: string) => {
  const mine = attempts.filter((a) => a.refId === refId && a.total);
  return mine.length ? Math.max(...mine.map((a) => (a.score ?? 0) / (a.total ?? 1))) : null;
};

export function SatHub({ section, data: all }: { section: "rw" | "math"; data: SatHubData }) {
  const hidden = useHidden();
  const data = { ...all, drills: all.drills.filter((d) => !hidden.has(d.id)), modules: all.modules.filter((m) => !hidden.has(m.id)) };
  const [attempts] = useAttempts();
  const drills = data.drills.filter((d) => d.section === section);
  const modules = data.modules.filter((m) => m.section === section);
  const isRw = section === "rw";
  const tint = isRw ? "bg-brand-500/15 text-brand-700" : "bg-red-500/15 text-red-700";

  const drillDone = drills.filter((d) => (bestOf(attempts, d.id) ?? 0) >= PASS).length;
  const modDone = modules.filter((m) => bestOf(attempts, m.id) !== null).length;
  const mockDone = attempts.some((a) => a.kind === "sat-mock");
  const recommended = drillDone < drills.length ? 1 : modDone < modules.length ? 2 : 3;

  const stages = [
    { n: 1, title: "Ko'nikmalar", desc: "Har bir savol turini strategiyasi bilan alohida mashq qiling", done: drillDone, total: drills.length, icon: Layers, href: "#skills" },
    { n: 2, title: "Modullar", desc: isRw ? "27 savol · 32 daqiqa — bitta to'liq modul" : "22 savol · 35 daqiqa — bitta to'liq modul", done: modDone, total: modules.length, icon: Timer, href: "#modules" },
    { n: 3, title: "To'liq mock", desc: "4 modul, tanaffus va taxminiy 400–1600 ball", done: mockDone ? 1 : 0, total: 1, icon: Trophy, href: "/sat/mock" },
  ];

  // Domen bo'yicha guruhlash
  const domains = [...new Set(drills.map((d) => d.domain))];

  return (
    <Container>
      <PageHeader image={isRw ? "/brand/icons/sat-rw.webp" : "/brand/icons/sat-math.webp"}
        eyebrow={`Digital SAT · ${isRw ? "Reading and Writing" : "Math"}`}
        title={isRw ? "Reading & Writing" : "Math"}
        desc="Avval ko'nikmalarni birma-bir o'zlashtiring, keyin to'liq modul yeching, so'ng mock testga o'ting. Istalgan bosqichdan boshlash mumkin."
      />

      <div className="card mb-12 grid overflow-hidden md:grid-cols-3">
        {stages.map((s, i) => {
          const complete = s.done === s.total && s.total > 0;
          const rec = s.n === recommended;
          return (
            <Link key={s.n} href={s.href} className={cn("group relative block p-6 transition hover:bg-white/50", i > 0 && "border-t border-ink-900/10 md:border-l md:border-t-0", rec && "bg-white/60")}>
              {rec && <span className="chip absolute right-5 top-5 bg-ink-900 text-white">Shundan boshlang</span>}
              <div className={cn("grid h-11 w-11 place-items-center rounded-full", complete ? "bg-emerald-500/15 text-emerald-700" : tint)}>
                {complete ? <CheckCircle2 className="h-5 w-5" /> : <s.icon className="h-5 w-5" />}
              </div>
              <div className="eyebrow mt-4 text-ink-500">{s.n}-bosqich</div>
              <div className="num text-2xl">{s.title}</div>
              <p className="mt-1 text-sm text-ink-600">{s.desc}</p>
              <div className="mt-4 flex items-center gap-2">
                <div className="h-1 flex-1 overflow-hidden rounded-full bg-ink-900/10">
                  <div className={cn("h-full rounded-full", complete ? "bg-emerald-500" : "bg-ink-900")} style={{ width: `${(s.done / Math.max(s.total, 1)) * 100}%` }} />
                </div>
                <span className="text-xs font-semibold text-ink-600">{s.done}/{s.total}</span>
              </div>
            </Link>
          );
        })}
      </div>

      <h2 id="skills" className="scroll-mt-28 text-3xl">Ko&apos;nikmalar bo&apos;yicha mashq</h2>
      <p className="mb-6 mt-1 text-sm text-ink-600">Har bir mashqda strategiya, 5 ta savol va batafsil izoh bor.</p>
      {domains.map((dom) => (
        <div key={dom} className="mb-8">
          <div className="eyebrow mb-3 text-ink-500">{SAT_DOMAIN_LABELS[dom]}</div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {drills
              .filter((d) => d.domain === dom)
              .map((d) => {
                const b = bestOf(attempts, d.id);
                return (
                  <Link key={d.id} href={`/sat/practice/${d.id}`} className="card group p-5 transition hover:-translate-y-0.5 hover:bg-white/75">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="font-semibold">{d.title}</div>
                        <div className="text-sm text-ink-500">{d.titleUz}</div>
                      </div>
                      {b === null ? (
                        <Circle className="h-5 w-5 shrink-0 text-ink-300" />
                      ) : (
                        <span className={cn("chip shrink-0", b >= PASS ? "bg-emerald-500/15 text-emerald-700" : "bg-amber-500/20 text-amber-800")}>{Math.round(b * 100)}%</span>
                      )}
                    </div>
                    <div className="mt-4 flex items-center justify-between text-xs text-ink-500">
                      <span>{d.count} savol</span>
                      <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
                    </div>
                  </Link>
                );
              })}
          </div>
        </div>
      ))}

      <h2 id="modules" className="mt-12 scroll-mt-28 text-3xl">Modullar</h2>
      <p className="mb-6 mt-1 text-sm text-ink-600">Haqiqiy imtihondagi kabi bitta to&apos;liq modul. Imtihon yoki mashq rejimini tanlaysiz.</p>
      <div className="grid gap-3 md:grid-cols-2">
        {modules.map((m) => {
          const b = bestOf(attempts, m.id);
          return (
            <Link key={m.id} href={`/sat/module/${m.id}`} className="card group flex items-center gap-4 p-5 transition hover:-translate-y-0.5 hover:bg-white/75">
              <div className={cn("grid h-12 w-12 shrink-0 place-items-center rounded-full num text-xl", tint)}>{m.index}</div>
              <div className="min-w-0 flex-1">
                <div className="font-semibold">{m.title}</div>
                <div className="flex items-center gap-3 text-xs text-ink-500">
                  <span>{m.count} savol</span>
                  <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {m.minutes} daqiqa</span>
                </div>
              </div>
              {b === null ? <PlayCircle className="h-6 w-6 text-ink-300" /> : <span className="chip bg-ink-900 text-white">{Math.round(b * 100)}%</span>}
            </Link>
          );
        })}
      </div>
      <CustomList kind={section === "math" ? "sat-math" : "sat-rw"} className="mt-12" />
    </Container>
  );
}
