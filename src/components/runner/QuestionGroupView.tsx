"use client";
import { Check, ChevronDown, Flag, X } from "lucide-react";
import type { Question, QuestionGroup, Skill } from "@/content/types";
import { isCorrect } from "@/lib/scoring";
import { cn } from "@/lib/utils";
import type { Answers } from "./types";
import { Explain } from "./Explain";

export interface GroupViewProps {
  group: QuestionGroup;
  answers: Answers;
  setAnswer: (qid: string, v: string) => void;
  revealed: boolean;
  locked: boolean;
  flagged: Set<number>;
  toggleFlag: (n: number) => void;
  openExplain: number | null;
  setOpenExplain: (n: number | null) => void;
  skill: Skill;
  context: string;
  showExplain: boolean;
  onFocusQuestion?: (n: number) => void;
}

export function QuestionGroupView(p: GroupViewProps) {
  const { group } = p;
  const first = group.questions[0]?.number;
  const last = group.questions[group.questions.length - 1]?.number;
  const isHeadings = group.type === "matching-headings";
  return (
    <section className="mb-8">
      <div className="mb-3 rounded-2xl bg-ink-900/[0.06] px-4 py-3">
        <div className="text-sm font-bold text-ink-900">
          Questions {first}
          {last !== first ? `–${last}` : ""}
        </div>
        <div className="mt-1 whitespace-pre-line text-sm text-ink-700">{group.instructions.replace(/^Questions?\s+[\d–-]+\s*\n?/i, "")}</div>
      </div>
      {group.sharedOptions && (isHeadings || group.type.startsWith("matching")) && (
        <div className="mb-4 rounded-xl border border-ink-200 bg-white p-4">
          <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-500">{isHeadings ? "List of Headings" : "Options"}</div>
          <ul className="space-y-1 text-sm">
            {group.sharedOptions.map((o) => (
              <li key={o.value} className="flex gap-2">
                <span className="w-8 shrink-0 font-semibold text-ink-900">{o.value}</span>
                <span className="text-ink-700">{o.label}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      {group.title && <div className="mb-3 text-center font-semibold text-ink-900">{group.title}</div>}
      <div className="space-y-3">
        {group.questions.map((q) => (
          <QuestionItem key={q.id} q={q} {...p} />
        ))}
      </div>
    </section>
  );
}

function QuestionItem({ q, ...p }: GroupViewProps & { q: Question }) {
  const given = p.answers[q.id];
  const correct = isCorrect(q, given);
  const opts = q.options ?? p.group.sharedOptions ?? [];
  const compactSelect = p.group.type.startsWith("matching") && !!p.group.sharedOptions;
  const flagged = p.flagged.has(q.number);

  return (
    <div
      id={`q-${q.number}`}
      onFocus={() => p.onFocusQuestion?.(q.number)}
      className={cn(
        "scroll-mt-24 rounded-xl border bg-white p-4 transition",
        p.revealed ? (correct ? "border-emerald-200" : "border-red-200") : "border-ink-200/70",
      )}
    >
      <div className="flex gap-3">
        <div
          className={cn(
            "grid h-7 min-w-7 shrink-0 place-items-center rounded-lg px-1.5 text-sm font-bold",
            p.revealed ? (correct ? "bg-emerald-500 text-white" : "bg-red-500 text-white") : "bg-ink-900 text-white",
          )}
        >
          {q.number}
        </div>
        <div className="min-w-0 flex-1">
          {q.kind === "text" ? (
            <GapPrompt q={q} value={given ?? ""} onChange={(v) => p.setAnswer(q.id, v)} disabled={p.locked} revealed={p.revealed} correct={correct} />
          ) : (
            <>
              <div className="text-[15px] leading-relaxed text-ink-900">{q.prompt}</div>
              {compactSelect ? (
                <select
                  disabled={p.locked}
                  value={given ?? ""}
                  onChange={(e) => p.setAnswer(q.id, e.target.value)}
                  className={cn("input mt-2 max-w-xs", p.revealed && (correct ? "border-emerald-400" : "border-red-400"))}
                >
                  <option value="">— tanlang —</option>
                  {opts.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.value}
                    </option>
                  ))}
                </select>
              ) : (
                <div className="mt-2 grid gap-1.5">
                  {opts.map((o) => {
                    const chosen = given === o.value;
                    const isAns = q.answer.includes(o.value);
                    return (
                      <label
                        key={o.value}
                        className={cn(
                          "flex cursor-pointer items-start gap-3 rounded-lg border px-3 py-2 text-sm transition",
                          p.locked && "cursor-default",
                          !p.revealed && chosen && "border-brand-400 bg-brand-50",
                          !p.revealed && !chosen && "border-ink-200 hover:border-ink-300 hover:bg-ink-50",
                          p.revealed && isAns && "border-emerald-400 bg-emerald-50",
                          p.revealed && chosen && !isAns && "border-red-300 bg-red-50",
                          p.revealed && !chosen && !isAns && "border-ink-200 opacity-70",
                        )}
                      >
                        <input
                          type="radio"
                          name={q.id}
                          className="mt-0.5 accent-brand-600"
                          checked={chosen}
                          disabled={p.locked}
                          onChange={() => p.setAnswer(q.id, o.value)}
                        />
                        <span>
                          {o.value !== o.label && <span className="mr-1.5 font-semibold">{o.value}</span>}
                          {o.label}
                        </span>
                      </label>
                    );
                  })}
                </div>
              )}
            </>
          )}
          {p.revealed && (
            <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
              {correct ? (
                <span className="chip bg-emerald-50 text-emerald-700">
                  <Check className="h-3.5 w-3.5" /> To&apos;g&apos;ri
                </span>
              ) : (
                <>
                  <span className="chip bg-red-50 text-red-700">
                    <X className="h-3.5 w-3.5" /> {given ? `Sizning javob: ${given}` : "Javob berilmagan"}
                  </span>
                  <span className="chip bg-emerald-50 text-emerald-700">To&apos;g&apos;ri javob: {q.answer[0]}</span>
                </>
              )}
              {p.showExplain && (
                <button
                  onClick={() => p.setOpenExplain(p.openExplain === q.number ? null : q.number)}
                  className="ml-auto flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-800"
                >
                  {p.openExplain === q.number ? "Yopish" : "Izohni ko'rish"}
                  <ChevronDown className={cn("h-3.5 w-3.5 transition", p.openExplain === q.number && "rotate-180")} />
                </button>
              )}
            </div>
          )}
          {p.revealed && p.showExplain && p.openExplain === q.number && (
            <Explain q={q} group={p.group} given={given} skill={p.skill} context={p.context} />
          )}
        </div>
        {!p.revealed && (
          <button
            onClick={() => p.toggleFlag(q.number)}
            title="Keyinroq qaytish uchun belgilash"
            className={cn("h-7 shrink-0 rounded-lg px-1.5 transition", flagged ? "text-amber-500" : "text-ink-300 hover:text-ink-500")}
          >
            <Flag className="h-4 w-4" fill={flagged ? "currentColor" : "none"} />
          </button>
        )}
      </div>
    </div>
  );
}

function GapPrompt({
  q,
  value,
  onChange,
  disabled,
  revealed,
  correct,
}: {
  q: Question;
  value: string;
  onChange: (v: string) => void;
  disabled: boolean;
  revealed: boolean;
  correct: boolean;
}) {
  const parts = q.prompt.split(/_{3,}/);
  const input = (
    <input
      key="gap"
      value={value}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value)}
      spellCheck={false}
      autoComplete="off"
      aria-label={`Question ${q.number}`}
      placeholder={String(q.number)}
      className={cn(
        "mx-1 inline-block w-40 rounded-md border-b-2 bg-ink-50 px-2 py-0.5 text-center text-[15px] font-medium outline-none transition placeholder:text-ink-300 focus:border-brand-500 focus:bg-brand-50",
        revealed ? (correct ? "border-emerald-500 bg-emerald-50" : "border-red-400 bg-red-50") : "border-ink-300",
      )}
    />
  );
  if (parts.length < 2)
    return (
      <div className="text-[15px] leading-relaxed text-ink-900">
        {q.prompt}
        <div className="mt-2">{input}</div>
      </div>
    );
  return (
    <div className="text-[15px] leading-loose text-ink-900">
      {parts[0]}
      {input}
      {parts.slice(1).join("____")}
    </div>
  );
}
