"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Clock, Loader2, PenLine } from "lucide-react";
import type { WritingPrompt } from "@/content/types";
import { readFlow } from "@/lib/exam-flow";
import { addAttempt } from "@/lib/storage";
import { formatBand } from "@/lib/scoring";
import { aiFetch } from "@/lib/account";
import { cn, wordCount } from "@/lib/utils";
import { Chart, chartToText } from "./Chart";
import { ThemeToggle } from "./ThemeToggle";
import { ExamBriefing, useCandidate } from "./runner/ExamBriefing";
import { useExamGuard } from "./runner/useExamGuard";

type Phase = "brief" | "running" | "grading" | "done";

const roundHalf = (n: number) => Math.round(n * 2) / 2;

const visualOf = (t: WritingPrompt) =>
  [t.chart ? chartToText(t.chart) : "", ...(t.visualDescription ?? [])].filter(Boolean).join("\n") || undefined;

/** Bitta Writing bo'limi: Task 1 va Task 2 bitta 60 daqiqalik imtihonda, haqiqiy IELTS kabi. */
export function WritingExam({ tasks, backHref }: { tasks: WritingPrompt[]; backHref: string }) {
  const [flow] = useState(readFlow);
  const router = useRouter();
  const candidate = useCandidate();
  const totalMinutes = tasks.reduce((n, t) => n + t.minutes, 0);
  const [phase, setPhase] = useState<Phase>("brief");
  const [active, setActive] = useState(0);
  const [essays, setEssays] = useState<Record<string, string>>({});
  const [left, setLeft] = useState(totalMinutes * 60);
  const [note, setNote] = useState<string | null>(null);
  const [confirmEnd, setConfirmEnd] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [results, setResults] = useState<Record<string, number>>({});
  const [errors, setErrors] = useState<string[]>([]);
  const endsAt = useRef(0);
  const busy = useRef(false);
  /** Baholanmagan javoblar bir marta yoziladi (qayta urinishda tarix takrorlanmaydi) */
  const kept = useRef(new Set<string>());
  const guard = useExamGuard(phase === "running");
  const task = tasks[active];

  /** Javoblarni baholaydi. `only` — faqat shu tasklar qayta baholanadi (muvaffaqiyatlilar takror yozilmaydi). */
  const grade = useCallback(
    async (only?: string[]) => {
      if (busy.current) return;
      busy.current = true;
      setPhase("grading");
      setErrors([]);
      if (!only) setResults({});
      const targets = only ? tasks.filter((t) => only.includes(t.id)) : tasks;
      const bands: Record<string, number> = {};
      const errs: string[] = [];
      // Baholash o'tmasa ham javob tarixda qoladi — "Boshlash" bo'lib turmaydi, "Baholanmagan" ko'rinadi
      const keep = (t: WritingPrompt, essay: string) => {
        const key = `${t.id}:${essay.length}`;
        if (kept.current.has(key)) return;
        kept.current.add(key);
        addAttempt({ kind: "writing", refId: t.id, title: `Task ${t.task}: ${t.topic}`, essay });
      };
      await Promise.all(
        targets.map(async (t) => {
          const essay = essays[t.id] ?? "";
          // Server ham 20 belgidan qisqa javobni qabul qilmaydi; qisqa javob baribir baholanadi
          // (AI hajm yetarli emasligi uchun past band qo'yadi — haqiqiy IELTS'dagidek)
          if (essay.trim().length < 20) {
            errs.push(`Task ${t.task}: javob juda qisqa (${wordCount(essay)} so'z).`);
            return;
          }
          try {
            const res = await aiFetch("/api/ai/writing/assess", { task: t.task, prompt: t.prompt, visual: visualOf(t), essay }, AbortSignal.timeout(115_000));
            const j = (await res.json().catch(() => ({}))) as { overall?: number; error?: string };
            if (!res.ok || typeof j.overall !== "number") {
              errs.push(`Task ${t.task}: ${j.error ?? "AI javobini o'qib bo'lmadi."}`);
              keep(t, essay);
              return;
            }
            bands[t.id] = j.overall;
            addAttempt({ kind: "writing", refId: t.id, title: `Task ${t.task}: ${t.topic}`, band: j.overall, essay, feedback: j });
          } catch (e) {
            errs.push(`Task ${t.task}: ${e instanceof Error && e.name === "TimeoutError" ? "AI 2 daqiqada javob bermadi. Qayta urinib ko'ring." : e instanceof Error ? e.message : "Tarmoq xatosi."}`);
            keep(t, essay);
          }
        }),
      );
      setResults((prev) => ({ ...prev, ...bands }));
      setErrors(errs);
      setPhase("done");
      busy.current = false;
    },
    [tasks, essays],
  );

  const submit = useCallback(async () => {
    setConfirmEnd(false);
    await grade();
  }, [grade]);

  useEffect(() => {
    if (phase !== "running") return;
    const timer = setInterval(() => {
      const l = Math.ceil((endsAt.current - Date.now()) / 1000);
      setLeft(Math.max(l, 0));
      if (l === 600) setNote("10 daqiqa qoldi.");
      else if (l === 300) setNote("5 daqiqa qoldi.");
      else if (l === 590 || l === 290) setNote(null);
      if (l <= 0) void submit();
    }, 500);
    return () => clearInterval(timer);
  }, [phase, submit]);

  if (!tasks.length) return null;

  if (phase === "brief")
    return (
      <div className="fixed inset-0 z-[60] overflow-y-auto">
        <ExamBriefing
          skill="reading"
          title="Writing"
          total={tasks.length}
          parts={1}
          minutes={totalMinutes}
          custom={{
            label: "Writing",
            rows: [
              ["Topshiriq", tasks.length > 1 ? "Task 1 va Task 2" : `Task ${tasks[0].task}`],
              ["Vaqt", `${totalMinutes} daqiqa${tasks.length > 1 ? ` (Task 1 — ${tasks[0].minutes} daq., Task 2 — ${tasks[1].minutes} daq.)` : ""}`],
              ["Hajm", tasks.map((t) => `Task ${t.task}: kamida ${t.minWords} so'z`).join(" · ")],
            ],
            rules: [
              tasks.length > 1 ? "Ikki topshiriq bitta sessiyada bajariladi — vaqtni o'zingiz taqsimlaysiz." : "Vaqt tugaganda yozish maydoni yopiladi va javobingiz saqlanadi.",
              tasks.length > 1 ? "Istalgan payt Task 1 va Task 2 orasida o'tishingiz mumkin." : `Kamida ${tasks[0].minWords} so'z yozing. So'zlar soni pastda ko'rsatiladi.`,
              "Imlo tekshiruvi o'chirilgan — haqiqiy imtihondagidek. Matnni nusxalab qo'yish (paste) ishlamaydi.",
              "Tugatgach, javobingizni AI to'rt mezon bo'yicha baholaydi.",
            ],
            note: "Test to'liq ekranda o'tadi. Boshqa oynaga o'tish qayd etiladi.",
          }}
          onBack={() => router.push(backHref)}
          onStart={() => {
            endsAt.current = Date.now() + totalMinutes * 60_000;
            setLeft(totalMinutes * 60);
            setPhase("running");
            guard.enterFullscreen();
          }}
        />
      </div>
    );

  if (phase === "grading")
    return (
      <div className="exam-ui exam-brief fixed inset-0 z-[60] grid place-items-center overflow-y-auto p-4">
        <div className="exam-panel w-full max-w-xl">
          <div className="exam-bar px-5 py-3 text-sm font-bold uppercase tracking-[0.18em]">Writing · Imtihon</div>
          <div className="p-6 text-center sm:p-10" role="status">
            <Loader2 className="mx-auto h-8 w-8 animate-spin" />
            <h1 className="exam-h mt-4 text-2xl">Javoblaringiz qabul qilinmoqda…</h1>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed">AI ikkala javobni baholayapti (30–60 soniya). Sahifani yopmang — natija shu yerda chiqadi.</p>
          </div>
        </div>
      </div>
    );

  if (phase === "done") {
    const t1 = tasks.find((t) => t.task === 1);
    const t2 = tasks.find((t) => t.task === 2);
    const b1 = t1 ? results[t1.id] : undefined;
    const b2 = t2 ? results[t2.id] : undefined;
    const overall = b1 !== undefined && b2 !== undefined ? roundHalf((b1 + 2 * b2) / 3) : (b1 ?? b2);
    return (
      <div className="exam-ui exam-brief fixed inset-0 z-[60] grid place-items-center overflow-y-auto p-4">
        <div className="exam-panel w-full max-w-xl">
          <div className="exam-bar flex items-center justify-between px-5 py-3 text-sm font-bold uppercase tracking-[0.18em]">
            <span>Writing · Imtihon</span>
            <ThemeToggle />
          </div>
          <div className="p-6 text-center sm:p-8">
            <h1 className="exam-h text-2xl">{overall !== undefined ? "Javoblar baholandi" : "Baholab bo'lmadi"}</h1>
            {overall !== undefined && (
              <div className="mt-4 inline-block rounded-2xl bg-[var(--ex-panel)] px-8 py-4">
                <div className="text-xs font-bold uppercase tracking-wider opacity-70">Taxminiy band</div>
                <div className="num text-5xl font-extrabold">{formatBand(overall)}</div>
              </div>
            )}
            <div className="mt-4 space-y-1.5 text-left text-sm">
              {tasks.map((t) => (
                <div key={t.id} className="flex items-center justify-between rounded-lg border border-[var(--ex-line)] px-3 py-2">
                  <span className="font-semibold">Task {t.task}</span>
                  {results[t.id] !== undefined ? (
                    <span className="font-extrabold">Band {formatBand(results[t.id])}</span>
                  ) : (
                    <span className="opacity-60">baholanmadi</span>
                  )}
                </div>
              ))}
            </div>
            {errors.length > 0 && (
              <div className="mt-4 space-y-1 rounded-xl bg-red-500/10 p-3 text-left text-sm font-medium text-red-700">
                {errors.map((e) => (
                  <p key={e}>{e}</p>
                ))}
              </div>
            )}
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              {errors.length > 0 && (
                <button
                  onClick={() => void grade(tasks.filter((t) => results[t.id] === undefined).map((t) => t.id))}
                  className="exam-btn-ghost px-5 py-3"
                >
                  Qayta baholash
                </button>
              )}
              <button onClick={() => router.push(flow.next ?? backHref)} className="exam-btn px-6 py-3">
                {flow.next ? "Keyingi bo'lim" : "Davom etish"}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const wc = wordCount(essays[task.id] ?? "");
  return (
    <div className="exam-ui no-select fixed inset-0 z-[60] flex h-dvh flex-col">
      <header className="exam-bar flex h-12 shrink-0 items-center gap-2 px-3 sm:px-5">
        <div className="min-w-0 flex-1 truncate text-[13px] font-semibold">
          <span className="font-extrabold uppercase tracking-wider">Writing</span>
          <span className="mx-2 opacity-50">|</span>
          <span className="hidden sm:inline">{candidate.name}</span>
          {candidate.no && <span className="hidden opacity-80 sm:inline"> — {candidate.no}</span>}
        </div>
        <div className={cn("exam-clock flex shrink-0 items-center gap-2 whitespace-nowrap px-3 py-1 text-sm font-bold tabular-nums", left <= 300 && "is-low")}>
          <Clock className="h-4 w-4" />
          {left > 60 ? `${Math.ceil(left / 60)} daqiqa qoldi` : `${left} soniya qoldi`}
        </div>
        <div className="flex flex-1 items-center justify-end gap-1.5">
          <ThemeToggle />
          <div className="hidden items-center gap-1.5 sm:flex" role="group" aria-label="Matn o'lchami">
            {[1, 1.15, 1.3].map((z, k) => (
              <button key={z} type="button" onClick={() => setZoom(z)} aria-pressed={zoom === z} aria-label={`Matn o'lchami ${k + 1}`} className={cn("exam-tool grid h-8 w-8 place-items-center font-bold", zoom === z && "is-on")} style={{ fontSize: 12 + k * 3 }}>
                A
              </button>
            ))}
          </div>
          <button onClick={() => setConfirmEnd(true)} className="exam-tool whitespace-nowrap px-3 py-1.5 text-[13px] font-bold">
            Yakunlash
          </button>
        </div>
      </header>
      {note && (
        <div role="status" className="exam-note flex items-center gap-2 px-4 py-2 text-sm font-bold">
          <Clock className="h-4 w-4" /> {note}
        </div>
      )}
      {guard.warning && <div className="bg-red-600 px-4 py-2 text-sm text-white">{guard.warning}</div>}
      <div className="flex shrink-0 items-center gap-1.5 border-b-2 border-[var(--ex-line)] bg-[var(--ex-panel)] px-3 py-2">
        {tasks.map((t, i) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActive(i)}
            aria-pressed={i === active}
            className={cn(
              "rounded border px-3 py-1.5 text-[13px] font-bold transition-colors",
              i === active ? "border-[var(--ex-text)] bg-[var(--ex-text)] text-[var(--ex-panel)]" : "border-[var(--ex-line)] text-[var(--ex-text)]",
            )}
          >
            <PenLine className="mr-1.5 inline h-3.5 w-3.5" /> Task {t.task} · {wordCount(essays[t.id] ?? "")} so&apos;z
          </button>
        ))}
      </div>
      <div className="grid min-h-0 flex-1 lg:grid-cols-2" style={{ zoom }}>
        <div className="exam-pane min-h-0 overflow-y-auto p-5 sm:p-7">
          <div className="exam-h text-lg">Writing Task {task.task}</div>
          <p className="mt-1 text-sm opacity-80">
            You should spend about {task.minutes} minutes on this task. Write at least {task.minWords} words.
          </p>
          <div className="exam-task mt-4 p-4">
            <p className="whitespace-pre-line text-[16px] leading-relaxed">{task.prompt}</p>
            {task.chart && <div className="mt-4"><Chart data={task.chart} /></div>}
            {task.imageUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={task.imageUrl} alt="Topshiriq rasmi" className="mx-auto mt-4 max-h-[460px] w-auto" />
            )}
            {task.visualDescription && !task.imageUrl && (
              <ul className="mt-4 list-disc space-y-1 pl-5 text-sm">
                {task.visualDescription.map((v, i) => (
                  <li key={i}>{v}</li>
                ))}
              </ul>
            )}
          </div>
        </div>
        <div className="exam-pane exam-pane-right flex min-h-0 flex-col p-4 sm:p-5">
          <textarea
            value={essays[task.id] ?? ""}
            onChange={(e) => setEssays((s) => ({ ...s, [task.id]: e.target.value }))}
            spellCheck={false}
            autoCorrect="off"
            autoCapitalize="off"
            autoFocus
            aria-label="Javobingiz"
            className="exam-textarea min-h-0 flex-1 resize-none p-4 text-[16px] leading-relaxed outline-none"
          />
          <div className="mt-2 text-sm font-bold">
            Word count: {wc} <span className="font-normal opacity-70">/ kamida {task.minWords}</span>
          </div>
        </div>
      </div>
      {confirmEnd && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-[70] grid place-items-center bg-black/50 p-4">
          <div className="exam-panel w-full max-w-md p-6">
            <div className="exam-h text-xl">Writing bo&apos;limini yakunlaysizmi?</div>
            <p className="mt-2 text-sm">Ikkala task ham saqlanadi va AI baholaydi. Yakunlagandan so&apos;ng javobni o&apos;zgartirib bo&apos;lmaydi.</p>
            <ul className="mt-2 text-sm opacity-80">
              {tasks.map((t) => (
                <li key={t.id}>
                  Task {t.task}: {wordCount(essays[t.id] ?? "")} so&apos;z {(essays[t.id] ?? "").trim().length < 20 ? "(juda qisqa)" : ""}
                </li>
              ))}
            </ul>
            <div className="mt-5 flex justify-end gap-2">
              <button onClick={() => setConfirmEnd(false)} className="exam-btn-ghost px-4 py-2.5">
                Davom etish
              </button>
              <button onClick={() => void submit()} className="exam-btn px-5 py-2.5">
                Ha, yakunlash
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
