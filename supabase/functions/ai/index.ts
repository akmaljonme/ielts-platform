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
const TTS_MAX_CHARS = 1400;
const TTS_VOICES: Record<string, { voice: string; style: string }> = {
  mafia: { voice: "Algenib", style: "Read the following text aloud in a low, gravelly, slow and confident voice, like an old movie crime boss giving advice. The text is in Uzbek (Latin script); pronounce it as natural Uzbek. Say only the text:" },
  professor: { voice: "Charon", style: "Read the following text aloud in a calm, warm, clear and articulate voice, like a university professor explaining to a student. The text is in Uzbek (Latin script); pronounce it as natural Uzbek. Say only the text:" },
};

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

  const asUser = createClient(url, anon, { global: { headers: { Authorization: auth } }, auth: { persistSession: false } });
  const { data: used, error: usageError } = await asUser.rpc("bump_ai_usage");
  if (usageError) return json({ error: "auth" }, 401);
  if ((used as number) > limit) return json({ error: "limit", limit }, 429);

  const { data: key } = await admin.rpc("ai_provider_key");
  if (!key) return json({ error: "no_key" }, 503);

  let payload: { stream?: boolean; body?: unknown; tts?: { text?: unknown; persona?: unknown } };
  try {
    const raw = await req.text();
    // Eng katta qonuniy so'rov — Speaking audiosi (~4 MB, base64'da ~5.5 MB)
    if (raw.length > MAX_BODY) return json({ error: "too_large" }, 413);
    payload = JSON.parse(raw);
  } catch {
    return json({ error: "bad_request" }, 400);
  }
  if (payload.tts) {
    const cfg = TTS_VOICES[String(payload.tts.persona)];
    const text = typeof payload.tts.text === "string" ? payload.tts.text.trim().slice(0, TTS_MAX_CHARS) : "";
    if (!cfg || !text) return json({ error: "bad_request" }, 400);
    const ttsBody = JSON.stringify({
      contents: [{ parts: [{ text: `${cfg.style}\n\n${text}` }] }],
      generationConfig: { responseModalities: ["AUDIO"], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: cfg.voice } } } },
    });
    let status = 504;
    let message = "timeout";
    for (const model of TTS_MODELS) {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 45000);
      try {
        const res = await fetch(`${BASE}/${model}:generateContent`, { method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": key as string }, body: ttsBody, signal: ctrl.signal });
        clearTimeout(timer);
        if (res.ok) {
          const j = await res.json();
          const part = (j?.candidates?.[0]?.content?.parts ?? []).find((p: { inlineData?: { data?: string } }) => p?.inlineData?.data);
          if (part) return json({ audio: part.inlineData.data, mime: part.inlineData.mimeType ?? "audio/L16;rate=24000" }, 200);
          status = 502;
          message = "no_audio";
          continue;
        }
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
