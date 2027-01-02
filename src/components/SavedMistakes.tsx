"use client";
import { label as questionName } from "@/lib/learning";
import { RecallList } from "./RecallList";
import { useState } from "react";
import Link from "next/link";
import { Bookmark, FolderPlus, NotebookPen, Trash2 } from "lucide-react";
import { ieltsOnly } from "@/lib/progress";
import { patchSaved, removeCollection, toggleSaved, useCollections, useSaved, type SavedQ } from "@/lib/saved";
import { useAttempts } from "@/lib/storage";
import { cn, fmtDate } from "@/lib/utils";
import { Container } from "./AppShell";
import { MistakeBook } from "./MistakeBook";
import { MistakeReview } from "./MistakeReview";

type Tab = "saved" | "mistakes" | "notes" | "collections";
const TITLE: Record<Tab, string> = { saved: "Saqlangan savollar", mistakes: "Xatolar tarixi", notes: "Izohlar", collections: "To‘plamlar" };

/** Saved & Mistakes: saqlangan savollar, xatolar daftari, izohlar va to'plamlar — bitta sahifada, yorliqlar bilan. */
export function SavedMistakes() {
  const [tab, setTab] = useState<Tab>(() => (typeof window !== "undefined" && window.location.hash === "#mistakes" ? "mistakes" : "saved"));
  const [all] = useSaved();
  const [collections, setCollections] = useCollections();
  const [attempts] = useAttempts();
  const [openCol, setOpenCol] = useState<string | null>(null);
  const [name, setName] = useState("");

  const saved = all.filter((q) => q.exam === "ielts");
  const notes = saved.filter((q) => q.note.trim());
  const mistakes = ieltsOnly(attempts).reduce((n, a) => n + (a.wrong?.filter((w) => w.yours.trim()).length ?? 0), 0);
  const count: Record<Tab, number> = { saved: saved.length, mistakes, notes: notes.length, collections: collections.length };
  const bank = "/reading";

  function addCollection() {
    const n = name.trim();
    if (!n || collections.length >= 30) return;
    setCollections((p) => [...p, { id: crypto.randomUUID(), name: n.slice(0, 40), at: Date.now() }]);
    setName("");
  }

  const card = (q: SavedQ) => (
    <li key={q.key} className="card p-5">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-ink-500">
        <span className="chip bg-ink-100 text-ink-700">{questionName(q.type)}</span>
        <span className="min-w-0 truncate">{q.title}</span>
        <span className="ml-auto shrink-0">{fmtDate(q.at, true)}</span>
      </div>
      <p className="mt-3 whitespace-pre-line text-[15px] leading-relaxed text-ink-900">{q.prompt}</p>
      <div className={cn("mt-3 grid gap-2", q.yours && "sm:grid-cols-2")}>
        {q.yours && (
          <div className="rounded-2xl bg-red-500/10 px-4 py-2.5 text-sm">
            <div className="text-xs font-bold text-red-700">Sizning javobingiz</div>
            <div className="mt-0.5 font-semibold">{q.yours}</div>
          </div>
        )}
        <details className="rounded-2xl bg-emerald-500/15 px-4 py-2.5 text-sm">
          <summary className="cursor-pointer text-xs font-bold text-emerald-700">To&apos;g&apos;ri javobni ko&apos;rsatish</summary>
          <div className="mt-1 font-semibold">{q.correct}</div>
        </details>
      </div>
      <label className="mt-3 block">
        <span className="flex items-center gap-1.5 text-xs font-bold text-ink-600"><NotebookPen className="h-3.5 w-3.5" /> Izohim</span>
        <textarea
          defaultValue={q.note}
          onBlur={(e) => e.target.value !== q.note && patchSaved(q.key, { note: e.target.value.slice(0, 1000) })}
          rows={2}
          maxLength={1000}
          placeholder="Nega xato qildim? Qaysi qoidani eslab qolishim kerak?"
          className="input mt-1 resize-y text-sm"
        />
      </label>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {collections.map((c) => {
          const on = q.collections.includes(c.id);
          return (
            <button key={c.id} onClick={() => patchSaved(q.key, { collections: on ? q.collections.filter((x) => x !== c.id) : [...q.collections, c.id] })} aria-pressed={on} className={cn("chip transition-colors", on ? "bg-brand-500 text-white" : "bg-ink-100 text-ink-700 hover:bg-ink-200")}>
              {c.name}
            </button>
          );
        })}
        <button onClick={() => toggleSaved(q)} className="btn-ghost btn-sm ml-auto text-red-700"><Trash2 className="h-3.5 w-3.5" /> Olib tashlash</button>
      </div>
    </li>
  );

  const empty = (icon: React.ReactNode, title: string, text: string, cta?: React.ReactNode) => (
    <div className="card grid place-items-center px-6 py-14 text-center">
      <div className="text-ink-400">{icon}</div>
      <div className="mt-4 text-xl font-bold">{title}</div>
      <p className="mt-1.5 max-w-md text-sm text-ink-600">{text}</p>
      {cta && <div className="mt-5">{cta}</div>}
    </div>
  );

  return (
    <Container className="max-w-5xl">
      <h1 className="flex items-center gap-3 text-4xl sm:text-5xl">
        <Bookmark className="h-9 w-9 shrink-0 text-ink-500" fill="currentColor" />
        {TITLE[tab]} <span className="text-ink-400">({count[tab]})</span>
      </h1>

      <div className="mt-5 flex gap-1 overflow-x-auto border-b border-ink-900/15 [scrollbar-width:none]" role="tablist">
        {(Object.keys(TITLE) as Tab[]).map((k) => (
          <button key={k} role="tab" aria-selected={tab === k} onClick={() => { setTab(k); setOpenCol(null); }} className={cn("-mb-px shrink-0 whitespace-nowrap border-b-2 px-3 py-2.5 text-[15px] font-bold transition-colors sm:px-4", tab === k ? "border-ink-900 text-ink-900" : "border-transparent text-ink-500 hover:text-ink-800")}>
            {TITLE[k]}
          </button>
        ))}
      </div>

      <div className="mt-5">
        {tab === "saved" &&
          (saved.length ? (
            <ul className="space-y-3">{saved.map(card)}</ul>
          ) : (
            empty(<Bookmark className="h-12 w-12" fill="currentColor" />, "Hali saqlangan savol yo'q", "Test tahlilida yoki xatolar ro'yxatida “Saqlash” tugmasini bosing — savol shu yerga tushadi va unga izoh yozishingiz mumkin.", <Link href={bank} className="btn-secondary">Mashqlarga o&apos;tish</Link>)
          ))}

        {tab === "mistakes" && (
          <>
            <RecallList />
            <MistakeReview />
            <MistakeBook embedded />
          </>
        )}

        {tab === "notes" &&
          (notes.length ? (
            <ul className="space-y-3">
              {notes.map((q) => (
                <li key={q.key} className="card p-5">
                  <div className="flex flex-wrap items-center gap-x-3 text-xs font-semibold text-ink-500"><span className="chip bg-ink-100 text-ink-700">{questionName(q.type)}</span><span className="min-w-0 truncate">{q.title}</span></div>
                  <p className="mt-3 whitespace-pre-line rounded-2xl bg-amber-400/25 px-4 py-3 text-[15px] font-medium leading-relaxed">{q.note}</p>
                  <p className="mt-3 line-clamp-3 whitespace-pre-line text-sm text-ink-600">{q.prompt}</p>
                </li>
              ))}
            </ul>
          ) : (
            empty(<NotebookPen className="h-12 w-12" />, "Hali izoh yozilmagan", "Saqlangan savol ostidagi “Izohim” maydoniga yozganlaringiz shu yerda bir joyga yig'iladi.", <button onClick={() => setTab("saved")} className="btn-secondary">Saqlangan savollar</button>)
          ))}

        {tab === "collections" && (
          <>
            <form onSubmit={(e) => { e.preventDefault(); addCollection(); }} className="mb-4 flex max-w-md gap-2">
              <input value={name} onChange={(e) => setName(e.target.value)} maxLength={40} placeholder="Yangi to'plam nomi (masalan: Grammatika)" aria-label="Yangi to'plam nomi" className="input min-w-0 flex-1" />
              <button disabled={!name.trim()} className="btn-primary shrink-0"><FolderPlus className="h-4 w-4" /> Yaratish</button>
            </form>
            {!collections.length ? (
              empty(<FolderPlus className="h-12 w-12" />, "Hali to'plam yo'q", "To'plam — saqlangan savollarni mavzu bo'yicha guruhlash uchun papka. Yuqorida nom yozib yarating, keyin saqlangan savol ostida shu to'plamni belgilang.")
            ) : (
              <>
                <div className="flex flex-wrap gap-2">
                  {collections.map((c) => {
                    const n = saved.filter((q) => q.collections.includes(c.id)).length;
                    return (
                      <span key={c.id} className={cn("flex items-center gap-1 rounded-full py-1 pl-4 pr-1 text-sm font-bold transition-colors", openCol === c.id ? "bg-ink-900 text-white" : "bg-white/70")}>
                        <button onClick={() => setOpenCol(openCol === c.id ? null : c.id)} aria-pressed={openCol === c.id}>{c.name} · {n}</button>
                        <button onClick={() => window.confirm(`"${c.name}" to'plami o'chirilsinmi? Savollarning o'zi saqlanib qoladi.`) && (removeCollection(c.id), setOpenCol(null))} aria-label={`${c.name} — o'chirish`} className="grid h-7 w-7 place-items-center rounded-full opacity-60 hover:opacity-100"><Trash2 className="h-3.5 w-3.5" /></button>
                      </span>
                    );
                  })}
                </div>
                {openCol ? (
                  <ul className="mt-4 space-y-3">
                    {saved.filter((q) => q.collections.includes(openCol)).map(card)}
                    {!saved.some((q) => q.collections.includes(openCol)) && <li className="card p-6 text-center text-sm text-ink-600">Bu to&apos;plamda hali savol yo&apos;q. Saqlangan savol ostida to&apos;plam nomini bosing.</li>}
                  </ul>
                ) : (
                  <p className="mt-4 text-sm text-ink-600">Ichidagi savollarni ko&apos;rish uchun to&apos;plamni bosing.</p>
                )}
              </>
            )}
          </>
        )}
      </div>
    </Container>
  );
}
