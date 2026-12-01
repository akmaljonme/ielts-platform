"use client";
import { useEffect, useRef, useState } from "react";
import { Send, Square, Trash2 } from "lucide-react";
import { Markdown } from "./Markdown";
import { useAIStream } from "./useAIStream";
import { useStore } from "@/lib/storage";

type Msg = { role: "user" | "assistant"; content: string };

const STARTERS = [
  "Menga 6.5 band uchun 2 oylik reja tuzib ber",
  "True/False/Not Given'ni qanday yechish kerak?",
  "Task 2 opinion essay strukturasini tushuntir",
  "'Describe a place you visited' uchun band 8 javob namunasi",
];

export function TutorChat({ compact = false }: { compact?: boolean }) {
  const [messages, setMessages] = useStore<Msg[]>("tutor-chat", []);
  const [input, setInput] = useState("");
  const ai = useAIStream("/api/ai/tutor");
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length, ai.text]);

  async function send(text: string) {
    const t = text.trim();
    if (!t || ai.loading) return;
    const next: Msg[] = [...messages, { role: "user", content: t }];
    setMessages(next);
    setInput("");
    const reply = await ai.run({ messages: next.slice(-30) });
    if (reply) setMessages([...next, { role: "assistant", content: reply }]);
    ai.setText("");
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex-1 space-y-4 overflow-y-auto p-4">
        {messages.length === 0 && !ai.loading && (
          <div className="py-6 text-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/icons/ai-tutor.webp" alt="" className="page-art mx-auto mb-3 h-24 w-24 object-contain" />
            <div className="font-semibold">Salom! Men sizning AI ustozingizman.</div>
            <p className="mx-auto mt-1 max-w-sm text-sm text-ink-500">IELTS bo&apos;yicha istalgan savolni bering: grammatika, strategiya, esse, speaking...</p>
            <div className={compact ? "mt-4 grid gap-2" : "mt-5 grid gap-2 sm:grid-cols-2"}>
              {STARTERS.map((s) => (
                <button key={s} onClick={() => send(s)} className="rounded-2xl border border-white/70 bg-white/60 px-3.5 py-2.5 text-left text-sm text-ink-800 transition hover:bg-white">
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}
        {messages.map((m, i) => (
          <Bubble key={i} m={m} />
        ))}
        {ai.loading && <Bubble m={{ role: "assistant", content: ai.text || "…" }} />}
        {ai.error && <div className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{ai.error}</div>}
        <div ref={endRef} />
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
        className="flex items-end gap-2 border-t border-ink-900/10 bg-white/50 p-3"
      >
        {messages.length > 0 && (
          <button type="button" title="Suhbatni tozalash" onClick={() => setMessages([])} className="btn-ghost px-2.5">
            <Trash2 className="h-4 w-4" />
          </button>
        )}
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              send(input);
            }
          }}
          rows={1}
          placeholder="Savolingizni yozing..."
          className="input max-h-40 min-h-[44px] resize-none"
        />
        {ai.loading ? (
          <button type="button" onClick={ai.stop} className="btn-secondary px-3" title="To'xtatish">
            <Square className="h-4 w-4" />
          </button>
        ) : (
          <button className="btn-primary px-3" disabled={!input.trim()} title="Yuborish">
            <Send className="h-4 w-4" />
          </button>
        )}
      </form>
    </div>
  );
}

function Bubble({ m }: { m: Msg }) {
  if (m.role === "user")
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-sm bg-ink-900 px-4 py-2.5 text-sm text-white">{m.content}</div>
      </div>
    );
  return (
    <div className="flex gap-2.5">
      <div className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center overflow-hidden rounded-full bg-white shadow-sm">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/icons/ai-tutor.webp" alt="" className="h-7 w-7 object-contain" />
      </div>
      <div className="max-w-[90%] rounded-2xl rounded-tl-sm border border-white/70 bg-white px-4 py-3">
        <Markdown>{m.content}</Markdown>
      </div>
    </div>
  );
}
