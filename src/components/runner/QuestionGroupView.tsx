"use client";
import { Check, ChevronDown, Flag, X } from "lucide-react";
import type { Question, QuestionGroup, Skill } from "@/content/types";
import { isCorrect } from "@/lib/scoring";
import { cn } from "@/lib/utils";
import type { Answers } from "./types";
import { Explain } from "./Explain";
import { SaveButton } from "../SaveButton";
import { QUESTION_TYPE_LABELS } from "../skills";

import { ConfidencePanel, type Confidence } from "./ConfidencePanel";

export interface GroupViewProps {
  confidence?: Confidence;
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

/**
 * Savollar haqiqiy imtihon varag'idagidek ko'rinadi: ko'rsatma oddiy matn, to'ldirish savollari
 * bitta ramkali blok ichida (matn bilan birga oqadigan bo'sh joylar), variantlar oddiy radio ro'yxat,
 * moslashtirish — savol yonidagi ochiladigan ro'yxat.
 */
export function QuestionGroupView(p: GroupViewProps) {
  const { group } = p;
  const first = group.questions[0]?.number;
  const last = group.questions[group.questions.length - 1]?.number;
  const isHeadings = group.type === "matching-headings";
  const isMatching = group.type.startsWith("matching") && !!group.sharedOptions;
  const allText = group.questions.length > 0 && group.questions.every((q) => q.kind === "text");
  const instructions = group.instructions.replace(/^Questions?\s+[\d–-]+\s*\.?\s*\n?/i, "");
  return (
    <section className="q-paper mb-10 text-ink-900">
      <div className="text-[15px] font-bold">
        Questions {first}
        {last !== first ? `–${last}` : ""}
      </div>
      <div className="mt-2 space-y-2 text-[15px] leading-relaxed">
        {instructions.split(/\n+/).filter(Boolean).map((line, i) => (
          <p key={i}>
            <Emph text={line} />
          </p>
        ))}
      </div>

      {group.sharedOptions && isMatching && (
        <div className="mx-auto my-5 w-fit max-w-full border border-current px-4 py-3">
          <div className="mb-1.5 text-center text-[15px] font-bold">{isHeadings ? "List of Headings" : "Options"}</div>
          <ul className="space-y-0.5 text-[15px]">
            {group.sharedOptions.map((o) => (
              <li key={o.value} className="flex gap-2">
                {/* Yorliq o'zi "i. ..." deb boshlansa, raqam ikki marta yozilmaydi */}
                {!o.label.toLowerCase().startsWith(`${o.value.toLowerCase()}.`) && o.label !== o.value && <span className="w-7 shrink-0 text-right">{o.value}.</span>}
                <span>{o.label}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {group.table && allText ? (
        <>
          {group.title && <div className="mt-4 text-center text-lg font-bold">{group.title}</div>}
          <TableView {...p} />
          {/* Tekshirilgandan keyin: har bir savolning natijasi va izohi jadval ostida */}
          {p.revealed && (
            <ul className="mt-4 space-y-1">
              {group.questions.map((q) => (
                <QuestionItem key={q.id} q={q} {...p} variant="gap" />
              ))}
            </ul>
          )}
        </>
      ) : allText ? (
        // To'ldirish: bitta ramkali "varaq" — sarlavha va ro'yxat
        <div className="mt-4 border border-current px-4 py-4 sm:px-5">
          {group.title && <div className="mb-3 text-center text-lg font-bold">{group.title}</div>}
          <ul className="space-y-1">
            {group.questions.map((q) => (
              <QuestionItem key={q.id} q={q} {...p} variant="gap" />
            ))}
          </ul>
        </div>
      ) : (
        <>
          {group.title && <div className="mt-4 text-center text-lg font-bold">{group.title}</div>}
          <div className={cn("mt-4", isMatching ? "space-y-2.5" : "space-y-5")}>
            {group.questions.map((q) => (
              <QuestionItem key={q.id} q={q} {...p} variant={q.kind === "text" ? "gap" : isMatching ? "match" : "choice"} />
            ))}
          </div>
        </>
      )}
    </section>
  );
}

/** Jadvalli to'ldirish: kataklardagi har bir "____" navbatdagi savolning bo'sh joyiga aylanadi. */
function TableView(p: GroupViewProps) {
  const t = p.group.table!;
  let k = 0;
  /** Matn bo'lagi: "____" lar o'rniga kiritish maydonlari */
  const fill = (text: string) => {
    const parts = text.split(/_{3,}/);
    return parts.flatMap((part, i) => {
      if (i === parts.length - 1) return [<span key={`t${i}`}>{part}</span>];
      const q = p.group.questions[k++];
      if (!q) return [<span key={`t${i}`}>{part}____</span>];
      const given = p.answers[q.id];
      return [
        <span key={`t${i}`}>{part}</span>,
        <span key={`g${i}`} id={p.revealed ? undefined : `q-${q.number}`} onFocus={() => p.onFocusQuestion?.(q.number)} className="scroll-mt-24">
          <GapInput q={q} value={given ?? ""} onChange={(v) => p.setAnswer(q.id, v)} disabled={p.locked} state={p.revealed ? (isCorrect(q, given) ? "ok" : "bad") : null} />
          <ConfidencePanel q={q} confidence={p.confidence} answered={!!given?.trim()} />
        </span>,
      ];
    });
  };
  const cell = (text: string) => {
    if (!text.includes("•")) return <div className="leading-[2.2]">{fill(text)}</div>;
    const [lead, ...items] = text.split("•").map((x) => x.trim());
    return (
      <>
        {lead && <div className="leading-[2.2]">{fill(lead)}</div>}
        <ul className="list-disc space-y-0.5 pl-5 leading-[2.2]">
          {items.filter(Boolean).map((it, i) => (
            <li key={i}>{fill(it)}</li>
          ))}
        </ul>
      </>
    );
  };
  return (
    <div className="mt-4 overflow-x-auto">
      <table className="q-table w-full border-collapse text-[15px]">
        <thead>
          <tr>
            {t.head.map((h, i) => (
              <th key={i} className="border border-current px-2.5 py-2 text-center align-middle font-bold">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {t.rows.map((row, ri) => (
            <tr key={ri}>
              {row.map((c, ci) => (
                <td key={ci} className="border border-current px-2.5 py-1.5 align-top">
                  {cell(c)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Ko'rsatmadagi BOSH HARFLI cheklovlar (ONE WORD ONLY, NO MORE THAN TWO WORDS, A–E) qalin chiqadi */
function Emph({ text }: { text: string }) {
  const parts = text.split(/((?:\b(?:[A-Z]{2,}(?:\/[A-Z]+)?|A(?= [A-Z]{2}))\b ?)+|\b[A-Z](?:[–-][A-Z]| or [A-Z]|, [A-Z])+\b)/g);
  return (
    <>
      {parts.map((x, i) => (i % 2 ? <b key={i}>{x}</b> : <span key={i}>{x}</span>))}
    </>
  );
}

function QuestionItem({ q, variant, ...p }: GroupViewProps & { q: Question; variant: "gap" | "match" | "choice" }) {
  const given = p.answers[q.id];
  const correct = isCorrect(q, given);
  const opts = q.options ?? p.group.sharedOptions ?? [];
  const flagged = p.flagged.has(q.number);
  const state = p.revealed ? (correct ? "ok" : "bad") : null;

  const flag = !p.revealed && (
    <button
      type="button"
      onClick={() => p.toggleFlag(q.number)}
      aria-pressed={flagged}
      aria-label={`${q.number}-savolni keyinroq qaytish uchun belgilash`}
      title="Keyinroq qaytish uchun belgilash"
      className={cn("q-flag grid h-8 w-8 shrink-0 place-items-center transition", flagged ? "text-yellow-500 opacity-100" : "text-ink-500")}
    >
      <Flag className="h-4 w-4" fill={flagged ? "currentColor" : "none"} />
    </button>
  );

  const result = p.revealed && (
    <div className="mt-1.5 flex flex-wrap items-center gap-2 text-sm">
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
      <SaveButton
        className="!px-2 !py-1 text-xs"
        item={{ key: `ielts:${q.id}`, exam: "ielts", type: QUESTION_TYPE_LABELS[p.group.type] ?? p.group.type, prompt: q.prompt, yours: correct ? undefined : given, correct: q.answer.join(" / "), title: `${p.skill === "reading" ? "Reading" : "Listening"} · ${q.number}-savol` }}
      />
      {p.showExplain && (
        <button onClick={() => p.setOpenExplain(p.openExplain === q.number ? null : q.number)} className="ml-auto flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-800">
          {p.openExplain === q.number ? "Yopish" : "Izohni ko'rish"}
          <ChevronDown className={cn("h-3.5 w-3.5 transition", p.openExplain === q.number && "rotate-180")} />
        </button>
      )}
    </div>
  );
  const explain = p.revealed && p.showExplain && p.openExplain === q.number && <Explain q={q} group={p.group} given={given} skill={p.skill} context={p.context} />;
  const focus = () => p.onFocusQuestion?.(q.number);

  if (variant === "gap")
    return (
      <li id={`q-${q.number}`} onFocus={focus} className="q-row group/q list-none scroll-mt-24">
        <div className="flex items-start gap-2">
          <span className="mt-[0.85em] h-1 w-1 shrink-0 rounded-full bg-current" aria-hidden />
          <div className="min-w-0 flex-1">
            <GapPrompt q={q} value={given ?? ""} onChange={(v) => p.setAnswer(q.id, v)} disabled={p.locked} state={state} />
          </div>
          {flag}
        </div>
        <ConfidencePanel q={q} confidence={p.confidence} answered={!!given?.trim()} />
        {result}
        {explain}
      </li>
    );

  if (variant === "match")
    return (
      <div id={`q-${q.number}`} onFocus={focus} className="q-row group/q scroll-mt-24">
        <div className="flex items-start gap-2">
          <div className="min-w-0 flex-1 text-[15px] leading-relaxed">
            <b className="mr-2">{q.number}</b>
            {q.prompt}
            <select
              disabled={p.locked}
              value={given ?? ""}
              onChange={(e) => p.setAnswer(q.id, e.target.value)}
              aria-label={`Question ${q.number}`}
              className={cn("q-select ml-2 inline-block h-8 min-w-[4.25rem] align-middle text-sm", state === "ok" && "is-ok", state === "bad" && "is-bad")}
            >
              <option value="">{q.number}</option>
              {opts.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.value}
                </option>
              ))}
            </select>
          </div>
          {flag}
        </div>
        <ConfidencePanel q={q} confidence={p.confidence} answered={!!given?.trim()} />
        {result}
        {explain}
      </div>
    );

  return (
    <div id={`q-${q.number}`} onFocus={focus} className="q-row group/q scroll-mt-24">
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1 text-[15px] leading-relaxed">
          <b className="mr-2">{q.number}</b>
          {q.prompt}
        </div>
        {flag}
      </div>
      <div className="mt-1.5 space-y-0.5 pl-1" role="radiogroup" aria-label={`Question ${q.number}`}>
        {opts.map((o) => {
          const chosen = given === o.value;
          const isAns = q.answer.includes(o.value);
          return (
            <label
              key={o.value}
              className={cn(
                "q-opt flex cursor-pointer items-start gap-2.5 px-2 py-1.5 text-[15px] leading-snug",
                p.locked && "cursor-default",
                !p.revealed && chosen && "is-on",
                p.revealed && isAns && "is-ok",
                p.revealed && chosen && !isAns && "is-bad",
              )}
            >
              <input type="radio" name={q.id} className="mt-[3px] h-4 w-4 shrink-0 accent-[var(--accent)]" checked={chosen} disabled={p.locked} onChange={() => p.setAnswer(q.id, o.value)} />
              <span>
                {o.value !== o.label && <span className="mr-1.5 font-semibold">{o.value}.</span>}
                {o.label}
              </span>
            </label>
          );
        })}
      </div>
      <ConfidencePanel q={q} confidence={p.confidence} answered={!!given?.trim()} />
      {result}
      {explain}
    </div>
  );
}

/** Bo'sh joy: doira ichida savol raqami + kiritish maydoni */
function GapInput({ q, value, onChange, disabled, state }: { q: Question; value: string; onChange: (v: string) => void; disabled: boolean; state: "ok" | "bad" | null }) {
  return (
    <span className="mx-1 inline-flex items-center gap-1 whitespace-nowrap align-middle">
      <span className="q-badge grid h-5 min-w-5 place-items-center border border-ink-400 px-1 text-[11px] font-semibold leading-none text-ink-600">{q.number}</span>
      <input
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        spellCheck={false}
        autoComplete="off"
        autoCapitalize="off"
        aria-label={`Question ${q.number}`}
        className={cn("q-gap h-8 w-36 max-w-[42vw] px-2 text-[15px] outline-none", state === "ok" && "is-ok", state === "bad" && "is-bad")}
      />
    </span>
  );
}

function GapPrompt(props: { q: Question; value: string; onChange: (v: string) => void; disabled: boolean; state: "ok" | "bad" | null }) {
  const { q } = props;
  const parts = q.prompt.split(/_{3,}/);
  const input = <GapInput key="gap" {...props} />;
  if (parts.length < 2)
    return (
      <div className="text-[15px] leading-[2.3]">
        {q.prompt} {input}
      </div>
    );
  return (
    <div className="text-[15px] leading-[2.3]">
      <span className="whitespace-pre-line">{parts[0]}</span>
      {input}
      {parts.slice(1).join("____")}
    </div>
  );
}
