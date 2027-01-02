"use client";
import { useState } from "react";
import { Check, RotateCw, Volume2, X } from "lucide-react";

export interface Card {
  word: string;
  pos?: string;
  definition: string;
  uz: string;
  example?: string;
}

export function pronounce(word: string) {
  const u = new SpeechSynthesisUtterance(word);
  u.lang = "en-GB";
  u.rate = 0.9;
  speechSynthesis.cancel();
  speechSynthesis.speak(u);
}

/** Flashcard: so'z -> aylantirish -> "Bilaman" / "Bilmayman". */
export function Flashcards({ cards, onResult, onDone, onFinish }: { onFinish?: () => void; cards: Card[]; onResult?: (c: Card, known: boolean) => void; onDone?: () => void }) {
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [stats, setStats] = useState({ known: 0, unknown: 0 });
  const c = cards[i];

  if (!c)
    return (
      <div className="card p-8 text-center">
        <div className="mx-auto h-10 w-10 rounded-lg bg-amber-400" />
        <div className="mt-2 text-lg font-bold">Takrorlash tugadi</div>
        <div className="mt-1 text-sm text-ink-600">
          Bilaman: <b className="text-emerald-600">{stats.known}</b> · Takrorlash kerak: <b className="text-amber-700">{stats.unknown}</b>
        </div>
        <button
          onClick={() => {
            setI(0);
            setStats({ known: 0, unknown: 0 });
            onDone?.();
          }}
          className="btn-secondary mt-4"
        >
          <RotateCw className="h-4 w-4" /> Yana bir marta
        </button>
      </div>
    );

  const answer = (known: boolean) => {
    onResult?.(c, known);
    setStats((s) => ({ known: s.known + (known ? 1 : 0), unknown: s.unknown + (known ? 0 : 1) }));
    setFlipped(false);
    if (i + 1 === cards.length) onFinish?.();
    setI(i + 1);
  };

  return (
    <div className="mx-auto max-w-lg">
      <div className="mb-2 flex justify-between text-xs text-ink-500">
        <span>
          {i + 1} / {cards.length}
        </span>
        <span>Kartani bosib aylantiring</span>
      </div>
      <button onClick={() => setFlipped((f) => !f)} className="card grid min-h-64 w-full place-items-center p-8 text-center transition hover:shadow-md">
        {!flipped ? (
          <div>
            <div className="text-3xl font-bold [overflow-wrap:anywhere]">{c.word}</div>
            {c.pos && <div className="mt-1 italic text-ink-500">{c.pos}</div>}
            <span
              role="button"
              onClick={(e) => {
                e.stopPropagation();
                pronounce(c.word);
              }}
              className="btn-ghost btn-sm mt-3"
            >
              <Volume2 className="h-4 w-4" /> Talaffuz
            </span>
          </div>
        ) : (
          <div className="animate-fade-up">
            <div className="text-2xl font-bold text-brand-700">{c.uz}</div>
            <div className="mt-2 text-sm text-ink-700">{c.definition}</div>
            {c.example && <div className="mt-3 border-t border-ink-100 pt-3 font-serif italic text-ink-600">“{c.example}”</div>}
          </div>
        )}
      </button>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <button onClick={() => answer(false)} className="btn border border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100">
          <X className="h-4 w-4" /> Bilmayman
        </button>
        <button onClick={() => answer(true)} className="btn bg-emerald-500 text-white hover:bg-emerald-600">
          <Check className="h-4 w-4" /> Bilaman
        </button>
      </div>
    </div>
  );
}
