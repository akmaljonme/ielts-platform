"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { supabase } from "@/lib/account";
import { compileRunner, compileSat, compileWriting, KIND_HOME, type CustomRow } from "@/lib/custom";
import { drillAsModule } from "@/content/sat";
import { TestRunner } from "./runner/TestRunner";
import { SatRunner } from "./sat/SatRunner";
import { WritingEditor } from "./WritingEditor";

/** Admin panel orqali qo'shilgan testni bazadan o'qib, tegishli test dvigatelida ochadi. */
export function CustomTest() {
  const id = useSearchParams().get("id");
  /** undefined = yuklanmoqda, null = topilmadi */
  const [row, setRow] = useState<CustomRow | null | undefined>(undefined);

  useEffect(() => {
    let on = true;
    void supabase()
      .from("custom_tests")
      .select("*")
      .eq("id", id ?? "")
      .maybeSingle()
      .then(({ data }) => on && setRow((data as CustomRow | null) ?? null));
    return () => {
      on = false;
    };
  }, [id]);

  if (row === undefined)
    return (
      <div className="grid min-h-screen place-items-center">
        <Loader2 className="h-6 w-6 animate-spin text-ink-500" />
      </div>
    );

  if (!row)
    return (
      <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center p-4">
        <div className="card p-8">
          <h1 className="text-4xl">Test topilmadi</h1>
          <p className="mt-3 text-sm text-ink-600">Bu test o&apos;chirilgan yoki yashirilgan bo&apos;lishi mumkin.</p>
          <Link href="/dashboard" className="btn-primary mt-6">Bosh sahifaga qaytish</Link>
        </div>
      </div>
    );

  if (row.kind === "writing") return <WritingEditor prompt={compileWriting(row)} backHref={KIND_HOME.writing} />;
  if (row.kind === "sat-rw" || row.kind === "sat-math") {
    const d = compileSat(row);
    return <SatRunner kind="sat-drill" refId={d.id} title={d.title} modules={[drillAsModule(d)]} backHref={KIND_HOME[row.kind]} />;
  }
  const cfg = compileRunner(row);
  return cfg ? <TestRunner {...cfg} /> : null;
}
