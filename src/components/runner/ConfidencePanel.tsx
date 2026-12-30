import { cn } from "@/lib/utils";

export type Confidence = {
  sure: Record<string, boolean>;
  onPick: (id: string, value: boolean) => void;
};

export function ConfidencePanel({ q, confidence, answered }: {
  q: { id: string; number: number };
  confidence?: Confidence;
  answered: boolean;
}) {
  if (!confidence) return null;
  const selected = confidence.sure[q.id];
  return (
    <span role="group" aria-label={q.number + "-savolga ishonch"}
      className="my-2 flex flex-wrap items-center gap-1.5 text-sm leading-normal">
      {([[true, "Ishonchim komil"], [false, "Aniq emas"]] as const).map(([value, label]) => (
        <button type="button" key={label} disabled={!answered} aria-pressed={selected === value}
          onClick={() => confidence.onPick(q.id, value)}
          className={cn("btn-sm min-h-9 disabled:opacity-45", selected === value ? "btn-primary" : "btn-secondary")}>
          {label}
        </button>
      ))}
    </span>
  );
}
