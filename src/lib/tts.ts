"use client";
// Brauzer TTS — haqiqiy audio fayllar qo'shilguncha listening va shadowing uchun.
export type Accent = "british" | "american" | "australian";
const LANG: Record<Accent, string> = { british: "en-GB", american: "en-US", australian: "en-AU" };

const FEMALE_HINTS = /female|woman|samantha|victoria|karen|moira|tessa|serena|kate|libby|sonia|jenny|aria|zira|susan|hazel|natasha|fiona|google uk english female|google us english/i;
const MALE_HINTS = /male|daniel|alex|fred|oliver|ryan|guy|george|arthur|david|mark|james|thomas|lee|william|google uk english male/i;

export function loadVoices(): Promise<SpeechSynthesisVoice[]> {
  return new Promise((resolve) => {
    const v = speechSynthesis.getVoices();
    if (v.length) return resolve(v);
    const done = () => resolve(speechSynthesis.getVoices());
    speechSynthesis.addEventListener("voiceschanged", done, { once: true });
    setTimeout(done, 1500);
  });
}

export function pickVoice(voices: SpeechSynthesisVoice[], accent: Accent, gender: "male" | "female", offset = 0) {
  const lang = LANG[accent];
  let pool = voices.filter((v) => v.lang.replace("_", "-").startsWith(lang));
  if (!pool.length) pool = voices.filter((v) => v.lang.startsWith("en"));
  if (!pool.length) return undefined;
  const hint = gender === "female" ? FEMALE_HINTS : MALE_HINTS;
  const matched = pool.filter((v) => hint.test(v.name) && !(gender === "female" ? MALE_HINTS : FEMALE_HINTS).test(v.name.replace(/female/i, "")));
  const list = matched.length ? matched : pool;
  return list[offset % list.length];
}

export function speak(text: string, opts: { voice?: SpeechSynthesisVoice; lang: string; rate?: number; pitch?: number }) {
  return new Promise<void>((resolve) => {
    if (typeof speechSynthesis === "undefined") return resolve();
    const u = new SpeechSynthesisUtterance(text);
    if (opts.voice) u.voice = opts.voice;
    u.lang = opts.lang;
    u.rate = opts.rate ?? 0.95;
    u.pitch = opts.pitch ?? 1;
    // Himoya: ba'zi brauzerlarda "end" hodisasi kelmay qoladi — taxminiy davomiylikdan so'ng davom etamiz.
    const guard = setTimeout(done, 4000 + (text.length * 110) / (u.rate || 1));
    function done() {
      clearTimeout(guard);
      resolve();
    }
    u.onend = done;
    u.onerror = done;
    speechSynthesis.speak(u);
  });
}

export { LANG as ACCENT_LANG };
