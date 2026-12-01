"use client";
// Listening audiosini "media" omboriga yuklash. Uch joyda ishlatiladi (qism audiosi, umumiy audio,
// AI import), shuning uchun tekshiruvlar va tushunarli xato matnlari bitta joyda.
import { supabase } from "./account";

export const AUDIO_MAX_MB = 50;
/** Kengaytma -> ombor qabul qiladigan MIME turi (brauzerlar ba'zan boshqacha yoki bo'sh tur beradi) */
const MIME: Record<string, string> = {
  mp3: "audio/mpeg", m4a: "audio/mp4", mp4: "audio/mp4", aac: "audio/aac", wav: "audio/wav",
  ogg: "audio/ogg", oga: "audio/ogg", opus: "audio/ogg", webm: "audio/webm",
};
const ALLOWED = new Set(["audio/mpeg", "audio/mp3", "audio/mp4", "audio/x-m4a", "audio/aac", "audio/wav", "audio/x-wav", "audio/ogg", "audio/webm"]);

const mb = (n: number) => (n / 1024 / 1024).toFixed(1);

export async function uploadAudio(exam: string, file: File): Promise<{ url: string } | { error: string }> {
  const ext = (file.name.split(".").pop() || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  if (!MIME[ext] && !ALLOWED.has(file.type))
    return { error: `Bu fayl turi (.${ext || "?"}) qabul qilinmaydi. MP3, M4A, WAV, OGG yoki AAC yuklang.` };
  if (file.size > AUDIO_MAX_MB * 1024 * 1024)
    return {
      error: `Fayl juda katta: ${mb(file.size)} MB. Eng ko'pi ${AUDIO_MAX_MB} MB. MP3 qilib (96–128 kbps) siqing yoki har bir qism audiosini alohida yuklang.`,
    };
  if (file.size === 0) return { error: "Fayl bo'sh. Boshqa faylni tanlang." };

  const contentType = ALLOWED.has(file.type) ? file.type : MIME[ext];
  const path = `${exam}/${crypto.randomUUID()}.${MIME[ext] ? ext : "mp3"}`;
  const bucket = supabase().storage.from("media");
  // Sekin internetda uzilib qolsa, bir marta qayta urinamiz
  let res = await bucket.upload(path, file, { contentType });
  if (res.error && /fetch|network|timeout/i.test(res.error.message)) res = await bucket.upload(path, file, { contentType, upsert: true });
  const e = res.error;
  if (!e) return { url: bucket.getPublicUrl(path).data.publicUrl };

  const msg = e.message || "";
  if (/exceeded the maximum allowed size|too large|413/i.test(msg)) return { error: `Fayl juda katta (${mb(file.size)} MB). Eng ko'pi ${AUDIO_MAX_MB} MB.` };
  if (/mime type|not supported/i.test(msg)) return { error: "Bu audio turi qabul qilinmadi. MP3 qilib saqlab, qayta yuklang." };
  if (/row-level security|unauthorized|403|not allowed/i.test(msg)) return { error: "Audio yuklashga ruxsatingiz yo'q. Bu ishni shu imtihon admini qila oladi." };
  if (/jwt|401|expired/i.test(msg)) return { error: "Sessiya muddati tugagan. Sahifani yangilab, qayta kiring." };
  if (/fetch|network|timeout/i.test(msg))
    return { error: `Internet uzilib qoldi — fayl (${mb(file.size)} MB) yuklanib ulgurmadi. Internetni tekshirib qayta urining yoki faylni kichikroq qiling.` };
  return { error: `Audio yuklanmadi: ${msg.slice(0, 120)}` };
}

/** Qo'lda kiritilgan havola audio manzilimi (https://...) */
export const isAudioUrl = (s: string) => /^https:\/\/\S+$/i.test(s.trim());
