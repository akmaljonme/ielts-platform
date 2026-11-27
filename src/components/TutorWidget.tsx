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
        <div className="fixed bottom-20 right-4 z-40 flex h-[min(600px,75vh)] w-[min(420px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border-[1.5px] border-ink-900 bg-ink-50 shadow-xl animate-fade-up lg:bottom-6">
          <div className="flex items-center gap-2 border-b-[1.5px] border-ink-900 bg-amber-300 px-4 py-3">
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
          className="fixed bottom-20 right-4 z-40 flex items-center gap-2 rounded-xl border-[1.5px] border-ink-900 bg-amber-300 px-4 py-3 text-sm font-bold text-ink-900 shadow-md transition hover:-translate-y-0.5 lg:bottom-6"
        >
          <MessageSquareText className="h-4 w-4" /> AI Ustoz
        </button>
      )}
    </>
  );
}
