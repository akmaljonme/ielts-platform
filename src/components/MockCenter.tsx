"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { BookOpen, Check, ChevronRight, Headphones, Mic, PenLine, Timer } from "lucide-react";
import { listeningMocks } from "@/content/listening";
import { readingMocks } from "@/content/reading";
import { speakingMocks } from "@/content/speaking";
import { writingPrompts } from "@/content/writing";
import { supabase } from "@/lib/account";
import { buildFlow } from "@/lib/exam-flow";
import { mockPartRef, type MockForm } from "@/lib/custom";
import { useHidden, useHiddenReady } from "@/lib/hidden";
import { formatBand } from "@/lib/scoring";
import { useAttempts } from "@/lib/storage";
import { Container, PageHeader } from "./AppShell";
import { SkeletonCards } from "./Loading";
import { cn } from "@/lib/utils";

interface Part { key: string; label: string; href: string; ref: string }
interface Mock { id: string; title: string; note?: string; parts: Part[] }
const ICON = { Listening: Headphones, Reading: BookOpen, Writing: PenLine, Speaking: Mic } as const;

/** "Mock testlar" sahifasi: har bir test — alohida karta, ichidagi bo'limlarni birga yoki alohida ishlash mumkin. */
export function MockCenter() {
  const hidden = useHidden();
  const hiddenReady = useHiddenReady();
  const [attempts] = useAttempts();
  const [custom, setCustom] = useState<{ id: string; title: string; form: MockForm }[] | null>(null);

  useEffect(() => {
    let on = true;
    void supabase()
      .from("custom_tests")
      .select("id,title,form")
      .eq("kind", "mock")
      .eq("published", true)
      .order("created_at", { ascending: false })
      .then(({ data }) => on && setCustom((data as { id: string; title: string; form: MockForm }[]) ?? []));
    return () => {
      on = false;
    };
  }, []);

  const mocks = useMemo<Mock[]>(() => {
    const fromTeachers: Mock[] = (custom ?? []).map((c) => {
      const f = c.form;
      const at = (part: string) => `/custom?id=${c.id}&part=${part}`;
      return {
        id: c.id, title: c.title, note: "Ustoz qo'shgan",
        parts: [
          f.listening?.length ? { key: "l", label: "Listening", href: at("listening"), ref: mockPartRef(c.id, "listening") } : null,
          f.reading?.length ? { key: "r", label: "Reading", href: at("reading"), ref: mockPartRef(c.id, "reading") } : null,
          f.writing1 ? { key: "w1", label: f.writing2 ? "Writing Task 1" : "Writing", href: at("w1"), ref: `custom:${f.writing1}` } : null,
          f.writing2 ? { key: "w2", label: f.writing1 ? "Writing Task 2" : "Writing", href: at("w2"), ref: `custom:${f.writing2}` } : null,
          f.speaking ? { key: "s", label: "Speaking", href: at("speaking"), ref: `custom:${f.speaking}` } : null,
        ].filter(Boolean) as Part[],
      };
    });
    // Saytdagi tayyor testlar: bir xil tartib raqamli bo'limlar bitta "Test"ga yig'iladi
    const t1 = writingPrompts.filter((w) => w.task === 1);
    const t2 = writingPrompts.filter((w) => w.task === 2);
    const n = Math.max(readingMocks.length, listeningMocks.length, speakingMocks.length);
    const builtIn: Mock[] = Array.from({ length: n }, (_, i) => {
      const l = listeningMocks[i], r = readingMocks[i], s = speakingMocks[i], w1 = t1[i], w2 = t2[i];
      return {
        id: `built-${i}`, title: `Test ${i + 1}`,
        parts: [
          l && !hidden.has(l.id) ? { key: "l", label: "Listening", href: `/listening/mock/${l.id}`, ref: l.id } : null,
          r && !hidden.has(r.id) ? { key: "r", label: "Reading", href: `/reading/mock/${r.id}`, ref: r.id } : null,
          w1 && !hidden.has(w1.id) ? { key: "w1", label: "Writing Task 1", href: `/writing/${w1.id}`, ref: w1.id } : null,
          w2 && !hidden.has(w2.id) ? { key: "w2", label: "Writing Task 2", href: `/writing/${w2.id}`, ref: w2.id } : null,
          s && !hidden.has(s.id) ? { key: "s", label: "Speaking", href: `/speaking/mock/${s.id}`, ref: s.id } : null,
        ].filter(Boolean) as Part[],
      };
    });
    return [...fromTeachers, ...builtIn].filter((m) => m.parts.length);
  }, [custom, hidden]);

  /** Listening -> Reading -> Writing ketma-ket, imtihon rejimida (Speaking alohida). Bitta bo'limli mock ham to'g'ridan-to'g'ri imtihon rejimida ochiladi. */
  const flowOf = (m: Mock) => {
    const seq = m.parts.filter((p) => p.key !== "s").map((p) => p.href);
    return seq.length ? buildFlow(seq, m.id.startsWith("built-") ? "/mocks" : `/custom?id=${m.id}`) : null;
  };
  // Ikkala ro'yxat ham kelguncha skelet ko'rsatiladi (yashirilgan testlar bir lahza ko'rinib qolmasin)
  const ready = hiddenReady && custom !== null;
  const bandOf = (ref: string) => attempts.find((a) => a.refId === ref && typeof a.band === "number")?.band ?? null;

  return (
    <Container>
      <PageHeader image="/brand/icons/mock.webp" eyebrow="Mock testlar" title="Mock testlar" desc="Har bir test — to'liq imtihon. Bo'limlarni ketma-ket ishlab chiqing yoki faqat keraklisini tanlang: har biri alohida ochiladi va alohida baholanadi." />
      {!ready && <SkeletonCards n={3} />}
      <div className={cn("grid gap-4 sm:grid-cols-2 lg:grid-cols-3", !ready && "hidden")}>
        {mocks.map((m) => {
          const bands = m.parts.map((p) => bandOf(p.ref));
          const done = bands.filter((b) => b !== null).length;
          return (
            <section key={m.id} className="card flex flex-col p-0">
              <div className="border-b-2 border-ink-100 p-5">
                <h2 className="plain-heading text-xl font-extrabold">{m.title}</h2>
                <div className="mt-1 text-xs font-semibold text-ink-500">
                  {m.note ? `${m.note} · ` : ""}{done === 0 ? "Hali boshlanmagan" : done === m.parts.length ? "Hammasi bajarilgan" : `${done}/${m.parts.length} bo'lim bajarilgan`}
                </div>
              </div>
              <ul className="flex-1 p-2">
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
                        ) : (
                          <span className="text-xs font-bold text-ink-500 group-hover:text-ink-900">Boshlash</span>
                        )}
                        <ChevronRight className="h-4 w-4 text-ink-400" />
                      </Link>
                    </li>
                  );
                })}
              </ul>
              {flowOf(m) && (
                <div className="border-t-2 border-ink-100 p-3">
                  <Link href={flowOf(m)!} className="btn-primary w-full">
                    <Timer className="h-4 w-4" /> {m.parts.filter((p) => p.key !== "s").length > 1 ? "To'liq imtihon (ketma-ket)" : "Imtihonni boshlash"}
                  </Link>
                </div>
              )}
            </section>
          );
        })}
      </div>
      {ready && mocks.length === 0 && <div className="card p-8 text-center text-sm text-ink-600">Hozircha mock test yo&apos;q.</div>}
    </Container>
  );
}
