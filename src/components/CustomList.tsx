"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { supabase } from "@/lib/account";
import type { CustomKind } from "@/lib/custom";

/** Bo'lim sahifasida: admin qo'shgan testlar ro'yxati. Test bo'lmasa, hech narsa ko'rsatmaydi. */
/** `title` va `hint` — sarlavha va izohni almashtirish (masalan, to'liq mocklar uchun). */
export function CustomList({ kind, className, title = "Qo'shimcha testlar", hint = "Ustozlaringiz qo'shgan yangi testlar." }: { kind: CustomKind; className?: string; title?: string; hint?: string }) {
  const [rows, setRows] = useState<{ id: string; title: string }[]>([]);

  useEffect(() => {
    let on = true;
    void supabase()
      .from("custom_tests")
      .select("id,title")
      .eq("exam", "ielts")
      .eq("kind", kind)
      .eq("published", true)
      .order("created_at", { ascending: false })
      .then(({ data }) => on && setRows((data as { id: string; title: string }[]) ?? []));
    return () => {
      on = false;
    };
  }, [kind]);

  if (!rows.length) return null;
  return (
    <section className={className}>
      <h2 className="h-section">{title}</h2>
      <p className="mt-2 text-sm text-ink-600">{hint}</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {rows.map((r) => (
          <Link key={r.id} href={`/custom?id=${r.id}`} className="card group flex items-center justify-between gap-3 p-5">
            <span className="min-w-0 font-bold">{r.title}</span>
            <ArrowUpRight className="h-4 w-4 shrink-0 text-ink-500 transition group-hover:rotate-45 group-hover:text-ink-900" />
          </Link>
        ))}
      </div>
    </section>
  );
}
