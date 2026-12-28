// "Start" tugmasi ochadigan aniq mashqni tanlaydi (shartnoma 3-band).
export interface ExerciseRef {
  id: string;
  href: string;
  title: string;
  type?: string;
}

/** Tartib: zaif turdagi ishlanmagan mashq -> ishlanmagan mashq -> eng avval ishlangani. */
export function nextExercise(list: ExerciseRef[], attempts: { refId: string; at: number }[], weakType?: string): ExerciseRef | null {
  const last = new Map<string, number>();
  for (const a of attempts) last.set(a.refId, Math.max(a.at, last.get(a.refId) ?? 0));
  const weak = weakType ? list.filter((x) => x.type === weakType) : [];
  const oldest = (xs: ExerciseRef[]) => [...xs].sort((a, b) => (last.get(a.id) ?? 0) - (last.get(b.id) ?? 0))[0];
  return weak.find((x) => !last.has(x.id)) ?? (weak.length ? oldest(weak) : undefined) ?? list.find((x) => !last.has(x.id)) ?? oldest(list) ?? null;
}
