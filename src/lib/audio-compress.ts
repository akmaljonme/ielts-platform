"use client";
// Katta audioni brauzerning o'zida siqish: mono, 22.05 kHz, 56 kbps MP3.
// Nutq uchun yetarli sifat; 30 daqiqalik Listening ≈ 12–13 MB bo'ladi.

const RATE = 22050;
const KBPS = 56;

/**
 * `onProgress(pct)` — 0..100; -1 fayl o'qilayotgan (dekodlash) bosqichini bildiradi.
 * Kodlash asosiy oqimda bo'laklab bajariladi va sahifa qotib qolmasligi uchun oraliqda nafas beradi.
 */
export async function compressAudio(file: File, onProgress?: (pct: number) => void): Promise<File> {
  onProgress?.(-1);
  const Ctx = window.OfflineAudioContext ?? (window as unknown as { webkitOfflineAudioContext: typeof OfflineAudioContext }).webkitOfflineAudioContext;
  const ctx = new Ctx(1, 1, RATE);
  // Brauzer faylni ochib, kerakli chastotaga (22.05 kHz) o'zi keltiradi
  const audio = await ctx.decodeAudioData(await file.arrayBuffer());
  const { Mp3Encoder } = await import("@breezystack/lamejs");
  const enc = new Mp3Encoder(1, audio.sampleRate, KBPS);

  const chans = Array.from({ length: audio.numberOfChannels }, (_, c) => audio.getChannelData(c));
  const n = audio.length;
  const BLOCK = 1152 * 40;
  const pcm = new Int16Array(BLOCK);
  const out: Uint8Array[] = [];
  let lastYield = performance.now();
  for (let i = 0; i < n; i += BLOCK) {
    const len = Math.min(BLOCK, n - i);
    for (let k = 0; k < len; k++) {
      let v = 0;
      for (let c = 0; c < chans.length; c++) v += chans[c][i + k];
      v /= chans.length;
      pcm[k] = v < -1 ? -32768 : v > 1 ? 32767 : (v * 32767) | 0;
    }
    const buf = enc.encodeBuffer(len === BLOCK ? pcm : pcm.subarray(0, len));
    if (buf.length) out.push(new Uint8Array(buf));
    if (performance.now() - lastYield > 40) {
      onProgress?.(Math.floor((i / n) * 100));
      await new Promise((r) => setTimeout(r, 0));
      lastYield = performance.now();
    }
  }
  const tail = enc.flush();
  if (tail.length) out.push(new Uint8Array(tail));
  onProgress?.(100);
  const name = file.name.replace(/\.[^.]+$/, "") + ".mp3";
  return new File(out as BlobPart[], name, { type: "audio/mpeg" });
}
