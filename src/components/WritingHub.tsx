"use client";
import { CustomList } from "@/components/CustomList";
import { useHidden } from "@/lib/hidden";
import { useState } from "react";
import Link from "next/link";
import { ArrowRight, BarChart3, FileText, PlayCircle } from "lucide-react";
import { useAttempts } from "@/lib/storage";
import { formatBand } from "@/lib/scoring";
import { cn } from "@/lib/utils";
import { Container, PageHeader } from "./AppShell";
import { TeacherNotes } from "./TeacherNotes";

const TYPE_LABELS: Record<string, string> = {
  "line-graph": "Line graph", "bar-chart": "Bar chart", "pie-chart": "Pie chart", table: "Table", process: "Process", map: "Map", mixed: "Mixed charts",
  opinion: "Opinion (Agree/Disagree)", discussion: "Discussion (Both views)", "advantages-disadvantages": "Advantages & Disadvantages",
  "problem-solution": "Problem & Solution", "two-part": "Two-part question",
};

type P = { id: string; task: 1 | 2; type: string; topic: string; prompt: string };

export function WritingHub({ prompts: all }: { prompts: P[] }) {
  const hidden = useHidden();
  const prompts = all.filter((p) => !hidden.has(p.id));
  const [task, setTask] = useState<1 | 2>(2);
  const [type, setType] = useState<string>("all");
  const [attempts] = useAttempts();
  const types = [...new Set(prompts.filter((p) => p.task === task).map((p) => p.type))];
  const list = prompts.filter((p) => p.task === task && (type === "all" || p.type === type));
  const wAttempts = attempts.filter((a) => a.kind === "writing");

  return (
    <Container>
      <PageHeader image="/brand/sections/writing.webp"
        eyebrow="Writing"
        title="Writing — AI tekshiruvi bilan"
        desc="Savol turini tanlang, esse yozing. AI xatolaringizni ko'rsatadi, 4 mezon bo'yicha band beradi va essengizning Band 8 versiyasini yozib beradi."
      >
        {wAttempts.length > 0 && (
          <div className="card px-5 py-3 text-center">
            <div className="text-xs text-ink-500">O&apos;rtacha band ({wAttempts.length} esse)</div>
            <div className="text-2xl font-semibold text-brand-700">
              {formatBand(Math.round((wAttempts.reduce((s, a) => s + (a.band ?? 0), 0) / wAttempts.length) * 2) / 2)}
            </div>
          </div>
        )}
      </PageHeader>
      <TeacherNotes exam="ielts" className="mb-6" />

      <div className="mb-5 inline-flex rounded-full bg-ink-900/[0.07] p-1">
        {([1, 2] as const).map((t) => (
          <button
            key={t}
            onClick={() => {
              setTask(t);
              setType("all");
            }}
            className={cn("flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition", task === t ? "bg-white text-ink-900 shadow-sm" : "text-ink-600 hover:bg-ink-50")}
          >
            {t === 1 ? <BarChart3 className="h-4 w-4" /> : <FileText className="h-4 w-4" />} Task {t}
          </button>
        ))}
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        {["all", ...types].map((t) => (
          <button
            key={t}
            onClick={() => setType(t)}
            className={cn("chip border py-1.5 text-sm transition", type === t ? "border-amber-400 bg-amber-50 text-amber-800" : "border-white/70 bg-white/50 text-ink-600 hover:bg-white/80")}
          >
            {t === "all" ? "Barcha turlar" : TYPE_LABELS[t] ?? t}
          </button>
        ))}
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {list.map((p) => {
          const done = wAttempts.filter((a) => a.refId === p.id);
          const bestBand = done.length ? Math.max(...done.map((d) => d.band ?? 0)) : null;
          return (
            <Link key={p.id} href={`/writing/${p.id}`} className="card group p-5 transition hover:-translate-y-0.5 hover:bg-white/75">
              <div className="flex items-center gap-2">
                <span className="chip bg-amber-50 text-amber-700">{TYPE_LABELS[p.type] ?? p.type}</span>
                <span className="chip bg-ink-100 text-ink-600">{p.topic}</span>
                {bestBand !== null && <span className="chip ml-auto bg-brand-50 font-bold text-brand-700">Band {formatBand(bestBand)}</span>}
              </div>
              <p className="mt-3 line-clamp-3 font-serif text-[15px] leading-relaxed text-ink-800">{p.prompt}</p>
              <div className="mt-3 flex items-center gap-1 text-sm font-semibold text-brand-600">
                {done.length ? <PlayCircle className="h-4 w-4" /> : null} {done.length ? "Qayta yozish" : "Yozishni boshlash"} <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
              </div>
            </Link>
          );
        })}
      </div>
      <p className="mt-8 text-sm text-ink-500">Writing bo&apos;yicha video darslar tez orada qo&apos;shiladi.</p>
      <CustomList kind="writing" className="mt-12" />
    </Container>
  );
}
