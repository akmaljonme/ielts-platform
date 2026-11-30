"use client";
import Link from "next/link";
import { Loader2, Sparkles } from "lucide-react";
import { useUser } from "@/lib/account";
import { Markdown } from "./Markdown";
import { useAIStream } from "./useAIStream";

export interface ReviewInput {
  exam: "ielts" | "sat";
  title: string;
  score: string;
  byType: { type: string; correct: number; total: number }[];
  wrong: { n: number; type: string; prompt: string; yours: string; correct: string }[];
}

/** Test tugagach: natija va xatolar asosida AI ustozning shaxsiy darsi. */
export function AiReview({ input }: { input: ReviewInput }) {
  const user = useUser();
  const ai = useAIStream("/api/ai/review");
  const body = { ...input, title: input.title.slice(0, 200), wrong: input.wrong.slice(0, 15).map((w) => ({ ...w, prompt: w.prompt.slice(0, 600), yours: w.yours.slice(0, 200), correct: w.correct.slice(0, 200) })) };

  return (
    <div className="mt-4 rounded-2xl border-2 border-ink-200 p-4 text-left">
      <div className="flex items-center gap-2 text-sm font-extrabold">
        <Sparkles className="h-4 w-4 text-amber-500" /> AI ustoz tahlili
      </div>
      {ai.text ? (
        <div className="mt-3"><Markdown>{ai.text}</Markdown></div>
      ) : (
        <>
          <p className="mt-1 text-sm text-ink-600">Ustoz xatolaringizni ko&apos;rib chiqadi: asosiy muammo nimada va uni qanday tuzatish kerakligini tushuntiradi.</p>
          {user === null ? (
            <Link href="/login" className="btn-secondary btn-sm mt-3">Tahlil uchun hisobga kiring</Link>
          ) : (
            <button onClick={() => void ai.run(body)} disabled={ai.loading} className="btn-primary btn-sm mt-3">
              {ai.loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />} Xatolarimni tushuntirib ber
            </button>
          )}
        </>
      )}
      {ai.error && <p className="mt-2 text-sm font-medium text-red-700">{ai.error}</p>}
    </div>
  );
}
