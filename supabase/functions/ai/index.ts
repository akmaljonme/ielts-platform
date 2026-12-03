import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

// AI vositachisi: hisobga kirgan o'quvchining so'rovini Gemini'ga uzatadi.
// Kalit Vault'da turadi va faqat shu funksiya (server roli) o'qiy oladi.
// Kirishni funksiyaning o'zi tekshiradi: bump_ai_usage() faqat haqiqiy
// foydalanuvchi tokeni bilan ishlaydi va kunlik limitni ham shu yerda sanaydi.
const BASE = "https://generativelanguage.googleapis.com/v1beta/models";
// Tartib tezlik bo'yicha: birinchisi javob bermasa yoki band bo'lsa, keyingisiga o'tiladi.
const MODELS = ["gemini-2.5-flash", "gemini-3.5-flash-lite", "gemini-flash-lite-latest", "gemini-3.5-flash", "gemini-flash-latest"];
const DEFAULT_DAILY_LIMIT = 60;
const MAX_BODY = 9_000_000;
const MAX_OUTPUT_TOKENS = 32768;

// ---------- Ovoz (AI Instructor qahramonlari gapiradi) ----------
// So'rovni to'liq shu yerda yasaymiz: brauzer faqat matn va qahramon nomini yuboradi.
const TTS_MODELS = ["gemini-2.5-flash-preview-tts", "gemini-2.5-pro-preview-tts"];
const TTS_MAX_CHARS = 700;
/** Ovoz bo'laklari uchun qisqa muddatli cheklov (funksiya nusxasi xotirasida): foydalanuvchi -> so'rov vaqtlari */
const ttsRecent = new Map<string, number[]>();
const TTS_VOICES: Record<string, { voice: string; style: string }> = {
  mafia: { voice: "Algenib", style: "You are a native Uzbek speaker. Read the following text aloud in a low, gravelly, confident voice, like an old movie crime boss giving advice. Speak fluently at a natural conversational pace with no long pauses between words or sentences. The text is Uzbek written in Latin script (the letters oʻ and gʻ are single Uzbek sounds, not pauses); English terms inside it are pronounced in English. Say only the text:" },
  professor: { voice: "Charon", style: "You are a native Uzbek speaker. Read the following text aloud in a calm, warm, clear voice, like a university professor explaining to a student. Speak fluently at a natural conversational pace with no long pauses between words or sentences. The text is Uzbek written in Latin script (the letters oʻ and gʻ are single Uzbek sounds, not pauses); English terms inside it are pronounced in English. Say only the text:" },
};

// Azure Speech (ixtiyoriy): o'zbekcha tabiiy ovozlar, tez javob beradi. Vault'da 'azure_speech_key' bo'lsa ishlatiladi,
// bo'lmasa yoki xato bersa — Gemini ovozi. Ikkala qahramon ham erkak ovozida, ohangi bilan farqlanadi.
const AZURE_VOICES: Record<string, { voice: string; rate: string; pitch: string }> = {
  mafia: { voice: "uz-UZ-SardorNeural", rate: "-6%", pitch: "-14%" },
  professor: { voice: "uz-UZ-SardorNeural", rate: "+2%", pitch: "+0%" },
};
const xml = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/**
 * So'rovdan faqat sayt ishlatadigan maydonlar olinadi. Asboblar (Google Search, kod bajarish),
 * keshlangan kontent va boshqa parametrlar tashlab yuboriladi; javob uzunligi cheklanadi.
 * Shu bilan kalit "umumiy Gemini proksi" sifatida ishlatilmaydi.
 */
function sanitize(input: unknown): Record<string, unknown> | null {
  if (!input || typeof input !== "object") return null;
  const b = input as Record<string, unknown>;
  if (!Array.isArray(b.contents) || b.contents.length === 0 || b.contents.length > 80) return null;
  const gc = (b.generationConfig && typeof b.generationConfig === "object" ? b.generationConfig : {}) as Record<string, unknown>;
  const generationConfig: Record<string, unknown> = {
    maxOutputTokens: Math.min(Math.max(Number(gc.maxOutputTokens) || 4096, 1), MAX_OUTPUT_TOKENS),
  };
  const tc = gc.thinkingConfig as { thinkingBudget?: unknown } | undefined;
  if (tc && typeof tc === "object" && Number.isFinite(Number(tc.thinkingBudget)))
    generationConfig.thinkingConfig = { thinkingBudget: Math.min(Math.max(Number(tc.thinkingBudget), 0), 16384) };
  if (gc.responseMimeType === "application/json") {
    generationConfig.responseMimeType = "application/json";
    if (gc.responseJsonSchema && typeof gc.responseJsonSchema === "object") generationConfig.responseJsonSchema = gc.responseJsonSchema;
  }
  const out: Record<string, unknown> = { contents: b.contents, generationConfig };
  if (b.systemInstruction && typeof b.systemInstruction === "object") out.systemInstruction = b.systemInstruction;
  return out;
}

const json = (body: unknown, status: number) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return json({ error: "method" }, 405);
  const auth = req.headers.get("Authorization") ?? "";
  if (!auth.startsWith("Bearer ")) return json({ error: "auth" }, 401);

  const url = Deno.env.get("SUPABASE_URL")!;
  const anon = Deno.env.get("SUPABASE_ANON_KEY")!;
  const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

  const admin = createClient(url, service, { auth: { persistSession: false } });
  // Kunlik limit Super Admin panelidan o'zgartiriladi (app_settings.ai_daily_limit)
  const { data: setting } = await admin.from("app_settings").select("value").eq("key", "ai_daily_limit").maybeSingle();
  const limit = Number(setting?.value) > 0 ? Number(setting?.value) : DEFAULT_DAILY_LIMIT;

  let payload: { stream?: boolean; body?: unknown; tts?: { text?: unknown; persona?: unknown; head?: unknown } };
  try {
    const raw = await req.text();
    // Eng katta qonuniy so'rov — Speaking audiosi (~4 MB, base64'da ~5.5 MB)
    if (raw.length > MAX_BODY) return json({ error: "too_large" }, 413);
    payload = JSON.parse(raw);
  } catch {
    return json({ error: "bad_request" }, 400);
  }

  // Ovoz: bitta javob bir necha bo'lakda o'qiladi. Limitdan faqat birinchi bo'lak (head) sanaladi;
  // qolganlari hisobga kirgan foydalanuvchi uchun qisqa muddatli cheklov bilan o'tadi.
  const ttsTail = !!payload.tts && payload.tts.head !== true;
  if (ttsTail) {
    const { data: who, error } = await admin.auth.getUser(auth.slice(7));
    const uid = who?.user?.id;
    if (error || !uid) return json({ error: "auth" }, 401);
    const now = Date.now();
    const recent = (ttsRecent.get(uid) ?? []).filter((t) => now - t < 10 * 60_000);
    if (recent.length >= 60) return json({ error: "limit", limit }, 429);
    recent.push(now);
    ttsRecent.set(uid, recent);
  } else {
    const asUser = createClient(url, anon, { global: { headers: { Authorization: auth } }, auth: { persistSession: false } });
    const { data: used, error: usageError } = await asUser.rpc("bump_ai_usage");
    if (usageError) return json({ error: "auth" }, 401);
    if ((used as number) > limit) return json({ error: "limit", limit }, 429);
  }

  const { data: key } = await admin.rpc("ai_provider_key");
  if (!key) return json({ error: "no_key" }, 503);

  if (payload.tts) {
    const cfg = TTS_VOICES[String(payload.tts.persona)];
    const text = typeof payload.tts.text === "string" ? payload.tts.text.trim().slice(0, TTS_MAX_CHARS) : "";
    if (!cfg || !text) return json({ error: "bad_request" }, 400);
    // 1) Azure (sozlangan bo'lsa): xom PCM (24 kHz, 16 bit) qaytadi
    const { data: az } = await admin.rpc("tts_provider");
    const azure = az as { key?: string; region?: string } | null;
    if (azure?.key) {
      const v = AZURE_VOICES[String(payload.tts.persona)];
      const ssml = `<speak version="1.0" xml:lang="uz-UZ"><voice name="${v.voice}"><prosody rate="${v.rate}" pitch="${v.pitch}">${xml(text)}</prosody></voice></speak>`;
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 15000);
      try {
        const res = await fetch(`https://${String(azure.region ?? "westeurope").replace(/[^a-z0-9]/gi, "")}.tts.speech.microsoft.com/cognitiveservices/v1`, {
          method: "POST",
          headers: { "Ocp-Apim-Subscription-Key": azure.key, "Content-Type": "application/ssml+xml", "X-Microsoft-OutputFormat": "raw-24khz-16bit-mono-pcm", "User-Agent": "bandup-tts" },
          body: ssml,
          signal: ctrl.signal,
        });
        clearTimeout(timer);
        if (res.ok && res.body) return new Response(res.body, { headers: { "Content-Type": "audio/L16;rate=24000", "X-Voice-Mode": "fast", "Cache-Control": "no-store" } });
      } catch (_e) {
        clearTimeout(timer);
      }
    }

    // 2) Gemini ovozi (sekinroq; bepul kalitda daqiqasiga sanoqli so'rov)
    const ttsBody = JSON.stringify({
      contents: [{ parts: [{ text: `${cfg.style}\n\n${text}` }] }],
      generationConfig: { responseModalities: ["AUDIO"], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: cfg.voice } } } },
    });
    let status = 504;
    let message = "timeout";
    for (const model of TTS_MODELS) {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 20000);
      try {
        // Oqim: audio bo'lak-bo'lak keladi — brauzer birinchi bo'lak kelishi bilan o'ynay boshlaydi
        const res = await fetch(`${BASE}/${model}:streamGenerateContent?alt=sse`, { method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": key as string }, body: ttsBody, signal: ctrl.signal });
        clearTimeout(timer);
        if (res.ok && res.body) return new Response(res.body, { headers: { "Content-Type": "text/event-stream", "X-Voice-Mode": "slow", "Cache-Control": "no-store" } });
        status = res.status;
        message = await res.json().then((j) => String(j?.error?.message ?? "")).catch(() => "");
        if (![400, 404, 429, 500, 503].includes(res.status)) break;
      } catch (_e) {
        clearTimeout(timer);
      }
    }
    return json({ error: "upstream", status, message: message.slice(0, 300) }, 502);
  }

  const body = sanitize(payload.body);
  if (!body) return json({ error: "bad_request" }, 400);
  const method = payload.stream ? "streamGenerateContent?alt=sse" : "generateContent";
  // Javob boshlanishini kutish chegarasi: oqimda sarlavhalar tez keladi,
  // oddiy so'rovda esa butun javob tayyor bo'lguncha kutiladi.
  const waitMs = payload.stream ? 12000 : 50000;

  let lastStatus = 504;
  let lastMessage = "timeout";
  for (const model of MODELS) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), waitMs);
    try {
      const res = await fetch(`${BASE}/${model}:${method}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key as string },
        body: JSON.stringify(body),
        signal: ctrl.signal,
      });
      clearTimeout(timer);
      if (res.ok) {
        return new Response(res.body, {
          headers: { "Content-Type": res.headers.get("Content-Type") ?? "application/json", "Cache-Control": "no-store" },
        });
      }
      lastStatus = res.status;
      lastMessage = await res.json().then((j) => String(j?.error?.message ?? "")).catch(() => "");
      if (![400, 404, 429, 500, 503].includes(res.status)) break;
    } catch (_e) {
      clearTimeout(timer);
      lastStatus = 504;
      lastMessage = "timeout";
    }
  }
  return json({ error: "upstream", status: lastStatus, message: lastMessage.slice(0, 300) }, 502);
});
