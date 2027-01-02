"use client";
import { createPortal } from "react-dom";
import { useEffect, useState } from "react";
import { useSavedWords, useStore } from "@/lib/storage";
import { dayMs } from "@/lib/learning";
export function Notebook({ source }: { source: string }) {
  const [pairs, save] = useStore<{ question: string; text: string }[]>("pairs-" + source, []);
  const [words, update] = useSavedWords();
  const [open, show] = useState(false),
    [left, change] = useState(""),
    [right, translate] = useState(""),
    [word, mode] = useState(false);
  const [pick, select] = useState("");
  useEffect(() => {
    const tap = (e: MouseEvent) => {
      if (
        !(e.target instanceof Element) ||
        !e.target.closest(".exam-main") ||
        e.target.closest("button,input,textarea,select,label")
      )
        return;
      const selected = window.getSelection()?.toString().trim();
      if (selected) {
        select(selected.slice(0, 120));
        return;
      }
      const r = document.caretRangeFromPoint?.(e.clientX, e.clientY);
      if (!r || r.startContainer.nodeType !== 3) return;
      const value = r.startContainer.textContent ?? "",
        i = r.startOffset;
      select(
        ((value.slice(0, i).match(/[a-z'-]+$/i)?.[0] ?? "") + (value.slice(i).match(/^[a-z'-]+/i)?.[0] ?? "")).slice(
          0,
          80,
        ),
      );
    };
    document.addEventListener("click", tap);
    return () => document.removeEventListener("click", tap);
  }, []);
  useEffect(()=>{
    function dismiss(event:KeyboardEvent){
      if(event.key==="Escape"){show(false);select("")}
    }
    document.addEventListener("keydown",dismiss);
    return ()=>document.removeEventListener("keydown",dismiss);
  },[]);
  function choose(v: boolean) {
    mode(v);
    change(pick);
    translate("");
    select("");
    show(true);
  }
  return (
    <>
      <button className="btn-secondary btn-sm" onClick={() => show(true)}>
        Daftar
      </button>
      {pick &&
        createPortal(
          <div className="paper-solid fixed bottom-28 left-1/2 z-[1100] flex max-w-full -translate-x-1/2 items-center gap-2 rounded-xl bg-white p-2 shadow-xl">
            <span className="max-w-24 truncate">{pick}</span>
            <button className="btn-secondary btn-sm" onClick={() => choose(true)}>
              + So‘z
            </button>
            <button className="btn-secondary btn-sm" onClick={() => choose(false)}>
              + Kalit
            </button>
            <button aria-label="Yopish" onClick={() => select("")}>
              ×
            </button>
          </div>,
          document.body,
        )}
      {open &&
        createPortal(
          <aside role="dialog" aria-label="Mashq daftari" className="paper-solid fixed right-0 top-0 z-[1200] h-dvh w-full max-w-md space-y-4 overflow-y-auto bg-white p-5 shadow-xl">
            <button className="float-right" onClick={() => show(false)}>
              Yopish ×
            </button>
            <h2 className="text-xl font-bold">Mashq daftari</h2>
            <button className={word ? "btn-secondary" : "btn-primary"} onClick={() => { if(word)choose(false); }}>
              Kalit so‘zlar jadvali
            </button>
            <button className={word ? "btn-primary" : "btn-secondary"} onClick={() => { if(!word)choose(true); }}>
              Lug‘at
            </button>
            <form
              className="space-y-3"
              onSubmit={(e) => {
                e.preventDefault();
                const a = left.trim(),
                  b = right.trim();
                if (!a || !b) return;
                if (word) {
                  const same = words.find((w) => w.word.toLowerCase() === a.toLowerCase());
                  if (same) update(words.map((w) => (w === same ? { ...w, uz: b } : w)));
                  else
                    update([
                      {
                        word: a,
                        uz: b,
                        definition: "",
                        source,
                        level: 0,
                        addedAt: Date.now(),
                        nextReview: (Math.floor((Date.now() + 18000000) / dayMs) + 1) * dayMs - 18000000,
                      },
                      ...words,
                    ]);
                } else save([{ question: a, text: b }, ...pairs.filter((p) => p.question !== a)]);
                change("");
                translate("");
              }}
            >
              <div className="grid grid-cols-2 gap-2">
                <label>
                  {word ? "Inglizcha" : "Savolda"}
                  <input className="input" maxLength={120} value={left} onChange={(e) => change(e.target.value)} />
                </label>
                <label>
                  {word ? "O‘zbekcha" : "Matn yoki audio"}
                  <input className="input" maxLength={240} value={right} onChange={(e) => translate(e.target.value)} />
                </label>
              </div>
              <button className="btn-primary" disabled={!left.trim() || !right.trim()}>
                Saqlash
              </button>
            </form>
            <table className="w-full table-fixed text-left text-sm">
              <thead><tr><th className="p-2">{word?"So‘z":"Savoldagi kalit"}</th><th className="p-2">{word?"Tarjima":"Matn yoki audiodagi ifoda"}</th></tr></thead>
              <tbody>{(word ? words.map(w=>({question:w.word,text:w.uz})) : pairs).map(p=>(
                <tr key={p.question} className="border-t border-ink-900/15 align-top [overflow-wrap:anywhere]">
                  <td className="p-2"><button className="text-left font-semibold underline" onClick={()=>{change(p.question);translate(p.text)}}>{p.question}</button></td>
                  <td className="p-2">{p.text}</td>
                </tr>))}</tbody>
            </table>
            {!word&&!pairs.length&&<p className="text-sm text-ink-600">Masalan, savoldagi “increase” va matndagi “rise” so‘zlarini bir qatorga yozing.</p>}
          </aside>,
          document.body,
        )}
    </>
  );
}
