"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2, Circle } from "lucide-react";
import { supabase } from "@/lib/account";
import { useAttempts } from "@/lib/storage";
import { Container, PageHeader } from "../AppShell";

const KIND: Record<string, string> = { "sat-rw": "Reading & Writing", "sat-math": "Math", "sat-mock": "To'liq mock" };

/** Kurs bo'limi: admin shu kursga biriktirgan testlar, tartib bilan. */
export function SatCourse({ slug, title, desc }: { slug: string; title: string; desc: string }) {
  const [rows, setRows] = useState<{ slug: string; list: { id: string; title: string; kind: string }[] } | null>(null);
  const [attempts] = useAttempts();
  useEffect(() => {
    let on = true;
    void supabase().from("custom_tests").select("id,title,kind").eq("course", slug).eq("published", true).order("created_at", { ascending: true })
      .then(({ data }) => on && setRows({ slug, list: (data as { id: string; title: string; kind: string }[]) ?? [] }));
    return () => {
      on = false;
    };
  }, [slug]);
  const list = rows?.slug === slug ? rows.list : null;
  const done = new Set(attempts.map((a) => a.refId));
  const solved = (list ?? []).filter((r) => done.has(`custom:${r.id}`)).length;

  return (
    <Container className="max-w-4xl">
      <PageHeader eyebrow="Kurs" title={title} desc={desc} />
      <div className="glass-3 p-5 sm:p-6">
        {list === null ? (
          <div className="h-32 animate-pulse rounded-2xl bg-white/50" />
        ) : !list.length ? (
          <div className="py-8 text-center">
            <p className="text-lg font-bold">Kurs darslari tayyorlanmoqda</p>
            <p className="mx-auto mt-2 max-w-md text-sm text-ink-600">Ustozlar testlarni qo&apos;shganda shu yerda tartib bilan ko&apos;rinadi. Hozircha mashqlarni Question Bank bo&apos;limidan yeching.</p>
            <Link href="/sat/bank" className="btn-primary mt-4">Question Bank</Link>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm font-bold">{solved}/{list.length} bajarildi</span>
              <div className="h-2 w-40 overflow-hidden rounded-full bg-ink-200"><div className="h-full rounded-full" style={{ width: `${(solved / list.length) * 100}%`, backgroundImage: "var(--btn-grad)" }} /></div>
            </div>
            <ol className="mt-4 space-y-2">
              {list.map((r, i) => (
                <li key={r.id}>
                  <Link href={`/custom?id=${r.id}`} className="group flex items-center gap-3 rounded-[18px] bg-white/55 px-4 py-3.5 transition hover:bg-white">
                    {done.has(`custom:${r.id}`) ? <CheckCircle2 className="h-5 w-5 shrink-0 text-brand-600" /> : <Circle className="h-5 w-5 shrink-0 text-ink-300" />}
                    <span className="num w-7 shrink-0 text-ink-500">{String(i + 1).padStart(2, "0")}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-bold">{r.title}</span>
                      <span className="block text-[13px] text-ink-600">{KIND[r.kind] ?? r.kind}</span>
                    </span>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-ink-400 transition group-hover:rotate-45 group-hover:text-ink-900" />
                  </Link>
                </li>
              ))}
            </ol>
          </>
        )}
      </div>
    </Container>
  );
}
