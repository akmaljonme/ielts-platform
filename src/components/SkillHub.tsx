"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/account";
import { label } from "@/lib/learning";
import { useHiddenReady } from "@/lib/hidden";
import { mockPartRef } from "@/lib/custom";
import { useHidden } from "@/lib/hidden";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Circle, Lock, GraduationCap, PlayCircle, MessageSquareText, Video, Layers, FileText, Trophy } from "lucide-react";
import type { HubData } from "@/content";
import { useAttempts, type Attempt } from "@/lib/storage";
import { formatBand } from "@/lib/scoring";
import { cn } from "@/lib/utils";
import { QUESTION_TYPE_LABELS } from "./skills";
import { Container, PageHeader } from "./AppShell";

const PASS = 0.7; // bosqich "o'zlashtirildi" deb hisoblanadigan chegara

function best(attempts: Attempt[], refId: string) {
  const mine = attempts.filter((a) => a.refId === refId && a.total);
  if (!mine.length) return null;
  return mine.reduce((b, a) => ((a.score ?? 0) / (a.total ?? 1) > (b.score ?? 0) / (b.total ?? 1) ? a : b));
}

type Entry = { id: string; title: string; types: string[]; mock: boolean };

function usePublished(skill: "reading" | "listening") {
  const [catalog, setCatalog] = useState<{ skill: string; rows: Entry[]; failed: boolean }>();
  useEffect(() => {
    let active = true;
    void supabase().from("custom_tests")
      .select("id,title,kind,groups:form->groups,reading:form->reading,listening:form->listening")
      .eq("exam", "ielts").eq("published", true).in("kind", [skill, "mock"])
      .order("created_at", { ascending: false })
      .then(({ data, error }) => {
        if (!active) return;
        const rows = (data ?? []).flatMap((r): Entry[] => {
          const mock = r.kind === "mock";
          if (mock && (!Array.isArray(r[skill]) || !r[skill].length)) return [];
          const types = new Set<string>();
          if (Array.isArray(r.groups)) {
            for (const g of r.groups) {
              if (g && typeof g === "object" && !Array.isArray(g) && typeof g.type === "string" && Array.isArray(g.questions) && g.questions.length) types.add(g.type);
            }
          }
          return [{ id: r.id, title: r.title, mock, types: [...types] }];
        });
        setCatalog({ skill, rows, failed: !!error });
      });
    return () => { active = false; };
  }, [skill]);
  return catalog?.skill === skill ? catalog : undefined;
}

export function SkillHub({ skill, data: all }: { skill: "reading" | "listening"; data: HubData }) {
  const hidden = useHidden();
  // Admin yashirgan testlar ko'rsatilmaydi
  const data = { ...all, drills: all.drills.filter((d) => !hidden.has(d.id)), units: all.units.filter((u) => !hidden.has(u.id)), mocks: all.mocks.filter((m) => !hidden.has(m.id)) };
  const [attempts] = useAttempts();
  const isReading = skill === "reading";
  const unitName = isReading ? "Passage" : "Part";
  const unitPath = isReading ? "passages" : "sections";
  const accentBg = isReading ? "bg-sky-500/15 text-sky-700" : "bg-violet-500/15 text-violet-700";

  const unitDone = data.units.filter((u) => best(attempts, u.id)).length;
  const mockDone = data.mocks.filter((m) => best(attempts, m.id)).length;

  const ready = useHiddenReady();
  const catalog = usePublished(skill);
  const units = catalog?.rows.filter(r => !r.mock) ?? [];
  const mocks = catalog?.rows.filter(r => r.mock) ?? [];
  const types = [...new Set(units.flatMap(r => r.types))].filter(t => !data.drills.some(d => d.type === t));
  const completed = (row: Entry) => !!best(attempts, row.mock ? mockPartRef(row.id, skill) : "custom:" + row.id);

  // Eng zaif savol turi (barcha urinishlar bo'yicha)
  const typeStats: Record<string, { c: number; t: number }> = {};
  for (const a of attempts.filter((a) => a.kind.startsWith(skill)))
  {
    const stats = { ...a.byType };
    for (const [t, results] of Object.entries(a.responses ?? {})) {
      if (!stats[t]?.total && results.length) stats[t] = { total: results.length, correct: results.filter(Boolean).length };
    }
    const fallback: typeof stats = {};
    for (const answer of a.answers ?? []) {
      if (!answer.given?.trim() || answer.correct == null || stats[answer.type]?.total) continue;
      const row = fallback[answer.type] ??= { correct: 0, total: 0 };
      row.total++;
      if (answer.correct) row.correct++;
    }
    for (const [t, v] of Object.entries({ ...stats, ...fallback })) {
      if (!v.total) continue;
      typeStats[t] ??= { c: 0, t: 0 };
      typeStats[t].c += v.correct;
      typeStats[t].t += v.total;
    }
  }
  const weak = Object.entries(typeStats)
    .filter(([, v]) => v.t >= 3)
    .map(([t, v]) => ({ t, pct: v.c / v.t }))
    .sort((a, b) => a.pct - b.pct)[0];
  const weakDrill = weak && weak.pct < PASS ? data.drills.find((d) => d.type === weak.t) : undefined;

  const practiced = (t: string) => typeStats[t]?.t > 0;
  const allTypes = [...new Set([...data.drills.map(d => d.type), ...types])];
  const typeResult = (t: string) => practiced(t)
    ? Math.round(100 * typeStats[t].c / typeStats[t].t) + "% to‘g‘ri"
    : "Hali ishlanmagan";
  const stages = [
    { n: 1, title: "Savol turlari", desc: "Javob berilgan savol turlari", done: allTypes.filter(practiced).length, total: allTypes.length, icon: Layers, anchor: "#types" },
    { n: 2, title: isReading ? "Passage'lar" : "Bo'limlar (Parts)", desc: isReading ? "Alohida passage'larni yeching" : "Alohida bo'limlarni tinglang", done: unitDone + units.filter(completed).length, total: data.units.length + units.length, icon: FileText, anchor: "#units" },
    { n: 3, title: "Mock testlar", desc: "Haqiqiy imtihon formatida to'liq test", done: mockDone + mocks.filter(completed).length, total: data.mocks.length + mocks.length, icon: Trophy, anchor: "#mocks" },
  ];

  if (!ready || !catalog) return <Container><p role="status">Mashqlar yuklanmoqda…</p></Container>;
  const recommended = catalog.failed || (!stages[0].total && !stages[1].total) ? undefined : stages.find(s => s.total > s.done)?.n;
  const card = (r: Entry) => (
    <Link key={r.id} className="card flex items-center justify-between gap-3 p-5"
      href={`/custom?id=${r.id}${r.mock ? "&part=" + skill : ""}`}>
      <span className="min-w-0 break-words font-semibold">{r.title}
        <span className="mt-1 block text-sm font-normal text-ink-600">
          {r.mock ? skill === "reading" ? "Reading" : "Listening" : r.types.map(label).join(" · ")}
        </span>
      </span>
      {completed(r) ? <CheckCircle2 aria-label="Bajarildi" className="shrink-0 text-emerald-600" /> : <ArrowRight className="shrink-0" />}
    </Link>
  );
  return (
    <Container>
      {catalog.failed && <p role="alert">Testlarni yuklab bo‘lmadi. <button className="underline" onClick={() => location.reload()}>Qayta urinish</button></p>}
      <PageHeader image={isReading ? "/brand/sections/reading.webp" : "/brand/sections/listening.webp"}
        eyebrow={isReading ? "Reading" : "Listening"}
        title={isReading ? "Reading — bosqichma-bosqich" : "Listening — bosqichma-bosqich"}
        desc="Avval savol turlarini o'zlashtiring, keyin alohida bo'limlarni, so'ng to'liq mock testni yeching. Istalgan bosqichdan boshlashingiz mumkin — bu faqat tavsiya."
      />

      {/* Yo'l xaritasi */}
      <div className="card mb-10 overflow-hidden">
        <div className="grid divide-y divide-ink-900/10 md:grid-cols-[repeat(auto-fit,minmax(240px,1fr))] md:divide-x md:divide-y-0">
          {stages.filter(s => s.total > 0).map((s) => {
            const complete = s.done === s.total && s.total > 0;
            const rec = s.n === recommended;
            return (
              <a key={s.n} href={s.anchor} className={cn("group relative block p-5 transition", rec ? "bg-white/60" : "hover:bg-white/40")}>
                {rec && <span className="chip float-right mb-2 bg-ink-900 text-white">Shundan boshlang</span>}
                <div className="flex items-center gap-3">
                  <div className={cn("grid h-11 w-11 place-items-center rounded-full num text-lg", complete ? "bg-emerald-500/15 text-emerald-700" : rec ? "bg-ink-900 text-white" : "bg-ink-900/[0.07]")}>
                    {complete ? <CheckCircle2 className="h-5 w-5" /> : s.n}
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-ink-500">{s.n}-bosqich</div>
                    <div className="font-bold">{s.title}</div>
                  </div>
                </div>
                <p className={cn("mt-2 text-sm", rec ? "text-ink-800" : "text-ink-600")}>{s.desc}</p>
                <div className="mt-3 flex items-center gap-2">
                  <div className={cn("h-1.5 flex-1 overflow-hidden rounded-full", "bg-ink-900/10")}>
                    <div className={cn("h-full transition-all", complete ? "bg-emerald-500" : "bg-ink-900")} style={{ width: `${(s.done / Math.max(s.total, 1)) * 100}%` }} />
                  </div>
                  <span className="text-xs font-semibold text-ink-600">
                    {s.total?s.done+"/"+s.total:"Mashqlarni ko‘rish"}
                  </span>
                </div>
              </a>
            );
          })}
        </div>
      </div>

      {weakDrill && (
        <Link href={`/${skill}/types/${weakDrill.id}`} className="mb-10 flex items-center gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm hover:bg-amber-100">
          <MessageSquareText className="h-5 w-5 text-amber-700" />
          <div>
            <b>Zaif joyingiz:</b> {QUESTION_TYPE_LABELS[weak!.t]} — to&apos;g&apos;ri javoblar {Math.round(weak!.pct * 100)}%. Shu turni alohida mashq qiling.
          </div>
          <ArrowRight className="ml-auto h-4 w-4" />
        </Link>
      )}

      {stages[0].total > 0 && <>
      {/* 1-bosqich */}
      <SectionTitle id="types" n={1} title="Savol turlari bo'yicha mashq" desc="Savol turini tanlang va shu turdagi savollar qatnashgan testni oching." />
      <div className="mb-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {types.map(t => {
          const matches = units.filter(r => r.types.includes(t));
          return <details key={t} className="card self-start p-4">
            <summary className="cursor-pointer font-semibold">{label(t)} · {matches.length} ta test <span className="mt-1 block text-sm font-normal">{typeResult(t)}</span></summary>
            <div className="mt-3 grid gap-2">{matches.map(card)}</div>
          </details>;
        })}
        {data.drills.map((d) => {
          const b = best(attempts, d.id);
          const pct = b ? Math.round(((b.score ?? 0) / (b.total ?? 1)) * 100) : null;
          return (
            <Link key={d.id} href={`/${skill}/types/${d.id}`} className="card group p-5 transition hover:-translate-y-0.5 hover:bg-white/75">
              <div className="flex items-start justify-between">
                <div className="eyebrow text-ink-500">{QUESTION_TYPE_LABELS[d.type] ?? d.type} · {typeResult(d.type)}</div>
                <Status pct={pct} />
              </div>
              <div className="mt-2 font-semibold text-ink-900">{d.title}</div>
              <div className="mt-3 flex items-center justify-between text-xs text-ink-500">
                <span>{d.count} savol</span>
                <span className="flex items-center gap-1 font-semibold text-brand-600 opacity-0 transition group-hover:opacity-100">
                  Boshlash <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          );
        })}
      </div>

      </>}
      {stages[1].total > 0 && <>
      {/* 2-bosqich */}
      <SectionTitle
        id="units"
        n={2}
        title={isReading ? "Alohida passage'lar" : "Alohida bo'limlar"}
        desc={isReading ? "Matnni tanlang va savollarga javob bering." : "Yechgandan so'ng skript va har bir javobning joyi ko'rsatiladi."}
      />
      <div className="mb-12 grid gap-3 md:grid-cols-2">
        {units.map(card)}
        {data.units.map((u) => {
          const b = best(attempts, u.id);
          const pct = b ? Math.round(((b.score ?? 0) / (b.total ?? 1)) * 100) : null;
          return (
            <Link key={u.id} href={`/${skill}/${unitPath}/${u.id}`} className="card group flex items-center gap-4 p-5 transition hover:-translate-y-0.5 hover:bg-white/75">
              <div className={cn("grid h-12 w-12 shrink-0 place-items-center rounded-full num text-xl", accentBg)}>{u.part}</div>
              <div className="min-w-0 flex-1">
                <div className="text-xs text-ink-500">
                  {unitName} {u.part} · {u.count} savol {u.difficulty ? `· ${u.difficulty}` : ""} {!isReading && u.topic ? `· ${u.topic} aksent` : ""}
                </div>
                <div className="truncate font-semibold">{u.title}</div>
                {u.hasVideo && (
                  <span className="chip mt-1 bg-sky-50 text-sky-700">
                    <Video className="h-3 w-3" /> Video tushuntirish
                  </span>
                )}
              </div>
              <Status pct={pct} />
            </Link>
          );
        })}
      </div>

      </>}
      {stages[2].total > 0 && <>
      {/* 3-bosqich */}
      <SectionTitle id="mocks" n={3} title="Mock testlar" desc="Ikki rejim: qattiq Imtihon rejimi va AI yordamli Mashq rejimi." />
      <div className="grid gap-3 md:grid-cols-2">
        {mocks.map(card)}
        {data.mocks.map((m) => {
          const tries = attempts.filter((a) => a.refId === m.id);
          const bestBand = tries.length ? Math.max(...tries.map((t) => t.band ?? 0)) : null;
          return (
            <div key={m.id} className="card p-5">
              <div className="flex items-start justify-between">
                <div>
                  <div className="font-bold">{m.title}</div>
                  <div className="text-xs text-ink-500">
                    40 savol · {isReading ? "60 daqiqa · 3 passage" : "~30 daqiqa · 4 bo'lim"}
                  </div>
                </div>
                {bestBand !== null && (
                  <div className="text-right">
                    <div className="text-[11px] text-ink-500">Eng yaxshi</div>
                    <div className="num text-3xl font-semibold">{formatBand(bestBand)}</div>
                  </div>
                )}
              </div>
              <div className="mt-4 flex gap-2">
                <Link href={`/${skill}/mock/${m.id}`} className="btn-primary flex-1">
                  <Lock className="h-4 w-4" /> Imtihon / Mashq
                </Link>
              </div>
              {tries.length > 0 && <div className="mt-2 text-xs text-ink-500">{tries.length} marta urinilgan</div>}
            </div>
          );
        })}
        <div className="card grid place-items-center border-dashed p-5 text-center text-sm text-ink-500">
          <GraduationCap className="mb-1 h-6 w-6" />
          Yangi mock testlar tez orada qo&apos;shiladi
        </div>
      </div>
      </>}
      {!catalog.failed && !stages.some(s => s.total) && <p>Hozircha mashqlar mavjud emas.</p>}
    </Container>
  );
}

function SectionTitle({ id, n, title, desc }: { id: string; n: number; title: string; desc: string }) {
  return (
    <div id={id} className="mb-4 scroll-mt-24">
      <div className="flex items-center gap-2">
        <span className="grid h-8 w-8 place-items-center rounded-full bg-ink-900 num text-sm text-white">{n}</span>
        <h2 className="text-3xl">{title}</h2>
      </div>
      <p className="mt-1 text-sm text-ink-600">{desc}</p>
    </div>
  );
}

function Status({ pct }: { pct: number | null }) {
  if (pct === null) return <Circle className="h-5 w-5 shrink-0 text-ink-300" />;
  return (
    <span className={cn("chip shrink-0", pct >= 70 ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700")}>
      {pct >= 70 ? <CheckCircle2 className="h-3.5 w-3.5" /> : <PlayCircle className="h-3.5 w-3.5" />} {pct}%
    </span>
  );
}
