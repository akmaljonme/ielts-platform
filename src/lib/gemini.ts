import "server-only";

// Google Gemini (generativelanguage API). Kalit: GEMINI_API_KEY.
// Model band bo'lsa (503/429), ro'yxatdagi keyingisiga o'tiladi.
const BASE = "https://generativelanguage.googleapis.com/v1beta/models";
const MODELS = [
  ...(process.env.AI_MODEL?.startsWith("gemini") ? [process.env.AI_MODEL] : []),
  "gemini-3.5-flash",
  "gemini-flash-latest",
  "gemini-2.5-flash",
  "gemini-flash-lite-latest",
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

interface Opts {
  system: string;
  messages: ChatMessage[];
  maxTokens: number;
  /** Berilsa, javob shu JSON sxemaga mos JSON bo'ladi */
  jsonSchema?: unknown;
  /** O'ylashga ajratiladigan tokenlar chegarasi (kichik = tezroq javob) */
  thinkingBudget?: number;
}

function body(o: Opts) {
  return JSON.stringify({
    systemInstruction: { parts: [{ text: o.system }] },
    contents: o.messages.map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] })),
    generationConfig: {
      maxOutputTokens: o.maxTokens,
      ...(o.thinkingBudget ? { thinkingConfig: { thinkingBudget: o.thinkingBudget } } : {}),
      ...(o.jsonSchema ? { responseMimeType: "application/json", responseJsonSchema: o.jsonSchema } : {}),
    },
  });
}

/** Birinchi ishlagan modelning javobini qaytaradi. */
async function call(o: Opts, method: "generateContent" | "streamGenerateContent", signal?: AbortSignal) {
  let last: GeminiError | null = null;
  for (const model of [...new Set(MODELS)]) {
    const res = await fetch(`${BASE}/${model}:${method}${method === "streamGenerateContent" ? "?alt=sse" : ""}`, {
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
