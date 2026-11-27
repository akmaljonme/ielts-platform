"use client";
import { Loader2, MessageSquareText } from "lucide-react";
import { Markdown } from "../Markdown";
import { useAIStream } from "../useAIStream";
import type { Question, QuestionGroup, Skill } from "@/content/types";
import { QUESTION_TYPE_LABELS } from "../skills";

/** Savol izohi: oldindan yozilgan qisqa izoh + "AI ustoz batafsil tushuntirsin". */
export function Explain({
  q,
  group,
  given,
  skill,
  context,
}: {
  q: Question;
  group: QuestionGroup;
  given?: string;
  skill: Skill;
  context: string;
}) {
  const ai = useAIStream("/api/ai/explain");
  const opts = q.options ?? group.sharedOptions;
  return (
    <div className="mt-3 space-y-3 rounded-xl border border-ink-200 bg-ink-50/70 p-4 text-sm animate-fade-up">
      <div>
        <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-ink-500">Qisqa izoh</div>
        <p className="text-ink-700">{q.explanation}</p>
      </div>
      {q.evidence && (
        <div>
          <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-ink-500">{skill === "reading" ? "Matndagi dalil" : "Skriptdagi joyi"}</div>
          <blockquote className="border-l-4 border-amber-300 bg-amber-50 py-1.5 pl-3 font-serif italic text-ink-700">“{q.evidence}”</blockquote>
        </div>
      )}
      {!ai.text && !ai.loading && (
        <button
          className="btn-secondary btn-sm border-brand-200 text-brand-700 hover:bg-brand-50"
          onClick={() =>
            ai.run({
              skill,
              questionType: QUESTION_TYPE_LABELS[group.type] ?? group.type,
              instructions: group.instructions,
              question: q.prompt,
              options: opts?.map((o) => `${o.value}. ${o.label}`),
              correct: q.answer,
              given,
              context,
            })
          }
        >
          <MessageSquareText className="h-3.5 w-3.5" /> AI ustoz batafsil tushuntirsin
        </button>
      )}
      {(ai.text || ai.loading) && (
        <div className="rounded-xl border border-brand-100 bg-white p-4">
          <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-brand-600">
            <MessageSquareText className="h-3.5 w-3.5" /> AI ustoz
            {ai.loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          </div>
          {ai.text ? <Markdown>{ai.text}</Markdown> : <div className="text-ink-400">Tahlil qilinmoqda...</div>}
        </div>
      )}
      {ai.error && <div className="rounded-lg bg-red-50 p-2.5 text-red-700">{ai.error}</div>}
    </div>
  );
}
