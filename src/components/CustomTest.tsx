"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, Headphones, BookOpen, Mic, PenLine } from "lucide-react";
import { supabase } from "@/lib/account";
import {
  compileMockSkill, compileRunner, compileSat, compileSatMock, compileSpeaking, compileWriting, KIND_HOME, mockPartRef,
  type CustomRow, type MockForm, type SatMockForm,
} from "@/lib/custom";
import { drillAsModule } from "@/lib/sat";
import { formatBand } from "@/lib/scoring";
import { useAttempts } from "@/lib/storage";
import { cn } from "@/lib/utils";
import { TestRunner } from "./runner/TestRunner";
import { SatRunner } from "./sat/SatRunner";
import { SpeakingMockRunner } from "./SpeakingMockRunner";
import { WritingEditor } from "./WritingEditor";
import { WritingExam } from "./WritingExam";
import { BrandLoader } from "./Loading";
import { buildFlow } from "@/lib/exam-flow";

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
      <BrandLoader label="Test tayyorlanmoqda…" />
    );
  if (!row) return <NotFound />;

  if (row.kind === "mock") return <IeltsMock key={`${row.id}:${part ?? ""}`} row={row} part={part} />;
  if (row.kind === "sat-mock") return <SatMock key={row.id} row={row} />;
  if (row.kind === "writing") return <WritingEditor key={row.id} prompt={compileWriting(row)} backHref={KIND_HOME.writing} />;
  if (row.kind === "speaking") {
    const m = compileSpeaking(row);
    return <SpeakingMockRunner key={row.id} mock={m} refId={m.id} />;
  }
  if (row.kind === "sat-rw" || row.kind === "sat-math") {
    const d = compileSat(row);
    return <SatRunner key={row.id} kind="sat-drill" refId={d.id} title={d.title} modules={[drillAsModule(d)]} backHref={KIND_HOME[row.kind]} />;
  }
  const cfg = compileRunner(row);
  return cfg ? <TestRunner key={row.id} {...cfg} /> : <NotFound />;
}

// ---------------- To'liq SAT mock ----------------

function SatMock({ row }: { row: CustomRow }) {
  const f = row.form as SatMockForm;
  const parts = useParts([...f.rw, ...f.math]);
  if (!parts)
    return (
      <BrandLoader label="Test tayyorlanmoqda…" />
    );
  const pick = (ids: string[]) => ids.map((i) => parts[i]).filter(Boolean);
  const modules = compileSatMock({ rw: pick(f.rw), math: pick(f.math) });
  if (!modules.length) return <NotFound />;
  const missing = [...f.rw, ...f.math].filter((i) => !parts[i]).length;
  return (
    <>
      {missing > 0 && (
        <div className="mx-auto mt-4 w-full max-w-3xl px-4">
          <div className="rounded-[24px] bg-amber-500/15 px-5 py-4 text-sm font-medium leading-relaxed text-amber-900">
            <b>Diqqat:</b> mock&apos;ning {missing} ta moduli bazada topilmadi — ular o&apos;chirilgan. Bu modullar ochilmaydi; administrator ularni qayta yuklashi kerak.
          </div>
        </div>
      )}
      <SatRunner kind="sat-mock" refId={`custom:${row.id}`} title={row.title} modules={modules} backHref="/sat" />
    </>
  );
}

// ---------------- To'liq IELTS mock ----------------

const roundHalf = (n: number) => Math.round(n * 2) / 2;

function IeltsMock({ row, part }: { row: CustomRow; part: string | null }) {
  const f = row.form as MockForm;
  const [attempts] = useAttempts();
  const parts = useParts([...f.listening, ...f.reading, f.writing1, f.writing2, f.speaking].filter(Boolean));
  if (!parts)
    return (
      <BrandLoader label="Test tayyorlanmoqda…" />
    );
  const back = `/custom?id=${row.id}`;
  const pick = (ids: string[]) => ids.map((i) => parts[i]).filter(Boolean);
  const listening = pick(f.listening);
  const reading = pick(f.reading);
  const w1 = f.writing1 ? parts[f.writing1] : undefined;
  const w2 = f.writing2 ? parts[f.writing2] : undefined;
  const sp = f.speaking ? parts[f.speaking] : undefined;
  const writingRows = [w1, w2].filter((r): r is CustomRow => Boolean(r));

  // Mock formadagi qismlar bazadan o'chirilgan bo'lsa, bo'lim jimgina yo'qolib qolmasin
  const missing = [
    { name: "Listening", n: f.listening.filter((i) => !parts[i]).length },
    { name: "Reading", n: f.reading.filter((i) => !parts[i]).length },
    { name: "Writing", n: [f.writing1, f.writing2].filter((i) => i && !parts[i]).length },
    { name: "Speaking", n: f.speaking && !parts[f.speaking] ? 1 : 0 },
  ].filter((x) => x.n > 0);

  // Bo'limni ochish
  if (part === "listening" && listening.length) return <TestRunner key="listening" {...compileMockSkill(row, "listening", listening)} />;
  if (part === "reading" && reading.length) return <TestRunner key="reading" {...compileMockSkill(row, "reading", reading)} />;
  if (part === "writing" && writingRows.length)
    return <WritingExam key="writing" tasks={writingRows.map((r) => compileWriting(r))} backHref={back} />;
  // Eski havolalar: Task 1 va Task 2 alohida sahifada ochilgan bo'lsa ham ishlaydi
  if (part === "w1" && w1) return <WritingEditor key="w1" prompt={compileWriting(w1)} backHref={back} />;
  if (part === "w2" && w2) return <WritingEditor key="w2" prompt={compileWriting(w2)} backHref={back} />;
  if (part === "speaking" && sp) {
    const m = compileSpeaking(sp);
    return <SpeakingMockRunner mock={m} refId={m.id} backHref={back} />;
  }

  // Umumiy ko'rinish: bo'limlar va natijalar (faqat mock yaratilgandan keyingi urinishlar hisoblanadi)
  const since = new Date(row.created_at).getTime();
  const band = (ref: string) => attempts.find((a) => a.refId === ref && a.at >= since && typeof a.band === "number")?.band ?? null;
  const tried = (ref: string) => attempts.some((a) => a.refId === ref && a.at >= since);
  const bL = listening.length ? band(mockPartRef(row.id, "listening")) : null;
  const bR = reading.length ? band(mockPartRef(row.id, "reading")) : null;
  const b1 = w1 ? band(`custom:${w1.id}`) : null;
  const b2 = w2 ? band(`custom:${w2.id}`) : null;
  // Writing: Task 2 ikki baravar og'irroq; bittasi baholangan bo'lsa ham ko'rsatiladi
  const bW = b1 !== null && b2 !== null ? roundHalf((b1 + 2 * b2) / 3) : (b1 ?? b2);
  const wTried = Boolean((w1 && tried(`custom:${w1.id}`)) || (w2 && tried(`custom:${w2.id}`)));
  const bS = sp ? band(`custom:${sp.id}`) : null;
  const sTried = sp ? tried(`custom:${sp.id}`) : false;

  const sections = [
    listening.length && { key: "listening", icon: Headphones, name: "Listening", note: `${listening.length} ta qism · avtomatik tekshiriladi`, band: bL, block: "bg-amber-500 text-ink-900", steps: [{ href: `${back}&part=listening`, label: "Boshlash", done: bL !== null }] },
    reading.length && { key: "reading", icon: BookOpen, name: "Reading", note: `${reading.length} ta matn · 60 daqiqa · avtomatik tekshiriladi`, band: bR, block: "bg-brand-500 text-white", steps: [{ href: `${back}&part=reading`, label: "Boshlash", done: bR !== null }] },
    (w1 || w2) && {
      key: "writing", icon: PenLine, name: "Writing", note: `Task 1 va Task 2 · 60 daqiqa · AI baholaydi`, band: bW, attempted: wTried, block: "bg-amber-500 text-ink-900",
      steps: [{ href: `${back}&part=writing`, label: "Boshlash", done: bW !== null || wTried }],
    },
    sp && { key: "speaking", icon: Mic, name: "Speaking", note: "Ovoz yoziladi, AI tinglab baholaydi", band: bS, attempted: sTried, block: "bg-ink-900 text-white", steps: [{ href: `${back}&part=speaking`, label: "Boshlash", done: bS !== null || sTried }] },
  ].filter(Boolean) as { key: string; icon: typeof Mic; name: string; note: string; band: number | null; attempted?: boolean; block: string; steps: { href: string; label: string; done: boolean }[] }[];

  // To'liq imtihon oqimi: Listening -> Reading -> Writing -> Speaking (Task 1 va Task 2 bitta bo'limda)
  const flowParts = [
    listening.length ? { href: `${back}&part=listening`, done: bL !== null, min: 32 } : null,
    reading.length ? { href: `${back}&part=reading`, done: bR !== null, min: 60 } : null,
    w1 || w2 ? { href: `${back}&part=writing`, done: bW !== null || wTried, min: 60 } : null,
    sp ? { href: `${back}&part=speaking`, done: bS !== null || sTried, min: 14 } : null,
  ].filter(Boolean) as { href: string; done: boolean; min: number }[];
  const firstUndone = flowParts.findIndex((p) => !p.done);
  const flowFrom = firstUndone > 0 ? flowParts.slice(firstUndone) : flowParts;
  const flowHref = flowParts.length ? buildFlow(flowFrom.map((p) => p.href), back) : null;
  const flowMin = flowFrom.reduce((n, p) => n + p.min, 0);

  const bands = sections.map((s) => s.band);
  const overall = bands.length && bands.every((b) => b !== null) ? roundHalf((bands as number[]).reduce((a, b) => a + b, 0) / bands.length) : null;
  // Baholanmagan urinish ham "topshirilgan" hisoblanadi — bo'lim "Boshlash" bo'lib qolmaydi
  const doneCount = sections.filter((s) => s.band !== null || s.attempted).length;

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8">
      <Link href="/dashboard" className="btn-ghost btn-sm -ml-2 mb-4">
        <ArrowLeft className="h-4 w-4" /> Bosh sahifa
      </Link>
      <div className="eyebrow track-eyebrow">To&apos;liq mock imtihon</div>
      <h1 className="mt-2 text-4xl sm:text-5xl">{row.title}</h1>
      <p className="mt-3 text-[15px] font-medium text-ink-600">
        To&apos;liq imtihonni bir o&apos;tirishda topshiring yoki pastdan kerakli bo&apos;limni alohida tanlang. Hammasi tugagach, umumiy band chiqadi.
      </p>

      <div className="mt-6 flex items-center gap-5 rounded-[24px] bg-ink-900 p-6 text-white">
        <div className="num text-7xl">{overall !== null ? formatBand(overall) : "—"}</div>
        <div>
          <div className="eyebrow text-amber-400">Umumiy band</div>
          <p className="mt-1 text-sm font-semibold text-white/75">
            {overall !== null
              ? "IELTS qoidasi bo'yicha: to'rt bo'lim (Listening, Reading, Writing, Speaking) bandlarining o'rtachasi, eng yaqin 0.5 ga yaxlitlangan. Writing va Speaking'ni AI baholagani uchun bu taxminiy natija."
              : doneCount === sections.length
                ? "Barcha bo'limlar topshirilgan, lekin ba'zilari hali baholanmagan. Band chiqqach umumiy natija avtomatik hisoblanadi."
                : `${doneCount} / ${sections.length} bo'lim topshirildi. Qolganlarini tugatsangiz, umumiy band chiqadi.`}
          </p>
        </div>
      </div>

      {missing.length > 0 && (
        <div className="mt-4 rounded-[24px] bg-amber-500/15 px-5 py-4 text-sm font-medium leading-relaxed text-amber-900">
          <b>Diqqat:</b> {missing.map((x) => `${x.name} (${x.n} ta qism)`).join(", ")} bazada topilmadi — ular o&apos;chirilgan. Bu bo&apos;limlar ochilmaydi; administrator ularni qayta yuklashi kerak.
        </div>
      )}

      {flowHref && (
        <div className="exam-ui exam-panel mt-4 overflow-hidden rounded-[4px]">
          <div className="exam-bar flex items-center justify-between px-5 py-3">
            <div className="text-sm font-bold uppercase tracking-[0.18em]">To&apos;liq imtihon</div>
            <div className="text-xs font-semibold opacity-80">≈ {Math.floor(flowMin / 60) ? `${Math.floor(flowMin / 60)} soat ` : ""}{flowMin % 60} daqiqa</div>
          </div>
          <div className="p-5 sm:p-6">
            <p className="text-[15px] leading-relaxed">
              Haqiqiy imtihondagidek: <b>Listening → Reading → Writing{sp ? " → Speaking" : ""}</b> ketma-ket, tanaffussiz o&apos;tadi. Vaqt cheklangan, to&apos;xtatib bo&apos;lmaydi, natijalar oxirida chiqadi.
            </p>
            <ul className="mt-3 grid gap-1 text-sm sm:grid-cols-2">
              <li>• Tinch joy va quloqchin tayyorlang</li>
              <li>• Internet barqaror bo&apos;lsin</li>
              <li>• Sahifani yopmang, boshqa oynaga o&apos;tmang</li>
              <li>• Boshlagach, vaqt darhol ketadi</li>
            </ul>
            <Link href={flowHref} className="exam-btn mt-5 w-full px-6 py-3.5 text-base sm:w-auto">
              {firstUndone > 0 ? "Imtihonni davom ettirish" : doneCount > 0 && firstUndone === -1 ? "Imtihonni qayta topshirish" : "Imtihonni boshlash"} <ArrowRight className="h-5 w-5" />
            </Link>
          </div>
        </div>
      )}

      <div className="mt-6 text-sm font-extrabold text-ink-700">Bo&apos;limlar va natijalar</div>
      <div className="mt-2 space-y-3">
        {sections.map((s) => (
          <div key={s.key} className="card flex flex-wrap items-center gap-4 p-5">
            <span className={cn("grid h-12 w-12 shrink-0 place-items-center rounded-2xl", s.block)}>
              <s.icon className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-lg font-extrabold">{s.name}</div>
              <div className="text-sm text-ink-600">{s.note}</div>
            </div>
            {s.band !== null ? (
              <div className="num text-4xl">{formatBand(s.band)}</div>
            ) : s.attempted ? (
              <span className="chip bg-ink-100 text-ink-600">Baholanmagan</span>
            ) : null}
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
