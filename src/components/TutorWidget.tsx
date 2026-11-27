"use client";
import { useState } from "react";
import { MessageSquareText, X, Maximize2 } from "lucide-react";
import Link from "next/link";
import { TutorChat } from "./TutorChat";

export function TutorWidget() {
  const [open, setOpen] = useState(false);
  return (
    <>
      {open && (
        <div className="fixed bottom-20 right-4 z-40 flex h-[min(600px,75vh)] w-[min(420px,calc(100vw-2rem))] flex-col overflow-hidden glass rounded-3xl !bg-white/75 animate-fade-up lg:bottom-6">
          <div className="flex items-center gap-2 border-b border-ink-900/10 px-4 py-3">
            <MessageSquareText className="h-4 w-4" />
            <div className="font-semibold">AI Ustoz</div>
            <Link href="/tutor" className="btn-ghost btn-sm ml-auto" title="To'liq ekran">
              <Maximize2 className="h-4 w-4" />
            </Link>
            <button onClick={() => setOpen(false)} className="btn-ghost btn-sm" title="Yopish">
              <X className="h-4 w-4" />
            </button>
          </div>
          <TutorChat compact />
        </div>
      )}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="glass fixed bottom-20 right-4 z-40 flex items-center gap-2 rounded-full px-4 py-3 text-sm font-semibold text-ink-900 transition hover:-translate-y-0.5 hover:bg-white/80 lg:bottom-6"
        >
          <span className="grid h-6 w-6 place-items-center rounded-full bg-amber-400"><MessageSquareText className="h-3.5 w-3.5" /></span> AI Ustoz
        </button>
      )}
    </>
  );
}
