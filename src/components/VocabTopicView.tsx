"use client";
import { PACK_SIZE, packCount, packKey } from "@/lib/vocab-packs";
import { Fragment, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, BookmarkPlus, BookOpen, Check, CheckCircle2, Layers, Mic, PenLine, Play, Square, Volume2 } from "lucide-react";
import type { VocabTopic } from "@/content/types";
import { saveWord, useSavedWords, useStore } from "@/lib/storage";
import { saveRecording } from "@/lib/recordings";
import { cn, fmtTime } from "@/lib/utils";
import { Flashcards, pronounce } from "./Flashcards";
import { SelectionTools } from "./runner/SelectionTools";
import { useRecorder } from "./useRecorder";

const STEPS = [
  { key: "words", label: "So'zlar", icon: Layers },
  { key: "article", label: "Maqola", icon: BookOpen },
  { key: "speaking", label: "Speaking", icon: Mic },
  { key: "essay", label: "Esse", icon: PenLine },
] as const;
type StepKey = (typeof STEPS)[number]["key"];

export function VocabTopicView({ topic }: { topic: VocabTopic }) {
  const [step, setStep] = useState<StepKey>("words");
  const [progress, setProgress] = useStore<Record<string, string[]>>("topic-progress", {});
  const [cardsMode, setCardsMode] = useState(false);
  const [saved] = useSavedWords();
  const done = progress[topic.id] ?? [];
  const [pack, setPack] = useState(0);
  const isPack = !topic.article.title;
  const count = packCount(topic.words.length);
  const current = isPack ? packKey(pack) : "words";
  const words = isPack ? topic.words.slice(pack * PACK_SIZE, (pack + 1) * PACK_SIZE) : topic.words;
  const articleRef = useRef<HTMLDivElement>(null);
  const [tip, setTip] = useState<string | null>(null);

  const markDone = (k: string) => setProgress((p) => ({ ...p, [topic.id]: [...new Set([...(p[topic.id] ?? []), k])] }));
  const isSaved = (w: string) => saved.some((s) => s.word.toLowerCase() === w.toLowerCase());
  const add = (w: VocabTopic["words"][number]) => saveWord({ ...w, source: `Mavzu: ${topic.title}` });

  return (
    <div className="mx-auto break-words max-w-5xl px-4 py-8 sm:px-6">
      <Link href="/vocab" className="btn-ghost btn-sm -ml-2 mb-4">
        <ArrowLeft className="h-4 w-4" /> Lug&apos;at
      </Link>
      <div className="flex items-center gap-3">
        <div className="grid h-14 w-14 place-items-center rounded-full bg-brand-500/15 num text-2xl text-brand-700">{topic.title[0]}</div>
        <div>
          <h1 className="h-section">{topic.title}</h1>
          <div className="text-sm text-ink-500">{topic.titleUz} · {topic.words.length} so&apos;z · barcha bosqichlar ixtiyoriy</div>
        </div>
      </div>

      {isPack ? (
        <div className="my-6 flex flex-wrap items-center gap-3">
          <label className="font-semibold">To‘plam
            <select className="ml-2 rounded-xl border bg-transparent p-2" value={pack} onChange={e => setPack(Number(e.target.value))}>
              {Array.from({ length: count }, (_, i) => (
                <option key={i} value={i}>{i + 1} / {count} {done.includes(packKey(i)) ? "✓" : ""}</option>
              ))}
            </select>
          </label>
          <span>{pack * PACK_SIZE + 1}–{pack * PACK_SIZE + words.length} · {words.length} ta so‘z</span>
        </div>
      ) : <div className="my-6 grid grid-cols-2 sm:grid-cols-4 gap-2">
        {STEPS.map((s, i) => (
          <button
            key={s.key}
            disabled={s.key==="essay"||s.key==="speaking"}
            onClick={() => setStep(s.key)}
            className={cn(
              "flex flex-col items-center gap-1 rounded-2xl border-2 p-3 text-sm font-semibold transition sm:flex-row sm:justify-center sm:gap-2",
              step === s.key ? "border-ink-900 bg-ink-900 text-white" : "border-white/70 bg-white/50 text-ink-700 hover:bg-white/80",
            )}
          >
            {done.includes(s.key) ? <CheckCircle2 className="h-5 w-5 text-emerald-500" /> : <s.icon className="h-5 w-5" />}
            <span>
              <span className="hidden sm:inline">{i + 1}. </span>
              {s.label}{(s.key==="essay"||s.key==="speaking")&&<small className="block">Tez orada</small>}
            </span>
          </button>
        ))}
      </div>}

      {step === "words" && (
        <div>
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <button onClick={() => setCardsMode(false)} className={cn("btn btn-sm", !cardsMode ? "bg-ink-900 text-white" : "border border-ink-200 bg-white")}>Ro&apos;yxat</button>
            <button onClick={() => setCardsMode(true)} className={cn("btn btn-sm", cardsMode ? "bg-ink-900 text-white" : "border border-ink-200 bg-white")}>Flashcard</button>
            <button onClick={() => words.forEach(add)} className="btn-ghost btn-sm ml-auto">
              <BookmarkPlus className="h-4 w-4" /> {words.length} ta so‘zni saqlash
            </button>
          </div>
          {cardsMode ? (
            <Flashcards key={current} cards={words} onFinish={() => markDone(current)} />
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {words.map((w) => (
                <div key={w.word} className="card p-4">
                  <div className="flex items-center gap-2">
                    <span className="min-w-0 break-words text-lg font-bold">{w.word}</span>
                    <span className="text-xs italic text-ink-500">{w.pos}</span>
                    <button onClick={() => pronounce(w.word)} className="text-ink-400 hover:text-ink-700">
                      <Volume2 className="h-4 w-4" />
                    </button>
                    <button onClick={() => add(w)} disabled={isSaved(w.word)} className="ml-auto text-ink-400 hover:text-pink-600 disabled:text-emerald-500" title="Lug'atimga qo'shish">
                      {isSaved(w.word) ? <Check className="h-4 w-4" /> : <BookmarkPlus className="h-4 w-4" />}
                    </button>
                  </div>
                  <div className="font-semibold text-brand-700">{w.uz}</div>
                  <div className="mt-1 text-sm text-ink-600">{w.definition}</div>
                  {w.example && <div className="mt-2 border-l-2 border-pink-200 pl-2 font-serif text-sm italic text-ink-600">{w.example}</div>}
                </div>
              ))}
            </div>
          )}
          {isPack ? <StepFooter done={done.includes(current)} onDone={() => {
            markDone(current);
            if (pack + 1 < count) {
              setPack(pack + 1);
              document.querySelector("h1")?.scrollIntoView({ block: "center" });
            }
          }} next={pack + 1 < count ? "Tugatish va keyingi to‘plamga o‘tish" : done.includes(current) ? "Tugatildi" : "To‘plamni tugatish"} /> : <StepFooter done={done.includes("words")} onDone={() => { markDone("words"); setStep("article"); }} next="Maqolaga o'tish" />}
        </div>
      )}

      {step === "article" && (
        <div>
          <div ref={articleRef} className="card p-6 sm:p-8">
            <h2 className="mb-4 font-serif text-2xl font-bold">{topic.article.title}</h2>
            <div className="passage">
              {topic.article.paragraphs.map((p, i) => (
                <p key={i}>
                  <Highlighted text={p} words={topic.words} onPick={setTip} />
                </p>
              ))}
            </div>
            <SelectionTools containerRef={articleRef} allowLookup source={`Maqola: ${topic.article.title}`} />
          </div>
          {tip && (
            <div className="fixed bottom-24 left-1/2 z-40 w-[min(480px,90vw)] -translate-x-1/2 rounded-2xl bg-ink-900 p-4 text-sm text-white shadow-xl animate-fade-up lg:bottom-8" onClick={() => setTip(null)}>
              {(() => {
                const w = topic.words.find((x) => x.word === tip)!;
                return (
                  <>
                    <b>{w.word}</b> <i className="text-white/60">{w.pos}</i> — <span className="text-pink-300">{w.uz}</span>
                    <div className="mt-1 text-white/70">{w.definition}</div>
                  </>
                );
              })()}
            </div>
          )}
          <p className="mt-3 text-xs text-ink-500">Pushti so&apos;zlar — mavzu lug&apos;ati (bosing). Boshqa notanish so&apos;zni belgilab, &quot;Lug&apos;at&quot; orqali saqlashingiz mumkin.</p>
          <StepFooter done={done.includes("article")} onDone={() => { markDone("article"); setStep("words"); }} next="So‘zlarga qaytish" />
        </div>
      )}

      {step === "speaking" && (
        <div>
          <p className="mb-4 text-sm text-ink-600">Yangi so&apos;zlarni ishlatib javob bering. Javobingizni yozib olib, qayta eshiting.</p>
          <div className="space-y-3">
            {topic.speakingQuestions.map((q, i) => (
              <SpeakingQ key={i} q={q} topic={topic} />
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-1.5">
            {topic.words.map((w) => (
              <span key={w.word} className="chip bg-pink-50 text-pink-700">{w.word}</span>
            ))}
          </div>
          <StepFooter done={done.includes("speaking")} onDone={() => { markDone("speaking"); setStep("essay"); }} next="Essega o'tish" />
        </div>
      )}

      {step === "essay" && (
        <div className="card p-6">
          <div className="text-xs font-semibold uppercase tracking-wide text-ink-500">Writing Task 2</div>
          <p className="mt-2 font-serif text-lg leading-relaxed">{topic.essayPrompt}</p>
          <div className="mt-4 flex flex-wrap gap-1.5">
            {topic.words.map((w) => (
              <span key={w.word} className="chip bg-pink-50 text-pink-700">{w.word}</span>
            ))}
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link href={`/writing/topic-${topic.id}`} onClick={() => markDone("essay")} className="btn-primary">
              <PenLine className="h-4 w-4" /> Esse yozish (AI tekshiradi)
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

function StepFooter({ done, onDone, next }: { done: boolean; onDone: () => void; next: string }) {
  return (
    <div className="mt-6 flex justify-end">
      <button onClick={onDone} className="btn-primary">
        {done ? <Check className="h-4 w-4" /> : null} {next} →
      </button>
    </div>
  );
}

/** Maqoladagi mavzu so'zlarini ajratib ko'rsatish. */
function Highlighted({ text, words, onPick }: { text: string; words: VocabTopic["words"]; onPick: (w: string) => void }) {
  const sorted = [...words].sort((a, b) => b.word.length - a.word.length);
  const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(`(${sorted.map((w) => esc(w.word)).join("|")})`, "gi");
  return (
    <>
      {text.split(re).map((part, i) => {
        const hit = sorted.find((w) => w.word.toLowerCase() === part.toLowerCase());
        return hit ? (
          <button key={i} onClick={() => onPick(hit.word)} className="rounded bg-pink-100 px-0.5 font-medium text-pink-800 hover:bg-pink-200">
            {part}
          </button>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        );
      })}
    </>
  );
}

function SpeakingQ({ q, topic }: { q: string; topic: VocabTopic }) {
  const rec = useRecorder();
  const [url, setUrl] = useState<string | null>(null);
  async function toggle() {
    if (rec.recording) {
      const r = await rec.stop();
      if (r) {
        setUrl(URL.createObjectURL(r.blob));
        await saveRecording({ id: crypto.randomUUID(), kind: "speaking-mock", refId: `topic-${topic.id}`, title: `Mavzu: ${topic.title}`, label: q.slice(0, 80), blob: r.blob, durationSec: r.durationSec, at: Date.now() });
      }
    } else await rec.start();
  }
  return (
    <div className="card p-4">
      <div className="font-serif text-lg">{q}</div>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <button onClick={toggle} className={cn("btn btn-sm", rec.recording ? "rec-pulse bg-red-500 text-white" : "border border-ink-200 bg-white")}>
          {rec.recording ? <Square className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />} {rec.recording ? fmtTime(rec.seconds) : "Javobni yozish"}
        </button>
        {url && <audio controls src={url} className="h-9" />}
        {url && <span className="flex items-center gap-1 text-xs text-emerald-600"><Play className="h-3 w-3" /> Saqlandi</span>}
        {rec.error && <span className="text-xs text-red-600">{rec.error}</span>}
      </div>
    </div>
  );
}
