"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, Headphones, BookOpen, Loader2, Mic, PenLine } from "lucide-react";
import { supabase } from "@/lib/account";
import {
  compileMockSkill, compileRunner, compileSat, compileSatMock, compileSpeaking, compileWriting, KIND_HOME, mockPartRef,
  type CustomRow, type MockForm, type SatMockForm,
} from "@/lib/custom";
import { drillAsModule } from "@/content/sat";
import { formatBand } from "@/lib/scoring";
import { useAttempts } from "@/lib/storage";
import { cn } from "@/lib/utils";
import { TestRunner } from "./runner/TestRunner";
import { SatRunner } from "./sat/SatRunner";
import { SpeakingMockRunner } from "./SpeakingMockRunner";
import { WritingEditor } from "./WritingEditor";

function Center({ children }: { children: React.ReactNode }) {
  return <div className="grid min-h-screen place-items-center p-4">{children}</div>;
}
function NotFound() {
  return (
    <Center>
      <div className="card max-w-md p-8">
        <h1 className="text-4xl">Test topilmadi</h1>
        <p className="mt-3 text-sm text-ink-600">Bu test o&apos;chirilgan yoki yashirilgan bo&apos;lishi mumkin.</p>
        <Link href="/dashboard" className="btn-primary mt-6">Bosh sahifaga qaytish</Link>
      </div>
    </Center>
  );
}

/** Mock tarkibidagi testlarni yuklaydi (id -> qator). */
function useParts(ids: string[]) {
  const key = ids.join(",");
  const [state, setState] = useState<{ key: string; rows: Record<string, CustomRow> } | null>(null);
  useEffect(() => {
    let on = true;
    if (!key) return;
    void supabase()
      .from("custom_tests")
      .select("*")
      .in("id", key.split(","))
      .then(({ data }) => on && setState({ key, rows: Object.fromEntries(((data as CustomRow[]) ?? []).map((r) => [r.id, r])) }));
    return () => {
      on = false;
    };
  }, [key]);
  if (!key) return {};
  return state?.key === key ? state.rows : null;
}

/** Admin panel orqali qo'shilgan testni bazadan o'qib, tegishli test dvigatelida ochadi. */
export function CustomTest() {
  const params = useSearchParams();
  const id = params.get("id");
  const part = params.get("part");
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
      <Center>
        <Loader2 className="h-6 w-6 animate-spin text-ink-500" />
      </Center>
    );
  if (!row) return <NotFound />;

  if (row.kind === "mock") return <IeltsMock row={row} part={part} />;
  if (row.kind === "sat-mock") return <SatMock row={row} />;
  if (row.kind === "writing") return <WritingEditor prompt={compileWriting(row)} backHref={KIND_HOME.writing} />;
  if (row.kind === "speaking") {
    const m = compileSpeaking(row);
    return <SpeakingMockRunner mock={m} refId={m.id} />;
  }
  if (row.kind === "sat-rw" || row.kind === "sat-math") {
    const d = compileSat(row);
    return <SatRunner kind="sat-drill" refId={d.id} title={d.title} modules={[drillAsModule(d)]} backHref={KIND_HOME[row.kind]} />;
  }
  const cfg = compileRunner(row);
  return cfg ? <TestRunner {...cfg} /> : <NotFound />;
}

// ---------------- To'liq SAT mock ----------------

function SatMock({ row }: { row: CustomRow }) {
  const f = row.form as SatMockForm;
  const parts = useParts([...f.rw, ...f.math]);
  if (!parts)
    return (
      <Center>
        <Loader2 className="h-6 w-6 animate-spin text-ink-500" />
      </Center>
    );
  const pick = (ids: string[]) => ids.map((i) => parts[i]).filter(Boolean);
  const modules = compileSatMock({ rw: pick(f.rw), math: pick(f.math) });
  if (!modules.length) return <NotFound />;
  return <SatRunner kind="sat-mock" refId={`custom:${row.id}`} title={row.title} modules={modules} backHref="/sat" />;
}

// ---------------- To'liq IELTS mock ----------------

const roundHalf = (n: number) => Math.round(n * 2) / 2;

function IeltsMock({ row, part }: { row: CustomRow; part: string | null }) {
  const f = row.form as MockForm;
  const [attempts] = useAttempts();
  const parts = useParts([...f.listening, ...f.reading, f.writing1, f.writing2, f.speaking].filter(Boolean));
  if (!parts)
    return (
      <Center>
        <Loader2 className="h-6 w-6 animate-spin text-ink-500" />
      </Center>
    );
  const back = `/custom?id=${row.id}`;
  const pick = (ids: string[]) => ids.map((i) => parts[i]).filter(Boolean);
  const listening = pick(f.listening);
  const reading = pick(f.reading);
  const w1 = f.writing1 ? parts[f.writing1] : undefined;
  const w2 = f.writing2 ? parts[f.writing2] : undefined;
  const sp = f.speaking ? parts[f.speaking] : undefined;

  // Bo'limni ochish
  if (part === "listening" && listening.length) return <TestRunner {...compileMockSkill(row, "listening", listening)} />;
  if (part === "reading" && reading.length) return <TestRunner {...compileMockSkill(row, "reading", reading)} />;
  if (part === "w1" && w1) return <WritingEditor prompt={compileWriting(w1)} backHref={back} />;
  if (part === "w2" && w2) return <WritingEditor prompt={compileWriting(w2)} backHref={back} />;
  if (part === "speaking" && sp) {
    const m = compileSpeaking(sp);
    return <SpeakingMockRunner mock={m} refId={m.id} backHref={back} />;
  }

  // Umumiy ko'rinish: bo'limlar va natijalar (faqat mock yaratilgandan keyingi urinishlar hisoblanadi)
  const since = new Date(row.created_at).getTime();
  const band = (ref: string) => attempts.find((a) => a.refId === ref && a.at >= since && typeof a.band === "number")?.band ?? null;
  const bL = listening.length ? band(mockPartRef(row.id, "listening")) : null;
  const bR = reading.length ? band(mockPartRef(row.id, "reading")) : null;
  const b1 = w1 ? band(`custom:${w1.id}`) : null;
  const b2 = w2 ? band(`custom:${w2.id}`) : null;
  // Writing: Task 2 ikki baravar og'irroq
  const bW = w1 && w2 ? (b1 !== null && b2 !== null ? roundHalf((b1 + 2 * b2) / 3) : null) : (b1 ?? b2);
  const bS = sp ? band(`custom:${sp.id}`) : null;

  const sections = [
    listening.length && { key: "listening", icon: Headphones, name: "Listening", note: `${listening.length} ta qism · avtomatik tekshiriladi`, band: bL, block: "bg-red-500 text-ink-900", steps: [{ href: `${back}&part=listening`, label: "Boshlash", done: bL !== null }] },
    reading.length && { key: "reading", icon: BookOpen, name: "Reading", note: `${reading.length} ta matn · 60 daqiqa · avtomatik tekshiriladi`, band: bR, block: "bg-brand-500 text-white", steps: [{ href: `${back}&part=reading`, label: "Boshlash", done: bR !== null }] },
    (w1 || w2) && {
      key: "writing", icon: PenLine, name: "Writing", note: "AI to'rt mezon bo'yicha baholaydi", band: bW, block: "bg-amber-500 text-ink-900",
      steps: [w1 && { href: `${back}&part=w1`, label: "Task 1", done: b1 !== null }, w2 && { href: `${back}&part=w2`, label: "Task 2", done: b2 !== null }].filter(Boolean) as { href: string; label: string; done: boolean }[],
    },
    sp && { key: "speaking", icon: Mic, name: "Speaking", note: "Ovoz yoziladi, AI tinglab baholaydi", band: bS, block: "bg-ink-900 text-white", steps: [{ href: `${back}&part=speaking`, label: "Boshlash", done: bS !== null }] },
  ].filter(Boolean) as { key: string; icon: typeof Mic; name: string; note: string; band: number | null; block: string; steps: { href: string; label: string; done: boolean }[] }[];

  const bands = sections.map((s) => s.band);
  const overall = bands.length && bands.every((b) => b !== null) ? roundHalf((bands as number[]).reduce((a, b) => a + b, 0) / bands.length) : null;
  const doneCount = bands.filter((b) => b !== null).length;

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8">
      <Link href="/dashboard" className="btn-ghost btn-sm -ml-2 mb-4">
        <ArrowLeft className="h-4 w-4" /> Bosh sahifa
      </Link>
      <div className="eyebrow text-red-600">To&apos;liq mock imtihon</div>
      <h1 className="mt-2 text-4xl sm:text-5xl">{row.title}</h1>
      <p className="mt-3 text-[15px] font-medium text-ink-600">
        Bo&apos;limlarni istalgan tartibda topshiring — imtihonda tartib shunday: Listening, Reading, Writing, Speaking. Hammasi tugagach, umumiy band chiqadi.
      </p>

      <div className="mt-6 flex items-center gap-5 rounded-[24px] bg-ink-900 p-6 text-white">
        <div className="num text-7xl">{overall !== null ? formatBand(overall) : "—"}</div>
        <div>
          <div className="eyebrow text-amber-400">Umumiy band</div>
          <p className="mt-1 text-sm font-semibold text-white/75">
            {overall !== null ? "IELTS qoidasi bo'yicha: to'rt bo'lim (Listening, Reading, Writing, Speaking) bandlarining o'rtachasi, eng yaqin 0.5 ga yaxlitlangan. Writing va Speaking'ni AI baholagani uchun bu taxminiy natija." : `${doneCount} / ${sections.length} bo'lim topshirildi. Qolganlarini tugatsangiz, umumiy band chiqadi.`}
          </p>
        </div>
      </div>

      <div className="mt-4 space-y-3">
        {sections.map((s) => (
          <div key={s.key} className="card flex flex-wrap items-center gap-4 p-5">
            <span className={cn("grid h-12 w-12 shrink-0 place-items-center rounded-2xl", s.block)}>
              <s.icon className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-lg font-extrabold">{s.name}</div>
              <div className="text-sm text-ink-600">{s.note}</div>
            </div>
            {s.band !== null && <div className="num text-4xl">{formatBand(s.band)}</div>}
            <div className="flex flex-wrap gap-2">
              {s.steps.map((st) => (
                <Link key={st.href} href={st.href} className={st.done ? "btn-secondary" : "btn-primary"}>
                  {st.done ? <Check className="h-4 w-4" /> : null}
                  {st.done ? (s.steps.length > 1 ? `${st.label} · qayta` : "Qayta topshirish") : st.label}
                  {!st.done && <ArrowRight className="h-4 w-4" />}
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
      <p className="mt-5 text-xs leading-relaxed text-ink-500">Natijalar shu brauzerda (hisobga kirgan bo&apos;lsangiz — hisobingizda) saqlanadi. Writing va Speaking uchun hisobga kirgan bo&apos;lishingiz kerak.</p>
    </div>
  );
}
