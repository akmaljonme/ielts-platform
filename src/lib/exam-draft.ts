// Tugallanmagan test: brauzer yopilsa ham javoblar va boshlangan vaqt shu qurilmada saqlanadi.
// "bandup:" prefiksi ishlatilmaydi — qoralama bulutga sinxronlanmaydi.
const PREFIX = "idrok-draft:";
const MAX_AGE = 7 * 86_400_000;

export function saveDraft(ref: string, value: object) {
  try {
    localStorage.setItem(PREFIX + ref, JSON.stringify(value));
  } catch {}
}

export function loadDraft<T extends { startedAt: number }>(ref: string): T | null {
  try {
    const v = JSON.parse(localStorage.getItem(PREFIX + ref) ?? "null") as T | null;
    if (v && Date.now() - v.startedAt < MAX_AGE) return v;
    localStorage.removeItem(PREFIX + ref);
  } catch {}
  return null;
}

export function removeDraft(ref: string) {
  try {
    localStorage.removeItem(PREFIX + ref);
  } catch {}
}

/** Hisobdan chiqilganda: keyingi foydalanuvchi oldingisining javoblarini ko'rmasin. */
export function clearDrafts() {
  try {
    for (const k of Object.keys(localStorage)) if (k.startsWith(PREFIX)) localStorage.removeItem(k);
  } catch {}
}
