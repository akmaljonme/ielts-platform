"use client";
import {createPortal} from "react-dom";
import { aiFetch } from "@/lib/account";
import { useCallback, useEffect, useRef, useState } from "react";
import { BookmarkPlus, Highlighter, Languages, Loader2, X, Check, Eraser } from "lucide-react";
import { saveWord } from "@/lib/storage";
import { vocabTopics } from "@/content/vocab";

type Pos = { x: number; y: number };

/**
 * Matn tanlanganda chiqadigan kichik panel: "Belgilash" (highlight) va "Lug'at" (so'z ma'nosi).
 * `container` ichidagi tanlovlarni kuzatadi.
 */
export function SelectionTools({
  containerRef,
  allowLookup,
  source,
}: {
  containerRef: React.RefObject<HTMLElement | null>;
  allowLookup: boolean;
  source: string;
}) {
  const [pos, setPos] = useState<Pos | null>(null);
  const [selected, setSelected] = useState<{ text: string; sentence: string } | null>(null);
  const [lookup, setLookup] = useState<{ word: string; sentence: string } | null>(null);
  const rangeRef = useRef<Range | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const onUp = () => {
      setTimeout(() => {
        const sel = window.getSelection();
        if (!sel || sel.isCollapsed || !sel.rangeCount) return setPos(null);
        const range = sel.getRangeAt(0);
        if (!el.contains(range.commonAncestorContainer)) return setPos(null);
        const text = sel.toString().trim();
        if (!text || text.length > 300) return setPos(null);
        const rect = range.getBoundingClientRect();
        rangeRef.current = range.cloneRange();
        const full = (range.startContainer.parentElement?.closest("p,li,div")?.textContent ?? "").replace(/\s+/g, " ");
        const sentence = full.split(/(?<=[.!?])\s+/).find((s) => s.includes(text.split(" ")[0])) ?? full.slice(0, 300);
        setSelected({ text, sentence });
        setPos({ x: rect.left + rect.width / 2, y: rect.top });
      }, 10);
    };
    const onDown = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest("[data-seltools]")) setPos(null);
    };
    el.addEventListener("mouseup", onUp);
    el.addEventListener("touchend", onUp);
    document.addEventListener("mousedown", onDown);
    const onScroll = () => setPos(null);
    el.addEventListener("scroll", onScroll, true);
    return () => {
      el.removeEventListener("mouseup", onUp);
      el.removeEventListener("touchend", onUp);
      document.removeEventListener("mousedown", onDown);
      el.removeEventListener("scroll", onScroll, true);
    };
  }, [containerRef]);

  const highlight = useCallback(() => {
    const r = rangeRef.current;
    const reg = typeof CSS !== "undefined" ? (CSS as unknown as { highlights?: Map<string, unknown> }).highlights : undefined;
    const HL = (globalThis as unknown as { Highlight?: new (...r: Range[]) => { add(r: Range): void } }).Highlight;
    if (r && reg && HL) {
      const existing = reg.get("user-hl") as { add(r: Range): void } | undefined;
      if (existing) existing.add(r);
      else reg.set("user-hl", new HL(r));
    }
    window.getSelection()?.removeAllRanges();
    setPos(null);
  }, []);

  const clearHighlights = useCallback(() => {
    (CSS as unknown as { highlights?: Map<string, unknown> }).highlights?.delete("user-hl");
    setPos(null);
  }, []);

  return (
    <>
      {pos && selected && createPortal(
        <div
          data-seltools
          className="fixed z-[1150] flex w-max max-w-[98vw] -translate-x-1/2 -translate-y-full items-center gap-0.5 rounded-xl bg-ink-900 p-1 text-white shadow-xl"
          style={{ left: Math.max(148,Math.min(window.innerWidth-148,pos.x)), top: Math.max(65,pos.y - 8) }}
        >
          <ToolBtn onClick={highlight} icon={<Highlighter className="h-4 w-4" />} label="Belgilash" />
          <ToolBtn onClick={clearHighlights} icon={<Eraser className="h-4 w-4" />} label="Tozalash" />
          {allowLookup && selected.text.split(/\s+/).length <= 5 && (
            <ToolBtn
              onClick={() => {
                setLookup({ word: selected.text.replace(/^[^\w]+|[^\w]+$/g, ""), sentence: selected.sentence });
                setPos(null);
              }}
              icon={<Languages className="h-4 w-4" />}
              label="Lug'at"
            />
          )}
        </div>, document.body
      )}
      {lookup && createPortal(<WordLookup word={lookup.word} sentence={lookup.sentence} source={source} onClose={() => setLookup(null)} />,document.body)}
    </>
  );
}

function ToolBtn({ onClick, icon, label }: { onClick: () => void; icon: React.ReactNode; label: string }) {
  return (
    <button onMouseDown={(e) => e.preventDefault()} onClick={onClick} className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium hover:bg-white/15">
      {icon}
      {label}
    </button>
  );
}

type Def = { lemma: string; pos: string; definition: string; uz: string; example: string };

function localLookup(word: string): Def | null {
  const w = word.toLowerCase();
  for (const t of vocabTopics)
    for (const v of t.words)
      if (v.word.toLowerCase() === w) return { lemma: v.word, pos: v.pos, definition: v.definition, uz: v.uz, example: v.example };
  return null;
}

export function WordLookup({ word, sentence, source, onClose }: { word: string; sentence: string; source: string; onClose: () => void }) {
  const [local] = useState(() => localLookup(word));
  const [def, setDef] = useState<Def | null>(local);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(!local);
  const [saved, setSaved] = useState(false);
  const [manualUz, setManualUz] = useState("");

  useEffect(() => {
    if (local) return;
    let cancelled = false;
    aiFetch("/api/ai/define", { word, sentence })
      .then(async (r) => {
        const j = await r.json();
        if (cancelled) return;
        if (!r.ok) setError(j.error ?? "Xatolik");
        else setDef(j);
      })
      .catch(() => !cancelled && setError("Internet aloqasini tekshiring."))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [word, sentence, local]);

  function save() {
    const ok = saveWord({
      word: def?.lemma ?? word,
      pos: def?.pos,
      definition: def?.definition ?? "",
      uz: def?.uz ?? manualUz,
      example: def?.example,
      context: sentence,
      source,
    });
    setSaved(true);
    if (!ok) setError("Bu so'z lug'atingizda allaqachon bor.");
  }

  return (
    <div role="dialog" aria-modal="true" className="fixed inset-0 z-[1400] grid place-items-center bg-ink-900/50 p-4" onClick={onClose}>
      <div className="paper-solid max-h-[85dvh] overflow-y-auto rounded-3xl w-full max-w-md p-5 shadow-xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between">
          <div>
            <div className="text-xl font-bold">{def?.lemma ?? word}</div>
            {def?.pos && <div className="text-sm italic text-ink-500">{def.pos}</div>}
          </div>
          <button onClick={onClose} className="btn-ghost btn-sm">
            <X className="h-4 w-4" />
          </button>
        </div>
        {loading && (
          <div className="flex items-center gap-2 py-6 text-sm text-ink-500">
            <Loader2 className="h-4 w-4 animate-spin" /> Ma&apos;nosi qidirilmoqda...
          </div>
        )}
        {def && (
          <div className="mt-3 space-y-3">
            <div className="rounded-xl bg-brand-50 px-4 py-3">
              <div className="text-xs font-semibold uppercase text-brand-600">O&apos;zbekcha</div>
              <div className="text-lg font-semibold text-brand-900">{def.uz}</div>
            </div>
            <div className="text-sm text-ink-700">{def.definition}</div>
            <div className="border-l-2 border-ink-200 pl-3 text-sm italic text-ink-600">{def.example}</div>
          </div>
        )}
        {!loading && !def && (
          <div className="mt-3 space-y-2">
            <div className="text-sm text-ink-500">{error} Tarjimani o&apos;zingiz yozib saqlashingiz mumkin:</div>
            <input className="input" value={manualUz} onChange={(e) => setManualUz(e.target.value)} placeholder="O'zbekcha tarjimasi" />
          </div>
        )}
        <div className="mt-4 rounded-lg bg-ink-50 p-3 text-xs text-ink-500">
          <span className="font-semibold">Kontekst:</span> {sentence}
        </div>
        <div className="mt-4 flex justify-end gap-2">
          <button onClick={onClose} className="btn-secondary">Yopish</button>
          <button onClick={save} disabled={saved || loading || (!def && !manualUz.trim())} className="btn-primary">
            {saved ? <Check className="h-4 w-4" /> : <BookmarkPlus className="h-4 w-4" />}
            {saved ? (error ? "Allaqachon bor" : "Saqlandi") : "Lug'atga saqlash"}
          </button>
        </div>
      </div>
    </div>
  );
}
