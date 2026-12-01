"use client";
// Listening audiosini "media" omboriga yuklash. Uch joyda ishlatiladi (qism audiosi, umumiy audio,
// AI import), shuning uchun tekshiruvlar va tushunarli xato matnlari bitta joyda.
import { supabase } from "./account";
import { SUPABASE_KEY, SUPABASE_URL } from "./supabase-config";

export const AUDIO_MAX_MB = 50;
/** Bundan katta faylni brauzerda ochib siqish xotiraga sig'masligi mumkin */
export const AUDIO_HARD_MB = 300;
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
export interface UploadProgress {
  /** "compress" — katta fayl avval siqilmoqda; "read" — siqish uchun o'qilmoqda */
  phase?: "read" | "compress" | "upload";
  /** 0–100 */
  pct: number;
  loaded: number;
  total: number;
}

/** Bitta bo'lakni XHR bilan yuboradi: fetch'dan farqli ravishda yuborilgan baytlar haqida uzluksiz xabar beradi. */
function patchChunk(url: string, headers: Record<string, string>, body: Blob, onSent: (bytes: number) => void): Promise<{ status: number; offset: number | null; text: string }> {
  return new Promise((resolve, reject) => {
    const x = new XMLHttpRequest();
    x.open("PATCH", url);
    for (const [k, v] of Object.entries(headers)) x.setRequestHeader(k, v);
    // 60 soniya davomida bitta bayt ham o'tmasa — tiqilgan deb hisoblab, to'xtatamiz (keyin qayta uriniladi)
    let stall = setTimeout(() => x.abort(), 60_000);
    const alive = () => {
      clearTimeout(stall);
      stall = setTimeout(() => x.abort(), 60_000);
    };
    x.upload.onprogress = (e) => {
      alive();
      onSent(e.loaded);
    };
    x.onload = () => {
      clearTimeout(stall);
      const o = Number(x.getResponseHeader("upload-offset"));
      resolve({ status: x.status, offset: Number.isFinite(o) && x.getResponseHeader("upload-offset") !== null ? o : null, text: (x.responseText || "").slice(0, 200) });
    };
    x.onerror = x.onabort = x.ontimeout = () => {
      clearTimeout(stall);
      reject(new Error("network"));
    };
    x.send(body);
  });
}

async function tusUpload(path: string, file: File, contentType: string, onProgress?: (p: UploadProgress) => void): Promise<string | null> {
  const report = (loaded: number) => onProgress?.({ pct: Math.min(100, Math.floor((loaded / file.size) * 100)), loaded: Math.min(loaded, file.size), total: file.size });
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
  report(0);
  while (offset < file.size) {
    const chunk = file.slice(offset, offset + CHUNK);
    let done = false;
    let last = "network";
    for (let attempt = 0; attempt < 4 && !done; attempt++) {
      if (attempt) await new Promise((r) => setTimeout(r, 1500 * attempt));
      try {
        // Bo'lak yuborilayotganda foiz uzluksiz yangilanadi; 60 soniya jim qolsa, qayta yuboramiz
        const start = offset;
        const res = await patchChunk(uploadUrl, { ...base, "upload-offset": String(offset), "content-type": "application/offset+octet-stream" }, chunk, (sent) => report(start + sent));
        if (res.status >= 200 && res.status < 300) {
          offset = res.offset ?? offset + chunk.size;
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
          last = `${res.status} ${res.text}`;
          if (res.status < 500) return last;
        }
      } catch {
        last = "network";
      }
    }
    if (!done) return last;
    report(offset);
  }
  return null;
}

export async function uploadAudio(exam: string, file: File, onProgress?: (p: UploadProgress) => void): Promise<{ url: string } | { error: string }> {
  const ext = (file.name.split(".").pop() || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  if (!MIME[ext] && !ALLOWED.has(file.type))
    return { error: `Bu fayl turi (.${ext || "?"}) qabul qilinmaydi. MP3, M4A, WAV, OGG yoki AAC yuklang.` };
  if (file.size === 0) return { error: "Fayl bo'sh. Boshqa faylni tanlang." };
  if (file.size > AUDIO_HARD_MB * 1024 * 1024)
    return { error: `Fayl juda katta: ${mb(file.size)} MB. ${AUDIO_HARD_MB} MB dan katta faylni brauzer siqa olmaydi — har bir qism audiosini alohida yuklang.` };

  // Chegaradan katta fayl avval shu yerning o'zida siqiladi (mono MP3), keyin yuklanadi
  if (file.size > AUDIO_MAX_MB * 1024 * 1024) {
    const original = file;
    try {
      const { compressAudio } = await import("./audio-compress");
      file = await compressAudio(original, (pct) => onProgress?.({ phase: pct < 0 ? "read" : "compress", pct: Math.max(pct, 0), loaded: 0, total: original.size }));
    } catch {
      return { error: `Fayl ${mb(original.size)} MB — chegara ${AUDIO_MAX_MB} MB. Avtomatik siqib bo'lmadi (brauzer faylni o'qiy olmadi yoki xotira yetmadi). MP3 qilib (96 kbps) siqing yoki qismlarni alohida yuklang.` };
    }
    if (file.size > AUDIO_MAX_MB * 1024 * 1024)
      return { error: `Siqilgandan keyin ham fayl katta (${mb(file.size)} MB). Har bir qism audiosini alohida yuklang.` };
    return finish(exam, file, "mp3", "audio/mpeg", onProgress);
  }

  return finish(exam, file, MIME[ext] ? ext : "mp3", ALLOWED.has(file.type) ? file.type : MIME[ext], onProgress);
}

async function finish(exam: string, file: File, ext: string, contentType: string, onProgress?: (p: UploadProgress) => void): Promise<{ url: string } | { error: string }> {
  const path = `${exam}/${crypto.randomUUID()}.${ext}`;
  const msg = await tusUpload(path, file, contentType, (p) => onProgress?.({ ...p, phase: "upload" }));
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
