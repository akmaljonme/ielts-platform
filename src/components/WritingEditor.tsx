"use client";
import { ThemeToggle } from "./ThemeToggle";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Clock, Lock, Loader2, MessageSquareText, Wand2, AlertCircle, ThumbsUp, TrendingUp, RotateCcw, History } from "lucide-react";
import type { WritingPrompt } from "@/content/types";
import type { AssessmentT } from "@/app/api/ai/writing/assess/route";
import { addAttempt, useAttempts, useStore } from "@/lib/storage";
import { formatBand } from "@/lib/scoring";
import { cn, fmtDate, fmtTime, wordCount } from "@/lib/utils";
import { Chart, chartToText } from "./Chart";
import { Markdown } from "./Markdown";
import { useAIStream } from "./useAIStream";
import { aiFetch } from "@/lib/account";
import { useRouter } from "next/navigation";
import { readFlow } from "@/lib/exam-flow";
import { ExamBriefing, useCandidate } from "./runner/ExamBriefing";
import { useExamGuard } from "./runner/useExamGuard";

const CAT: Record<string, { label: string; cls: string }> = {
  grammar: { label: "Grammatika", cls: "bg-red-100 decoration-red-400" },
  vocabulary: { label: "Leksika", cls: "bg-violet-100 decoration-violet-400" },
  spelling: { label: "Imlo", cls: "bg-orange-100 decoration-orange-400" },
  punctuation: { label: "Tinish belgisi", cls: "bg-yellow-100 decoration-yellow-500" },
  coherence: { label: "Bog'liqlik", cls: "bg-sky-100 decoration-sky-400" },
  task: { label: "Vazifa", cls: "bg-pink-100 decoration-pink-400" },
};

export function WritingEditor({ prompt, backHref = "/writing" }: { prompt: WritingPrompt; backHref?: string }) {
  const [essay, setEssay] = useStore<string>(`draft:${prompt.id}`, "");
  const [fb, setFb] = useState<AssessmentT | null>(null);
  const [checked, setChecked] = useState(""); // baholangan matn nusxasi
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [timerOn, setTimerOn] = useState(false);
  const [left, setLeft] = useState(prompt.minutes * 60);
  const [attempts] = useAttempts();
  const band8 = useAIStream("/api/ai/writing/band8");
  const wc = wordCount(essay);
  // Imtihon rejimi: yo'riqnoma -> to'liq ekranli yozish oynasi (vaqt tugasa yopiladi) -> AI bahosi
  const [flow] = useState(readFlow);
  const router = useRouter();
  const [exam, setExam] = useState<null | "brief" | "running" | "time" | "manual" | "grading">(flow.auto ? "brief" : null);
  const [examLeft, setExamLeft] = useState(prompt.minutes * 60);
  const [examNote, setExamNote] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [confirmEnd, setConfirmEnd] = useState(false);
  const examEnds = useRef(0);
  const guard = useExamGuard(exam === "running");
  const candidate = useCandidate();
  useEffect(() => {
    if (exam !== "running") return;
    const t = setInterval(() => {
      const l = Math.ceil((examEnds.current - Date.now()) / 1000);
      setExamLeft(Math.max(l, 0));
      if (l === 600) setExamNote("10 daqiqa qoldi.");
      else if (l === 300) setExamNote("5 daqiqa qoldi.");
      else if (l === 590 || l === 290) setExamNote(null);
      if (l <= 0) {
        setConfirmEnd(false);
        setExam("time");
      }
    }, 500);
    return () => clearInterval(t);
  }, [exam]);

  const visual = useMemo(
    () => [prompt.chart ? chartToText(prompt.chart) : "", ...(prompt.visualDescription ?? [])].filter(Boolean).join("\n") || undefined,
    [prompt],
  );
  const history = attempts.filter((a) => a.kind === "writing" && a.refId === prompt.id);

  useEffect(() => {
    if (!timerOn || left <= 0) return;
    const t = setTimeout(() => setLeft((l) => l - 1), 1000);
    return () => clearTimeout(t);
  }, [timerOn, left]);

  async function assess() {
    setLoading(true);
    setError(null);
    setTimerOn(false);
    try {
      const res = await aiFetch("/api/ai/writing/assess", { task: prompt.task, prompt: prompt.prompt, visual, essay }, AbortSignal.timeout(115_000));
      const j = await res.json();
      if (!res.ok) throw new Error(j.error ?? "Xatolik");
      setFb(j);
      setChecked(essay);
      band8.setText("");
      addAttempt({ kind: "writing", refId: prompt.id, title: `Task ${prompt.task}: ${prompt.topic}`, band: j.overall, essay, feedback: j });
    } catch (e) {
      setError(e instanceof Error && e.name === "TimeoutError" ? "AI 2 daqiqada javob bermadi. Qayta urinib ko'ring." : (e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  const task = (
    <>
      <p className="whitespace-pre-line text-[16px] leading-relaxed">{prompt.prompt}</p>
      {prompt.chart && <div className="mt-4"><Chart data={prompt.chart} /></div>}
      {prompt.imageUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={prompt.imageUrl} alt="Topshiriq rasmi" className="mx-auto mt-4 max-h-[460px] w-auto" />
      )}
      {prompt.visualDescription && !prompt.imageUrl && (
        <ul className="mt-4 list-disc space-y-1 pl-5 text-sm">
          {prompt.visualDescription.map((v, i) => (
            <li key={i}>{v}</li>
          ))}
        </ul>
      )}
    </>
  );

  if (exam === "brief")
    return (
      <div className="fixed inset-0 z-[60] overflow-y-auto">
        <ExamBriefing
          skill="reading"
          title={`Task ${prompt.task}: ${prompt.topic}`}
          total={1}
          parts={1}
          minutes={prompt.minutes}
          custom={{
            label: "Writing",
            rows: [["Topshiriq", `Writing Task ${prompt.task}`], ["Vaqt", `${prompt.minutes} daqiqa`], ["Hajm", `kamida ${prompt.minWords} so'z`]],
            rules: [
              `Sizda ${prompt.minutes} daqiqa bor. Vaqt tugaganda yozish maydoni yopiladi va javobingiz saqlanadi.`,
              `Kamida ${prompt.minWords} so'z yozing. So'zlar soni ekranning pastida ko'rsatiladi.`,
              "Imlo tekshiruvi o'chirilgan — haqiqiy imtihondagidek. Matnni nusxalab qo'yish (paste) ishlamaydi.",
              "Topshiriq chap tomonda, javob o'ng tomonda yoziladi.",
              "Tugatgach, javobingizni AI to'rt mezon bo'yicha baholaydi.",
            ],
          }}
          onBack={() => (flow.auto ? router.push(backHref) : setExam(null))}
          onStart={() => {
            if (!flow.auto && essay.trim() && !window.confirm("Avvalgi qoralamangiz o'chiriladi va imtihon bo'sh varaqdan boshlanadi. Davom etilsinmi?")) return;
            setEssay("");
            setFb(null);
            examEnds.current = Date.now() + prompt.minutes * 60_000;
            setExamLeft(prompt.minutes * 60);
            setExam("running");
            guard.enterFullscreen();
          }}
        />
      </div>
    );

  if (exam === "grading")
    return (
      <div className="exam-ui exam-brief fixed inset-0 z-[60] grid place-items-center overflow-y-auto p-4">
        <div className="exam-panel w-full max-w-xl">
          <div className="exam-bar px-5 py-3 text-sm font-bold uppercase tracking-[0.18em]">Writing · Imtihon</div>
          <div className="p-6 text-center sm:p-10" role="status">
            <Loader2 className="mx-auto h-8 w-8 animate-spin" />
            <h1 className="exam-h mt-4 text-2xl">Javobingiz qabul qilinmoqda…</h1>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed">AI javobingizni baholayapti (30–60 soniya). Sahifani yopmang — keyingi bosqich o&apos;zi ochiladi.</p>
          </div>
        </div>
      </div>
    );

  if (exam === "time" || exam === "manual")
    return (
      <div className="exam-ui exam-brief fixed inset-0 z-[60] grid place-items-center overflow-y-auto p-4">
        <div className="exam-panel w-full max-w-xl">
          <div className="exam-bar px-5 py-3 text-sm font-bold uppercase tracking-[0.18em]">Writing · Imtihon</div>
          <div className="p-6 text-center sm:p-10">
            <h1 className="exam-h text-3xl">{exam === "time" ? "Vaqt tugadi" : flow.next ? `Writing Task ${prompt.task} yakunlandi` : "Test yakunlandi"}</h1>
            <p className="mx-auto mt-3 max-w-sm text-[15px] leading-relaxed">
              Javobingiz saqlandi: <b>{wc} so&apos;z</b>. {flow.next ? "Natijalar barcha bo'limlar tugagach ko'rsatiladi." : "Endi AI uni IELTS'ning to'rt mezoni bo'yicha baholaydi."}
            </p>
            <button
              onClick={async () => {
                if (flow.next) {
                  // Oqimda: baho fonda olinadi, so'ng keyingi bo'lim ochiladi
                  if (essay.trim().length >= 20) {
                    setExam("grading");
                    await assess();
                  }
                  router.push(flow.next);
                  return;
                }
                setExam(null);
                if (essay.trim().length >= 20) void assess();
                else setError("Javob juda qisqa — baholash uchun kamida bir necha gap yozing.");
              }}
              className="exam-btn mt-7 px-7 py-3 text-base"
            >
              {flow.next ? (flow.nextLabel ? `Keyingi bo'lim: ${flow.nextLabel}` : "Natijalarni ko'rish") : "Natijani ko'rish"}
            </button>
          </div>
        </div>
      </div>
    );

  if (exam === "running")
    return (
      <div className="exam-ui no-select fixed inset-0 z-[60] flex h-dvh flex-col">
        <header className="exam-bar flex h-12 shrink-0 items-center gap-3 px-3 sm:px-5">
          <div className="min-w-0 flex-1 truncate text-[13px] font-semibold">
            <span className="font-extrabold uppercase tracking-wider">Writing</span>
            <span className="mx-2 opacity-50">|</span>
            <span className="hidden sm:inline">{candidate.name}</span>
            {candidate.no && <span className="hidden opacity-80 sm:inline"> — {candidate.no}</span>}
          </div>
          <div className={cn("exam-clock flex shrink-0 items-center gap-2 whitespace-nowrap px-3 py-1 text-sm font-bold tabular-nums", examLeft <= 300 && "is-low")}>
            <Clock className="h-4 w-4" />
            {examLeft > 60 ? `${Math.ceil(examLeft / 60)} daqiqa qoldi` : `${examLeft} soniya qoldi`}
          </div>
          <div className="flex flex-1 items-center justify-end gap-1.5">
            <ThemeToggle />
            <div className="hidden items-center sm:flex" role="group" aria-label="Matn o'lchami">
              {[1, 1.15, 1.3].map((z, k) => (
                <button key={z} type="button" onClick={() => setZoom(z)} aria-pressed={zoom === z} aria-label={`Matn o'lchami ${k + 1}`} className={cn("exam-tool grid h-8 w-8 place-items-center font-bold", zoom === z && "is-on")} style={{ fontSize: 12 + k * 3 }}>
                  A
                </button>
              ))}
            </div>
            <button onClick={() => setConfirmEnd(true)} className="exam-tool whitespace-nowrap px-3 py-1.5 text-[13px] font-bold">Yakunlash</button>
          </div>
        </header>
        {examNote && (
          <div role="status" className="exam-note flex items-center gap-2 px-4 py-2 text-sm font-bold">
            <Clock className="h-4 w-4" /> {examNote}
          </div>
        )}
        {guard.warning && <div className="bg-red-600 px-4 py-2 text-sm text-white">{guard.warning}</div>}
        <div className="grid min-h-0 flex-1 lg:grid-cols-2" style={{ zoom }}>
          <div className="exam-pane min-h-0 overflow-y-auto p-5 sm:p-7">
            <div className="exam-h text-lg">Writing Task {prompt.task}</div>
            <p className="mt-1 text-sm opacity-80">
              You should spend about {prompt.minutes} minutes on this task. Write at least {prompt.minWords} words.
            </p>
            <div className="exam-task mt-4 p-4">{task}</div>
          </div>
          <div className="exam-pane exam-pane-right flex min-h-0 flex-col p-4 sm:p-5">
            <textarea
              value={essay}
              onChange={(e) => setEssay(e.target.value)}
              spellCheck={false}
              autoCorrect="off"
              autoCapitalize="off"
              autoFocus
              aria-label="Javobingiz"
              className="exam-textarea min-h-0 flex-1 resize-none p-4 text-[16px] leading-relaxed outline-none"
            />
            <div className="mt-2 text-sm font-bold">Word count: {wc}</div>
          </div>
        </div>
        {confirmEnd && (
          <div role="dialog" aria-modal="true" className="fixed inset-0 z-[70] grid place-items-center bg-black/50 p-4">
            <div className="exam-panel w-full max-w-md p-6">
              <div className="exam-h text-xl">Testni yakunlaysizmi?</div>
              <p className="mt-2 text-sm">
                {wc < prompt.minWords ? <b>Hozircha {wc} so&apos;z — talab {prompt.minWords} so&apos;z. </b> : null}
                Yakunlagandan so&apos;ng javobni o&apos;zgartirib bo&apos;lmaydi.
              </p>
              <div className="mt-5 flex justify-end gap-2">
                <button onClick={() => setConfirmEnd(false)} className="exam-btn-ghost px-4 py-2.5">Davom etish</button>
                <button onClick={() => { setConfirmEnd(false); setExam("manual"); }} className="exam-btn px-5 py-2.5">Ha, yakunlash</button>
              </div>
            </div>
          </div>
        )}
      </div>
    );

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <div className="mb-4 flex items-center gap-3">
        <Link href={backHref} className="btn-ghost btn-sm">
          <ArrowLeft className="h-4 w-4" /> Orqaga
        </Link>
        <span className="chip bg-amber-50 text-amber-700">Task {prompt.task}</span>
        <span className="chip bg-ink-100 text-ink-700">{prompt.type}</span>
        <div className="ml-auto flex flex-wrap items-center justify-end gap-2">
          <button onClick={() => setExam("brief")} className="btn-primary btn-sm">
            <Lock className="h-4 w-4" /> Imtihon rejimi
          </button>
          <ThemeToggle />
          <button
            onClick={() => {
              if (!timerOn && left <= 0) setLeft(prompt.minutes * 60);
              setTimerOn((t) => !t);
            }}
            className={cn("btn-secondary btn-sm font-mono tabular-nums", left < 300 && timerOn && "border-red-300 text-red-600")}
          >
            <Clock className="h-4 w-4" /> {timerOn || left < prompt.minutes * 60 ? fmtTime(left) : `${prompt.minutes} daqiqa taymer`}
          </button>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {/* Savol */}
        <div className="space-y-4">
          <div className="card p-5">
            <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-500">
              Writing Task {prompt.task} · {prompt.minutes} daqiqa · kamida {prompt.minWords} so&apos;z
            </div>
            <p className="whitespace-pre-line font-serif text-[17px] leading-relaxed text-ink-900">{prompt.prompt}</p>
          </div>
          {prompt.chart && <Chart data={prompt.chart} />}
          {prompt.imageUrl && (
            <div className="card p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={prompt.imageUrl} alt="Topshiriq rasmi" className="mx-auto max-h-[460px] w-auto rounded-xl" />
            </div>
          )}
          {prompt.visualDescription && !prompt.imageUrl && (
            <div className="card p-5">
              <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-500">Diagramma tavsifi</div>
              <ul className="list-disc space-y-1 pl-5 text-sm text-ink-700">
                {prompt.visualDescription.map((v, i) => (
                  <li key={i}>{v}</li>
                ))}
              </ul>
            </div>
          )}
          {history.length > 0 && (
            <div className="card p-5">
              <div className="mb-2 flex items-center gap-2 text-sm font-semibold">
                <History className="h-4 w-4" /> Avvalgi urinishlar
              </div>
              <div className="space-y-1.5">
                {history.slice(0, 5).map((h) => (
                  <button
                    key={h.id}
                    onClick={() => {
                      setFb(h.feedback as AssessmentT);
                      setChecked(h.essay ?? "");
                    }}
                    className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm hover:bg-ink-50"
                  >
                    <span className="text-ink-600">{fmtDate(h.at, true)}</span>
                    <span className="font-bold text-brand-700">Band {formatBand(h.band ?? 0)}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Muharrir */}
        <div className="card flex flex-col p-5">
          <textarea
            value={essay}
            onChange={(e) => setEssay(e.target.value)}
            spellCheck={false}
            placeholder="Javobingizni shu yerga ingliz tilida yozing..."
            className="min-h-[420px] flex-1 resize-y rounded-xl border border-ink-200 p-4 font-serif text-[16px] leading-relaxed outline-none focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
          />
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <div className={cn("text-sm font-semibold", wc >= prompt.minWords ? "text-emerald-600" : "text-ink-500")}>
              {wc} so&apos;z <span className="font-normal text-ink-400">/ kamida {prompt.minWords}</span>
            </div>
            {error && (
              <div className="flex items-center gap-1.5 text-sm text-red-600">
                <AlertCircle className="h-4 w-4" /> {error}
              </div>
            )}
            <button onClick={assess} disabled={loading || essay.trim().length < 20} className="btn-primary ml-auto">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <MessageSquareText className="h-4 w-4" />}
              {loading ? "AI tekshirmoqda (30-60 soniya)..." : "AI tekshiruviga yuborish"}
            </button>
          </div>
        </div>
      </div>

      {/* Natija */}
      {fb && (
        <div className="mt-8 space-y-5 animate-fade-up">
          <div className="grid gap-4 lg:grid-cols-[260px_1fr]">
            <div className="card grid place-items-center p-6 text-center">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wide text-ink-500">Taxminiy band</div>
                <div className="my-1 num text-7xl num text-ink-900">{formatBand(fb.overall)}</div>
                <div className="text-xs text-ink-400">AI bahosi — rasmiy natija emas</div>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {(
                [
                  ["task", prompt.task === 1 ? "Task Achievement" : "Task Response"],
                  ["coherence", "Coherence & Cohesion"],
                  ["lexical", "Lexical Resource"],
                  ["grammar", "Grammatical Range & Accuracy"],
                ] as const
              ).map(([k, label]) => (
                <div key={k} className="card p-4">
                  <div className="flex items-center justify-between">
                    <div className="text-sm font-semibold">{label}</div>
                    <div className="text-lg font-semibold text-ink-900">{formatBand(fb.criteria[k].band)}</div>
                  </div>
                  <div className="my-2 h-1.5 overflow-hidden rounded-full bg-ink-100">
                    <div className="h-full bg-brand-500" style={{ width: `${(fb.criteria[k].band / 9) * 100}%` }} />
                  </div>
                  <p className="text-sm text-ink-600">{fb.criteria[k].comment}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="card p-5">
            <div className="mb-1 font-semibold">Umumiy xulosa</div>
            <p className="text-sm text-ink-700">{fb.summary}</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <div className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-emerald-700">
                  <ThumbsUp className="h-4 w-4" /> Kuchli tomonlar
                </div>
                <ul className="list-disc space-y-1 pl-5 text-sm text-ink-700">
                  {fb.strengths.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>
              <div>
                <div className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-amber-700">
                  <TrendingUp className="h-4 w-4" /> Bandni oshirish uchun
                </div>
                <ul className="list-disc space-y-1 pl-5 text-sm text-ink-700">
                  {fb.improvements.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            <div className="card p-5">
              <div className="mb-3 flex items-center justify-between">
                <div className="font-semibold">Essengiz — xatolar belgilangan</div>
                <div className="text-xs text-ink-500">{fb.errors.length} ta xato</div>
              </div>
              <EssayWithErrors essay={checked} errors={fb.errors} />
              <div className="mt-4 flex flex-wrap gap-2">
                {Object.entries(CAT).map(([k, v]) => (
                  <span key={k} className={cn("chip", v.cls.split(" ")[0])}>
                    {v.label}
                  </span>
                ))}
              </div>
            </div>
            <div className="card max-h-[640px] overflow-y-auto p-5">
              <div className="mb-3 font-semibold">Xatolar ro&apos;yxati</div>
              <div className="space-y-3">
                {fb.errors.map((e, i) => (
                  <div key={i} id={`err-${i}`} className="rounded-xl border border-ink-200 p-3 text-sm">
                    <div className="mb-1 flex items-center gap-2">
                      <span className="grid h-5 w-5 place-items-center rounded-full bg-ink-900 text-[10px] font-bold text-white">{i + 1}</span>
                      <span className={cn("chip", CAT[e.category]?.cls.split(" ")[0])}>{CAT[e.category]?.label ?? e.category}</span>
                    </div>
                    <div>
                      <span className="text-red-600 line-through">{e.original}</span> → <span className="font-semibold text-emerald-700">{e.correction}</span>
                    </div>
                    <div className="mt-1 text-ink-600">{e.explanation}</div>
                  </div>
                ))}
                {fb.errors.length === 0 && <div className="text-sm text-ink-500">Jiddiy xato topilmadi</div>}
              </div>
            </div>
          </div>

          {prompt.modelAnswer && (
            <details className="card p-5">
              <summary className="cursor-pointer font-semibold">Ustozning namuna javobi</summary>
              <p className="mt-3 whitespace-pre-line font-serif text-[16px] leading-relaxed text-ink-800">{prompt.modelAnswer}</p>
            </details>
          )}

          <div className="card p-5">
            <div className="flex flex-wrap items-center gap-3">
              <div>
                <div className="font-semibold">Band 8 versiyasi</div>
                <div className="text-sm text-ink-500">AI sizning g&apos;oyalaringizni saqlagan holda essengizni Band 8 darajasida qayta yozadi.</div>
              </div>
              <button
                onClick={() => band8.run({ task: prompt.task, prompt: prompt.prompt, visual, essay: checked })}
                disabled={band8.loading}
                className="btn-secondary ml-auto border-brand-200 text-brand-700"
              >
                {band8.loading ? <Loader2 className="h-4 w-4 animate-spin" /> : band8.text ? <RotateCcw className="h-4 w-4" /> : <Wand2 className="h-4 w-4" />}
                {band8.text ? "Qayta yaratish" : "Band 8 versiyasini ko'rsatish"}
              </button>
            </div>
            {band8.error && <div className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">{band8.error}</div>}
            {band8.text && (
              <div className="mt-4 rounded-xl border border-brand-100 bg-brand-50/40 p-5 font-serif [&_.md]:text-[16px]">
                <Markdown>{band8.text}</Markdown>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function EssayWithErrors({ essay, errors }: { essay: string; errors: AssessmentT["errors"] }) {
  // Xatolarni matndagi o'rni bo'yicha topamiz (ustma-ust tushganlarini tashlab ketamiz)
  const spans: { s: number; e: number; i: number }[] = [];
  errors.forEach((er, i) => {
    let from = 0;
    for (;;) {
      const s = essay.indexOf(er.original, from);
      if (s < 0 || !er.original) return;
      const e = s + er.original.length;
      if (!spans.some((x) => s < x.e && e > x.s)) {
        spans.push({ s, e, i });
        return;
      }
      from = s + 1;
    }
  });
  spans.sort((a, b) => a.s - b.s);
  const out: React.ReactNode[] = [];
  let pos = 0;
  for (const sp of spans) {
    out.push(essay.slice(pos, sp.s));
    const er = errors[sp.i];
    out.push(
      <a
        key={sp.s}
        href={`#err-${sp.i}`}
        title={`${er.correction} — ${er.explanation}`}
        className={cn("rounded-sm underline decoration-wavy decoration-2 underline-offset-4", CAT[er.category]?.cls)}
      >
        {essay.slice(sp.s, sp.e)}
        <sup className="ml-0.5 font-sans text-[10px] font-bold text-ink-600">{sp.i + 1}</sup>
      </a>,
    );
    pos = sp.e;
  }
  out.push(essay.slice(pos));
  return <div className="whitespace-pre-wrap font-serif text-[16px] leading-loose text-ink-800">{out}</div>;
}
