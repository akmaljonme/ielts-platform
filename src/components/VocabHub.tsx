"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookMarked, GraduationCap, Layers, Search, Trash2, Volume2 } from "lucide-react";
import { useSavedWords, useStore, type SavedWord } from "@/lib/storage";
import { cn } from "@/lib/utils";
import { Container, PageHeader } from "./AppShell";
import { Flashcards, pronounce } from "./Flashcards";
import { useNow } from "./useNow";

const DAY = 86400000;
const INTERVALS = [1, 2, 4, 4]; // kun — oraliqli takrorlash

import { packCount, packKey } from "@/lib/vocab-packs";

type TopicLite = { packs: boolean; id: string; title: string; titleUz: string; icon: string; count: number };

export function VocabHub({ topics }: { topics: TopicLite[] }) {
  const [tab, setTab] = useState<"mine" | "topics">("topics");
  const [words, setWords] = useSavedWords();
  const [review, setReview] = useState(false);
  const [topicQuery, setTopicQuery] = useState("");
  const [q, setQ] = useState("");
  const [progress] = useStore<Record<string, string[]>>("topic-progress", {});
  const now = useNow();
  const due = useMemo(() => words.filter((w) => w.level < 3 && w.nextReview <= now), [words, now]);
  const filtered = words.filter((w) => !q || w.word.toLowerCase().includes(q.toLowerCase()) || w.uz.toLowerCase().includes(q.toLowerCase()));

  const onResult = (word: string, known: boolean) =>
    setWords((list) =>
      list.map((w) => {
        if (w.word !== word) return w;
        const level = known ? Math.min(w.level + 1, 3) : 0;
        return { ...w, level, nextReview: (Math.floor((Date.now()+18000000)/DAY)+INTERVALS[level])*DAY-18000000 };
      }),
    );

  const normalize = (s: string) => s.toLowerCase().replace(/[’‘ʻʼ']/g, "");
  const matches = (t: TopicLite) => normalize(t.title + " " + t.titleUz).includes(normalize(topicQuery.trim()));
  return (
    <Container>
      <PageHeader image="/brand/icons/vocab.webp" eyebrow="Lug'at" title="Lug'at" desc={`${topics.length} ta mavzu · ${topics.reduce((sum, t) => sum + t.count, 0).toLocaleString("en-US").replaceAll(",", " ")} ta so‘z va ibora`} />
      <div className="mb-6 inline-flex rounded-full bg-ink-900/[0.07] p-1">
        {(
          [
            ["topics", "Mavzular bo'yicha", Layers],
            ["mine", `Mening so'zlarim (${words.length})`, BookMarked],
          ] as const
        ).map(([k, label, Icon]) => (
          <button key={k} onClick={() => setTab(k)} className={cn("flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition", tab === k ? "bg-white text-ink-900 shadow-sm" : "text-ink-600 hover:bg-ink-50")}>
            <Icon className="h-4 w-4" /> {label}
          </button>
        ))}
      </div>

      {tab === "topics" && (
        <>
        <input type="search" aria-label="Mavzuni qidirish" placeholder="Mavzuni qidiring, masalan, Nature yoki Tabiat" className="mb-5 w-full rounded-2xl border border-ink-200 bg-transparent p-3" value={topicQuery} onChange={e => setTopicQuery(e.target.value)} />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {topics.map((t, ti) => {
            if (!matches(t)) return null;
            const keys = t.packs ? Array.from({ length: packCount(t.count) }, (_, i) => packKey(i)) : ["words", "article"];
            const done = keys.filter(key => progress[t.id]?.includes(key)).length;
            return (
              <Link prefetch={false} key={t.id} href={`/vocab/${t.id}`} className="card group p-5 transition hover:-translate-y-0.5 hover:bg-white/75">
                <div className={cn("grid h-11 w-11 place-items-center rounded-full num text-lg", ["bg-brand-500/15 text-brand-700", "bg-amber-500/25 text-amber-800", "bg-red-500/15 text-red-700", "bg-ink-900/10"][ti % 4])}>{String(ti + 1).padStart(2, "0")}</div>
                <div className="mt-2 text-lg font-bold">{t.title}</div>
                <div className="text-sm text-ink-500">{t.titleUz} · {t.count} so&apos;z</div>
                <div className="mt-4 flex items-center gap-1.5">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-ink-200">
                    <div className="h-full bg-brand-500" style={{ width: done / keys.length * 100 + "%" }} />
                  </div>
                </div>
                <div className="mt-2 flex items-center justify-between text-xs text-ink-500">
                  <span>{done}/{keys.length} {t.packs ? "to‘plam" : "bosqich"}</span>
                  <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
                </div>
              </Link>
            );
          })}
        </div>
        {!topics.some(matches) && <p>Mavzu topilmadi.</p>}
        <a className="mt-6 inline-block text-sm underline" href="/vocabulary-license.txt">Lug‘at manbalari va litsenziya</a>
        </>
      )}

      {tab === "mine" &&
        (review ? (
          <div>
            <button onClick={() => setReview(false)} className="btn-ghost btn-sm mb-4">← Ro&apos;yxatga qaytish</button>
            <Flashcards cards={due.length ? due : words} onResult={(c, k) => onResult(c.word, k)} onDone={() => setReview(false)} />
          </div>
        ) : words.length === 0 ? (
          <div className="card grid place-items-center p-12 text-center">
            <BookMarked className="mb-2 h-8 w-8 text-ink-400" />
            <div className="font-semibold">Hali so&apos;z saqlanmagan</div>
            <p className="mt-1 max-w-sm text-sm text-ink-500">Reading yoki Listening mashqida notanish so&apos;zni belgilang va &quot;Lug&apos;at&quot; tugmasini bosing — ma&apos;nosi chiqadi va shu yerga saqlanadi.</p>
            <Link href="/reading" className="btn-primary mt-4">Reading&apos;ga o&apos;tish</Link>
          </div>
        ) : (
          <>
            <div className="mb-4 flex flex-wrap items-center gap-3">
              <div className="relative max-w-xs flex-1">
                <Search className="absolute left-3 top-3 h-4 w-4 text-ink-400" />
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Qidirish..." className="input pl-9" />
              </div>
              <button onClick={() => setReview(true)} className="btn-primary ml-auto">
                <GraduationCap className="h-4 w-4" /> Takrorlash {due.length > 0 && <span className="rounded-full bg-white/20 px-1.5 text-xs">{due.length}</span>}
              </button>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              {filtered.map((w) => (
                <WordRow key={w.word} w={w} onDelete={() => setWords((l) => l.filter((x) => x.word !== w.word))} />
              ))}
            </div>
          </>
        ))}
    </Container>
  );
}

function WordRow({ w, onDelete }: { w: SavedWord; onDelete: () => void }) {
  return (
    <div className="card p-4">
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="text-lg font-bold">{w.word}</span>
            {w.pos && <span className="text-xs italic text-ink-500">{w.pos}</span>}
            <button onClick={() => pronounce(w.word)} className="text-ink-400 hover:text-ink-700">
              <Volume2 className="h-4 w-4" />
            </button>
          </div>
          <div className="font-semibold text-brand-700">{w.uz}</div>
          {w.definition && <div className="mt-1 text-sm text-ink-600">{w.definition}</div>}
          {w.context && <div className="mt-2 border-l-2 border-ink-200 pl-2 text-xs italic text-ink-500">{w.context}</div>}
          <div className="mt-2 flex items-center gap-2 text-[11px] text-ink-400">
            <span>{w.source}</span>
            <span className="flex gap-0.5">
              {[0, 1, 2].map((i) => (
                <span key={i} className={cn("h-1.5 w-3 rounded-full", i < w.level ? "bg-emerald-500" : "bg-ink-200")} />
              ))}
            </span>
          </div>
        </div>
        <button onClick={onDelete} className="text-ink-300 hover:text-red-500" title="O'chirish">
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
