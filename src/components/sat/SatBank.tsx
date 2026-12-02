"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Search } from "lucide-react";
import type { SatHubData } from "@/content/sat";
import { supabase } from "@/lib/account";
import { useHidden } from "@/lib/hidden";
import { useAttempts } from "@/lib/storage";
import { cn } from "@/lib/utils";
import { Container, PageHeader } from "../AppShell";
import { SAT_DOMAIN_LABELS } from "../skills";

interface Item { ref: string; href: string; title: string; sub: string; section: "rw" | "math"; domain?: string; count?: number; group: string }

/** Question Bank: saytdagi barcha SAT mashqlari bitta ro'yxatda — bo'lim, yo'nalish va nom bo'yicha saralanadi. */
export function SatBank({ data }: { data: SatHubData }) {
  const hidden = useHidden();
  const [attempts] = useAttempts();
  const [custom, setCustom] = useState<Item[]>([]);
  const [section, setSection] = useState<"all" | "rw" | "math">("all");
  const [domain, setDomain] = useState("all");
  const [q, setQ] = useState("");

  useEffect(() => {
    let on = true;
    void supabase().from("custom_tests").select("id,title,kind").in("kind", ["sat-rw", "sat-math"]).eq("published", true).order("created_at", { ascending: false })
      .then(({ data: rows }) => on && setCustom(((rows as { id: string; title: string; kind: string }[]) ?? []).map((r) => ({
        ref: `custom:${r.id}`, href: `/custom?id=${r.id}`, title: r.title, sub: "Ustoz qo'shgan test", section: r.kind === "sat-math" ? "math" : "rw", group: "Ustoz testlari",
      }))));
    return () => {
      on = false;
    };
  }, []);

  const items: Item[] = [
    ...data.drills.filter((x) => !hidden.has(x.id)).map((x) => ({ ref: x.id, href: `/sat/practice/${x.id}`, title: x.title, sub: x.titleUz, section: x.section, domain: x.domain, count: x.count, group: "Ko'nikma mashqi" })),
    ...data.modules.filter((x) => !hidden.has(x.id)).map((x) => ({ ref: x.id, href: `/sat/module/${x.id}`, title: x.title, sub: `${x.minutes} daqiqa`, section: x.section, count: x.count, group: "Modul" })),
    ...custom,
  ];
  const best = (ref: string) => {
    const mine = attempts.filter((a) => a.refId === ref && a.total);
    return mine.length ? Math.max(...mine.map((a) => (a.score ?? 0) / (a.total ?? 1))) : null;
  };
  const domains = [...new Set(items.filter((i) => i.domain && (section === "all" || i.section === section)).map((i) => i.domain!))];
  const s = q.trim().toLowerCase();
  const shown = items.filter((i) => (section === "all" || i.section === section) && (domain === "all" || i.domain === domain) && (!s || `${i.title} ${i.sub}`.toLowerCase().includes(s)));
  const total = shown.reduce((n, i) => n + (i.count ?? 0), 0);

  return (
    <Container className="max-w-5xl">
      <PageHeader eyebrow="SAT" title="Question Bank" desc="Barcha mashqlar bir joyda. Bo'lim va yo'nalishni tanlang yoki nomi bo'yicha qidiring." />
      <div className="glass-3 p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2">
          {([["all", "Hammasi"], ["rw", "Reading & Writing"], ["math", "Math"]] as const).map(([k, label]) => (
            <button key={k} onClick={() => { setSection(k); setDomain("all"); }} aria-pressed={section === k} className={cn("rounded-full px-4 py-2 text-sm font-bold transition-colors", section === k ? "bg-ink-900 text-white" : "bg-white/60 hover:bg-white")}>{label}</button>
          ))}
          <select value={domain} onChange={(e) => setDomain(e.target.value)} aria-label="Yo'nalish" className="input w-auto py-2 text-sm">
            <option value="all">Barcha yo&apos;nalishlar</option>
            {domains.map((x) => <option key={x} value={x}>{SAT_DOMAIN_LABELS[x] ?? x}</option>)}
          </select>
          <label className="relative ml-auto min-w-[180px] flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Qidirish" aria-label="Qidirish" className="input py-2 pl-9 text-sm" />
          </label>
        </div>
        <p className="mt-3 text-[13px] text-ink-600">{shown.length} ta mashq{total > 0 && ` · ${total} ta savol`}</p>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {shown.map((i) => {
            const b = best(i.ref);
            return (
              <li key={i.ref}>
                <Link href={i.href} className="group flex h-full items-center gap-3 rounded-[18px] bg-white/55 px-4 py-3 transition hover:bg-white">
                  <span className={cn("grid h-10 w-10 shrink-0 place-items-center rounded-xl text-xs font-bold", i.section === "math" ? "bg-red-500/15 text-red-700" : "bg-brand-500/15 text-brand-700")}>{i.section === "math" ? "M" : "RW"}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-bold">{i.title}</span>
                    <span className="block truncate text-[13px] text-ink-600">{i.group}{i.domain ? ` · ${SAT_DOMAIN_LABELS[i.domain] ?? i.domain}` : ""}{i.count ? ` · ${i.count} savol` : ""}</span>
                  </span>
                  {b !== null && <span className={cn("chip shrink-0", b >= 0.7 ? "bg-emerald-500/20 text-emerald-800" : "bg-amber-400/40 text-ink-900")}>{Math.round(b * 100)}%</span>}
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-ink-400 transition group-hover:rotate-45 group-hover:text-ink-900" />
                </Link>
              </li>
            );
          })}
        </ul>
        {!shown.length && <p className="py-8 text-center text-sm text-ink-600">Hech narsa topilmadi. Saralashni o&apos;zgartirib ko&apos;ring.</p>}
      </div>
    </Container>
  );
}
