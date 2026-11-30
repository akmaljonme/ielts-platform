import "server-only";
import { AsyncLocalStorage } from "node:async_hooks";
import { SUPABASE_KEY, SUPABASE_URL } from "./supabase-config";

// Google Gemini. Ikki yo'l bor:
// 1) serverda GEMINI_API_KEY bo'lsa — to'g'ridan-to'g'ri Google'ga;
// 2) bo'lmasa — Supabase'dagi `ai` funksiyasi orqali (kalit o'sha yerda, Vault'da;
//    kirish va kunlik limitni ham funksiya tekshiradi).
// Model band yoki sekin bo'lsa, ro'yxatdagi keyingisiga o'tiladi.
const BASE = "https://generativelanguage.googleapis.com/v1beta/models";
const MODELS = [
  ...(process.env.AI_MODEL?.startsWith("gemini") ? [process.env.AI_MODEL] : []),
  "gemini-2.5-flash",
  "gemini-3.5-flash-lite",
  "gemini-flash-lite-latest",
  "gemini-3.5-flash",
  "gemini-flash-latest",
];

/**
 * Kalit odatda GEMINI_API_KEY nomi bilan beriladi. Nom biroz boshqacha yozilgan
 * bo'lsa ham (kichik harf, GEMINI_KEY, GOOGLE_API_KEY...) topib olamiz.
 */
export function geminiKey(): string {
  const direct = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY;
  if (direct?.trim()) return direct.trim();
  for (const [name, value] of Object.entries(process.env)) {
    if (/gemini/i.test(name) && /key|token/i.test(name) && value?.trim()) return value.trim();
  }
  return "";
}

/** Joriy so'rovdagi o'quvchi tokeni ("Bearer ...") — ai-guard o'rnatadi. */
export const authStore = new AsyncLocalStorage<string>();

export class GeminiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

/** Matn, fayl (base64) yoki YouTube havolasi — Gemini videoni o'zi ko'radi */
export type MediaPart = { text: string } | { mime: string; data: string } | { fileUri: string };

interface Opts {
  system: string;
  messages: ChatMessage[];
  maxTokens: number;
  /** Berilsa, javob shu JSON sxemaga mos JSON bo'ladi */
  jsonSchema?: unknown;
  /** Oxirgi xabarga qo'shiladigan qismlar: matn va audio aralash (speaking javoblari uchun) */
  media?: MediaPart[];
  /** O'ylashga ajratiladigan tokenlar chegarasi (kichik = tezroq javob) */
  thinkingBudget?: number;
}

function body(o: Opts) {
  return JSON.stringify({
    systemInstruction: { parts: [{ text: o.system }] },
    contents: o.messages.map((m, i) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [
        { text: m.content },
        ...(i === o.messages.length - 1 ? (o.media ?? []).map((p) => ("text" in p ? { text: p.text } : "fileUri" in p ? { fileData: { fileUri: p.fileUri } } : { inlineData: { mimeType: p.mime, data: p.data } })) : []),
      ],
    })),
    generationConfig: {
      maxOutputTokens: o.maxTokens,
      ...(o.thinkingBudget ? { thinkingConfig: { thinkingBudget: o.thinkingBudget } } : {}),
      ...(o.jsonSchema ? { responseMimeType: "application/json", responseJsonSchema: o.jsonSchema } : {}),
    },
  });
}

/** Supabase funksiyasi orqali: model tanlash va qayta urinish o'sha tomonda. */
async function callRemote(o: Opts, stream: boolean, signal?: AbortSignal) {
  const res = await fetch(`${SUPABASE_URL}/functions/v1/ai`, {
    method: "POST",
    headers: { "Content-Type": "application/json", apikey: SUPABASE_KEY, Authorization: authStore.getStore() ?? "" },
    body: JSON.stringify({ stream, body: JSON.parse(body(o)) }),
    signal,
  });
  if (res.ok) return res;
  const j = (await res.json().catch(() => ({}))) as { error?: string; status?: number; message?: string };
  if (j.error === "upstream") throw new GeminiError(j.status ?? 502, j.message ?? "");
  throw new GeminiError(res.status, j.error ?? "");
}

/** Birinchi ishlagan modelning javobini qaytaradi. */
async function call(o: Opts, method: "generateContent" | "streamGenerateContent", signal?: AbortSignal) {
  const stream = method === "streamGenerateContent";
  if (!geminiKey()) return callRemote(o, stream, signal);
  let last: GeminiError | null = null;
  for (const model of [...new Set(MODELS)]) {
    const res = await fetch(`${BASE}/${model}:${method}${stream ? "?alt=sse" : ""}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": geminiKey() },
      body: body(o),
      signal,
    });
    if (res.ok) return res;
    const msg = await res
      .json()
      .then((j) => String(j?.error?.message ?? ""))
      .catch(() => "");
    last = new GeminiError(res.status, msg);
    // Model band, topilmadi yoki sozlamani qabul qilmadi — keyingisini sinaymiz
    if (![400, 404, 429, 500, 503].includes(res.status)) break;
  }
  throw last ?? new GeminiError(500, "no model");
}

interface Chunk {
  candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] }; finishReason?: string }[];
  promptFeedback?: { blockReason?: string };
}
const textOf = (c: Chunk) =>
  (c.candidates?.[0]?.content?.parts ?? []).map((p) => (p.thought ? "" : (p.text ?? ""))).join("");

export async function geminiJson(o: Opts): Promise<unknown> {
  const res = await call(o, "generateContent");
  const data = (await res.json()) as Chunk;
  const text = textOf(data);
  if (!text) throw new GeminiError(422, data.promptFeedback?.blockReason ?? "empty");
  return JSON.parse(text);
}

/** Matn bo'laklarini ketma-ket beradi. */
export async function geminiStream(o: Opts, signal: AbortSignal): Promise<AsyncGenerator<string>> {
  const res = await call(o, "streamGenerateContent", signal);
  const reader = res.body!.getReader();
  const dec = new TextDecoder();
  return (async function* () {
    let buf = "";
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      let i: number;
      while ((i = buf.indexOf("\n")) >= 0) {
        const line = buf.slice(0, i).trim();
        buf = buf.slice(i + 1);
        if (!line.startsWith("data:")) continue;
        try {
          const t = textOf(JSON.parse(line.slice(5)) as Chunk);
          if (t) yield t;
        } catch {}
      }
    }
  })();
}
