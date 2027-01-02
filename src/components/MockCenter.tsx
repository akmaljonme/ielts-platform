"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { BookOpen, Check, ChevronRight, Headphones, Mic, PenLine, Timer } from "lucide-react";
import type { BuiltInMock } from "@/lib/builtin-list";
import { supabase } from "@/lib/account";
import { buildFlow } from "@/lib/exam-flow";
import { mockPartRef, questionCount, type ListeningForm, type MockForm } from "@/lib/custom";
import { useHidden, useHiddenReady } from "@/lib/hidden";
import { formatBand } from "@/lib/scoring";
import { useAttempts, type Attempt } from "@/lib/storage";
import { Container, PageHeader } from "./AppShell";
import { SkeletonCards } from "./Loading";
import { cn } from "@/lib/utils";
import { AiReview, type ReviewInput } from "./AiReview";
import { QUESTION_TYPE_LABELS } from "./skills";

interface Part { key: string; label: string; href: string; refs: string[] }
interface Mock { id: string; title: string; note?: string; missing?: number; parts: Part[]; meta?: [string, string][] }
const ICON = { Listening: Headphones, Reading: BookOpen, Writing: PenLine, Speaking: Mic } as const;

/** "Mock testlar" sahifasi: har bir test — alohida karta, ichidagi bo'limlarni birga yoki alohida ishlash mumkin. */
export function MockCenter({ builtIn: builtInList }: { builtIn: BuiltInMock[] }) {
  const hidden = useHidden();
  const hiddenReady = useHiddenReady();
  const [attempts] = useAttempts();
  const [custom, setCustom] = useState<{ id: string; title: string; form: MockForm }[] | null>(null);
  const [existing, setExisting] = useState<Set<string> | null>(null);
  const [forms, setForms] = useState<Record<string, ListeningForm>>({});

  useEffect(() => {
    let on = true;
    void supabase()
      .from("custom_tests")
      .select("id,title,form")
      .eq("exam", "ielts")
      .eq("kind", "mock")
      .eq("published", true)
      .order("created_at", { ascending: false })
      .then(({ data }) => on && setCustom((data as { id: string; title: string; form: MockForm }[]) ?? []));
    return () => {
      on = false;
    };
  }, []);

  // Mock'lar ichidagi qismlarning bazada hali ham bor-yo'qligini tekshiramiz:
  // o'chirilgan qismga havola bermaymiz, o'rniga kartada ogohlantirish chiqadi.
  useEffect(() => {
    if (!custom) return;
    let on = true;
    void (async () => {
      const ids = custom
        .flatMap((c) => [...(c.form.listening ?? []), ...(c.form.reading ?? []), c.form.writing1, c.form.writing2, c.form.speaking])
        .filter((x): x is string => Boolean(x));
      if (!ids.length) {
        if (on) setExisting(new Set());
        return;
      }
      const { data } = await supabase().from("custom_tests").select("id,form").eq("exam", "ielts").in("id", ids);
      const rows = (data ?? []) as { id: string; form: ListeningForm }[];
      if (!on) return;
      setForms(Object.fromEntries(rows.map((r) => [r.id, r.form])));
      setExisting(new Set(rows.map((r) => r.id)));
    })();
    return () => {
      on = false;
    };
  }, [custom]);

  const mocks = useMemo<Mock[]>(() => {
    const has = existing ?? new Set<string>();
    const fromTeachers: Mock[] = (custom ?? []).map((c) => {
      const f = c.form;
      const at = (part: string) => `/custom?id=${c.id}&part=${part}`;
      const l = (f.listening ?? []).filter((i) => has.has(i));
      const r = (f.reading ?? []).filter((i) => has.has(i));
      const w1 = Boolean(f.writing1 && has.has(f.writing1));
      const w2 = Boolean(f.writing2 && has.has(f.writing2));
      const sp = Boolean(f.speaking && has.has(f.speaking));
      const missing =
        (f.listening?.length ?? 0) - l.length +
        ((f.reading?.length ?? 0) - r.length) +
        (f.writing1 && !w1 ? 1 : 0) +
        (f.writing2 && !w2 ? 1 : 0) +
        (f.speaking && !sp ? 1 : 0);
      // Faqat Listening'dan iborat mock: kartaga savollar soni, davomiylik va audio holati yoziladi
      const onlyListening = l.length > 0 && !r.length && !w1 && !w2 && !sp;
      const meta: [string, string][] | undefined = onlyListening
        ? [
            ["Savollar", String(l.reduce((n, id) => n + questionCount(forms[id]?.groups ?? []), 0))],
            ["Qismlar", String(l.length)],
            ["Davomiyligi", `≈ ${l.length * 8} daqiqa`],
            ["Audio", f.listeningAudio || l.every((id) => forms[id]?.audioUrl) ? "Yuklangan" : "Brauzer ovozi"],
            ["Jihoz", "Quloqchin tavsiya etiladi"],
          ]
        : undefined;
      return {
        id: c.id, title: c.title, note: "Ustoz qo'shgan", missing, meta,
        parts: [
          l.length ? { key: "l", label: "Listening", href: at("listening"), refs: [mockPartRef(c.id, "listening")] } : null,
          r.length ? { key: "r", label: "Reading", href: at("reading"), refs: [mockPartRef(c.id, "reading")] } : null,
          w1 || w2
            ? { key: "w", label: "Writing", href: at("writing"), refs: [w1 && `custom:${f.writing1}`, w2 && `custom:${f.writing2}`].filter(Boolean) as string[] }
            : null,
          sp ? { key: "s", label: "Speaking", href: at("speaking"), refs: [`custom:${f.speaking}`] } : null,
        ].filter(Boolean) as Part[],
      };
    });
    // Saytdagi tayyor testlar: bir xil tartib raqamli bo'limlar bitta "Test"ga yig'iladi
    const builtIn: Mock[] = builtInList.map((b, i) => {
      const show = (id?: string) => (id && !hidden.has(id) ? id : null);
      const l = show(b.l), r = show(b.r), s = show(b.s), w1 = show(b.w1), w2 = show(b.w2);
      return {
        id: `built-${i}`, title: `Test ${i + 1}`,
        parts: [
          l ? { key: "l", label: "Listening", href: `/listening/mock/${l}`, refs: [l] } : null,
          r ? { key: "r", label: "Reading", href: `/reading/mock/${r}`, refs: [r] } : null,
          w1 || w2
            ? {
                key: "w", label: "Writing",
                href: `/writing/exam?${w1 ? `w1=${w1}` : ""}${w1 && w2 ? "&" : ""}${w2 ? `w2=${w2}` : ""}`,
                refs: [w1, w2].filter(Boolean) as string[],
              }
            : null,
          s ? { key: "s", label: "Speaking", href: `/speaking/mock/${s}`, refs: [s] } : null,
        ].filter(Boolean) as Part[],
      };
    });
    return [...fromTeachers, ...builtIn].map(m => ({...m, parts: m.parts.filter(p => p.label === "Reading" || p.label === "Listening")})).filter((m) => m.parts.length);
  }, [custom, hidden, builtInList, existing, forms]);

  /** Listening -> Reading -> Writing -> Speaking ketma-ket, imtihon rejimida. Bitta bo'limli mock ham to'g'ridan-to'g'ri imtihon rejimida ochiladi. */
  const flowOf = (m: Mock) => {
    const seq = m.parts.map((p) => p.href);
    return seq.length ? buildFlow(seq, m.id.startsWith("built-") ? "/mocks" : `/custom?id=${m.id}`) : null;
  };
  // Ikkala ro'yxat ham kelguncha skelet ko'rsatiladi (yashirilgan testlar bir lahza ko'rinib qolmasin)
  const ready = hiddenReady && custom !== null && existing !== null;
  const roundHalf = (n: number) => Math.round(n * 2) / 2;
  /** Bo'lim bandi: bitta urinish yoki Writing'da Task 2 ikki baravar og'irroq */
  const bandOfPart = (refs: string[]) => {
    const bs = refs.map((r) => attempts.find((a) => a.refId === r && typeof a.band === "number")?.band ?? null);
    if (bs.length === 2 && bs[0] !== null && bs[1] !== null) return roundHalf((bs[0] + 2 * bs[1]) / 3);
    const known = bs.filter((b): b is number => b !== null);
    return known.length ? known[known.length - 1] : null;
  };
  /** Bo'lim topshirilganmi — band hali chiqmagan (baholanmagan) urinish ham hisoblanadi */
  const takenOfPart = (refs: string[]) => attempts.some((a) => refs.includes(a.refId));
  /** Mock ostidagi AI ustoz: shu mock bo'limlaridagi oxirgi urinishlarning xatolaridan tahlil tayyorlaydi */
  const reviewOf = (m: Mock): ReviewInput | null => {
    const hits = m.parts
      .map((p) => ({ p, a: attempts.find((x) => p.refs.includes(x.refId) && (x.score !== undefined || x.band !== undefined)) }))
      .filter((x): x is { p: Part; a: Attempt } => !!x.a);
    if (!hits.length) return null;
    const byType: Record<string, { correct: number; total: number }> = {};
    for (const { a } of hits)
      for (const [k, v] of Object.entries(a.byType ?? {})) {
        byType[k] ??= { correct: 0, total: 0 };
        byType[k].correct += v.correct;
        byType[k].total += v.total;
      }
    const wrong = hits.flatMap(({ a }) => a.wrong ?? []);
    if (!wrong.length && !Object.keys(byType).length) return null;
    return {
      exam: "ielts",
      title: m.title,
      score: hits.map(({ p, a }) => `${p.label}: ${typeof a.band === "number" ? `Band ${formatBand(a.band)}` : `${a.score ?? 0}/${a.total ?? 0}`}`).join(" · "),
      byType: Object.entries(byType).slice(0, 20).map(([type, v]) => ({ type: QUESTION_TYPE_LABELS[type] ?? type, correct: v.correct, total: v.total })),
      wrong: wrong.map((w) => ({ ...w, type: QUESTION_TYPE_LABELS[w.type] ?? w.type })),
    };
  };

  return (
    <Container>
      <PageHeader image="/brand/icons/mock.webp" eyebrow="Mock testlar" title="Mock testlar" desc="Reading va Listening ochiq. Writing va Speaking — tez orada." />
      {!ready && <SkeletonCards n={3} />}
      <div className={cn("grid gap-4 sm:grid-cols-2 lg:grid-cols-3", !ready && "hidden")}>
        {mocks.map((m) => {
          const bands = m.parts.map((p) => bandOfPart(p.refs));
          const taken = m.parts.map((p) => takenOfPart(p.refs));
          const done = taken.filter(Boolean).length;
          // Umumiy band faqat to'rtala bo'lim baholanganda: o'rtacha, eng yaqin 0.5 ga
          const overall = m.parts.length === 4 && bands.every((b) => b !== null) ? roundHalf((bands as number[]).reduce((a, b) => a + b, 0) / 4) : null;
          return (
            <section key={m.id} className="card flex flex-col p-0">
              <div className="border-b-2 border-ink-100 p-5">
                <h2 className="plain-heading text-xl font-extrabold">{m.title}</h2>
                <div className="mt-1 text-xs font-semibold text-ink-500">
                  {m.note ? `${m.note} · ` : ""}{done === 0 ? "Hali boshlanmagan" : done === m.parts.length ? "Hammasi bajarilgan" : `${done}/${m.parts.length} bo'lim bajarilgan`}
                </div>
                {m.missing ? (
                  <div className="mt-1 text-xs font-semibold text-amber-700">{m.missing} ta qism topilmadi (o&apos;chirilgan) — ustozga xabar bering.</div>
                ) : null}
                {overall !== null && (
                  <div className="mt-2 text-sm font-extrabold">Overall (taxminiy): {formatBand(overall)}</div>
                )}
              </div>
              <ul className="p-2">
                {m.parts.map((p, i) => {
                  const Icon = ICON[p.label.split(" ")[0] as keyof typeof ICON] ?? BookOpen;
                  const band = bands[i];
                  return (
                    <li key={p.key}>
                      <Link href={p.href} className="group flex items-center gap-3 rounded-2xl px-3 py-3 transition-colors hover:bg-ink-100">
                        <Icon className="h-[18px] w-[18px] shrink-0 text-ink-500" />
                        <span className="flex-1 font-bold">{p.label}</span>
                        {band !== null ? (
                          <span className="chip bg-emerald-500/15 font-bold text-emerald-700"><Check className="h-3 w-3" strokeWidth={3} /> {formatBand(band)}</span>
                        ) : taken[i] ? (
                          <span className="chip bg-ink-100 font-bold text-ink-600">Baholanmagan</span>
                        ) : (
                          <span className="text-xs font-bold text-ink-500 group-hover:text-ink-900">Boshlash</span>
                        )}
                        <ChevronRight className="h-4 w-4 text-ink-400" />
                      </Link>
                    </li>
                  );
                })}
              </ul>
              {m.meta && (
                <dl className="mx-5 mb-4 grid gap-2 rounded-2xl bg-ink-100 p-4 text-sm">
                  {m.meta.map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-3">
                      <dt className="text-ink-500">{k}</dt>
                      <dd className="text-right font-bold">{v}</dd>
                    </div>
                  ))}
                </dl>
              )}
              <div className="flex-1" />
              {flowOf(m) && (
                <div className="border-t-2 border-ink-100 p-3">
                  <Link href={flowOf(m)!} className="btn-primary w-full">
                    <Timer className="h-4 w-4" /> {m.parts.length > 1 ? "Ketma-ket ishlash" : "Imtihonni boshlash"}
                  </Link>
                </div>
              )}
              {(() => {
                const r = reviewOf(m);
                return r ? (
                  <div className="px-3 pb-3">
                    <AiReview input={r} />
                  </div>
                ) : null;
              })()}
            </section>
          );
        })}
      </div>
      {ready && mocks.length === 0 && <div className="card p-8 text-center text-sm text-ink-600">Hozircha mock test yo&apos;q.</div>}
    </Container>
  );
}
