export function cn(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

export function fmtTime(sec: number) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  return `${String(m).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

export function wordCount(t: string) {
  return t.trim() ? t.trim().split(/\s+/).length : 0;
}

/** YouTube havolasini embed URL'ga aylantirish. */
export function toEmbed(url: string) {
  const m = url.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);
  return m ? `https://www.youtube.com/embed/${m[1]}` : url;
}

export const isVideoFile = (url: string) => /\.(mp4|webm|ogg)(\?|$)/i.test(url);

const MONTHS = ["yan", "fev", "mar", "apr", "may", "iyn", "iyl", "avg", "sen", "okt", "noy", "dek"];
/** Sana: "27-noy" yoki "27-noy 2026". (Brauzerlarda uz-UZ oy nomlari ishonchsiz.) */
export function fmtDate(ts: number | string, withYear = false) {
  const d = new Date(ts);
  return `${d.getDate()}-${MONTHS[d.getMonth()]}${withYear ? ` ${d.getFullYear()}` : ""}`;
}
