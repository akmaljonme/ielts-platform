"use client";
// Listening audiosini "media" omboriga yuklash. Uch joyda ishlatiladi (qism audiosi, umumiy audio,
// AI import), shuning uchun tekshiruvlar va tushunarli xato matnlari bitta joyda.
import { supabase } from "./account";
import { SUPABASE_KEY, SUPABASE_URL } from "./supabase-config";

export const AUDIO_MAX_MB = 50;
/** Kengaytma -> ombor qabul qiladigan MIME turi (brauzerlar ba'zan boshqacha yoki bo'sh tur beradi) */
const MIME: Record<string, string> = {
  mp3: "audio/mpeg", m4a: "audio/mp4", mp4: "audio/mp4", aac: "audio/aac", wav: "audio/wav",
  ogg: "audio/ogg", oga: "audio/ogg", opus: "audio/ogg", webm: "audio/webm",
};
const ALLOWED = new Set(["audio/mpeg", "audio/mp3", "audio/mp4", "audio/x-m4a", "audio/aac", "audio/wav", "audio/x-wav", "audio/ogg", "audio/webm"]);

const mb = (n: number) => (n / 1024 / 1024).toFixed(1);

const CHUNK = 6 * 1024 * 1024; // Supabase resumable yuklashda bo'lak hajmi aynan 6 MB bo'lishi shart
const b64 = (v: string) => btoa(unescape(encodeURIComponent(v)));

async function withTimeout(url: string, init: RequestInit, ms: number) {
  const ac = new AbortController();
  const t = setTimeout(() => ac.abort(), ms);
  try {
    return await fetch(url, { ...init, signal: ac.signal });
  } finally {
    clearTimeout(t);
  }
}

/**
 * Bo'laklab (resumable, TUS) yuklash: fayl 6 MB li qismlarga bo'linadi, har biri alohida yuboriladi.
 * Sekin yoki uzilib turadigan internetda ham ishlaydi — uzilsa faqat o'sha bo'lak qayta yuboriladi.
 */
async function tusUpload(path: string, file: File, contentType: string, onProgress?: (pct: number) => void): Promise<string | null> {
  const { data } = await supabase().auth.getSession();
  const token = data.session?.access_token;
  if (!token) return "jwt expired";
  const base = { authorization: `Bearer ${token}`, apikey: SUPABASE_KEY, "tus-resumable": "1.0.0" };
  const endpoint = `${SUPABASE_URL}/storage/v1/upload/resumable`;

  let created: Response;
  try {
    created = await withTimeout(
      endpoint,
      {
        method: "POST",
        headers: {
          ...base,
          "x-upsert": "true",
          "upload-length": String(file.size),
          "upload-metadata": `bucketName ${b64("media")},objectName ${b64(path)},contentType ${b64(contentType)},cacheControl ${b64("3600")}`,
        },
      },
      30_000,
    );
  } catch {
    return "network";
  }
  if (!created.ok) return `${created.status} ${(await created.text().catch(() => "")).slice(0, 200)}`;
  const loc = created.headers.get("location");
  if (!loc) return "no upload location";
  const uploadUrl = new URL(loc, endpoint).toString();

  let offset = 0;
  onProgress?.(0);
  while (offset < file.size) {
    const chunk = file.slice(offset, offset + CHUNK);
    let done = false;
    let last = "network";
    for (let attempt = 0; attempt < 4 && !done; attempt++) {
      if (attempt) await new Promise((r) => setTimeout(r, 1500 * attempt));
      try {
        // Bitta bo'lak uchun eng ko'pi 3 daqiqa — tiqilib qolsa, qayta yuboramiz
        const res = await withTimeout(uploadUrl, { method: "PATCH", headers: { ...base, "upload-offset": String(offset), "content-type": "application/offset+octet-stream" }, body: chunk }, 180_000);
        if (res.ok) {
          offset = Number(res.headers.get("upload-offset")) || offset + chunk.size;
          done = true;
        } else if (res.status === 409) {
          // Server boshqa joyda turibdi (oldingi urinish qisman o'tgan) — uning holatini so'raymiz
          const head = await withTimeout(uploadUrl, { method: "HEAD", headers: base }, 20_000);
          const o = Number(head.headers.get("upload-offset"));
          if (Number.isFinite(o) && o > offset) {
            offset = o;
            done = true;
          } else last = "409 offset";
        } else {
          last = `${res.status} ${(await res.text().catch(() => "")).slice(0, 200)}`;
          if (res.status < 500) return last;
        }
      } catch {
        last = "network";
      }
    }
    if (!done) return last;
    onProgress?.(Math.min(100, Math.round((offset / file.size) * 100)));
  }
  return null;
}

export async function uploadAudio(exam: string, file: File, onProgress?: (pct: number) => void): Promise<{ url: string } | { error: string }> {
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
  const msg = await tusUpload(path, file, contentType, onProgress);
  if (msg === null) return { url: supabase().storage.from("media").getPublicUrl(path).data.publicUrl };

  if (/exceeded the maximum allowed size|too large|413/i.test(msg)) return { error: `Fayl juda katta (${mb(file.size)} MB). Eng ko'pi ${AUDIO_MAX_MB} MB.` };
  if (/mime type|not supported|415/i.test(msg)) return { error: "Bu audio turi qabul qilinmadi. MP3 qilib saqlab, qayta yuklang." };
  if (/row-level security|unauthorized|403|not allowed/i.test(msg)) return { error: "Audio yuklashga ruxsatingiz yo'q. Bu ishni shu imtihon admini qila oladi." };
  if (/jwt|401|expired/i.test(msg)) return { error: "Sessiya muddati tugagan. Sahifani yangilab, qayta kiring." };
  if (/network|409/i.test(msg))
    return { error: `Internet juda sekin yoki uzilib qoldi — fayl (${mb(file.size)} MB) yuklanib ulgurmadi. Internetni tekshirib qayta urining; VPN yoqilgan bo'lsa, o'chirib ko'ring.` };
  return { error: `Audio yuklanmadi: ${msg.slice(0, 120)}` };
}

/** Qo'lda kiritilgan havola audio manzilimi (https://...) */
export const isAudioUrl = (s: string) => /^https:\/\/\S+$/i.test(s.trim());
