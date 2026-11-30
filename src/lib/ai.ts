import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";
import { GeminiError, geminiJson, geminiKey, geminiStream, type ChatMessage, type MediaPart } from "./gemini";

// Ikki provayder qo'llanadi: GEMINI_API_KEY bo'lsa — Google Gemini,
// aks holda ANTHROPIC_API_KEY bilan Claude. Model AI_MODEL orqali o'zgartiriladi.
export const MODEL = (!process.env.AI_MODEL?.startsWith("gemini") && process.env.AI_MODEL) || "claude-opus-5-5";

// Rad etish (refusal) holatida server avtomatik boshqa modelga o'tadi.
const FALLBACK = {
  betas: ["server-side-fallback-2026-07-01"],
  fallbacks: "default" as const,
};

let _client: Anthropic | null = null;
export function aiClient() {
  if (!process.env.ANTHROPIC_API_KEY && !process.env.ANTHROPIC_AUTH_TOKEN) return null;
  _client ??= new Anthropic();
  return _client;
}

/** Gemini ishlatiladimi: serverda Anthropic kaliti bo'lmasa — ha (o'z kaliti yoki Supabase orqali). */
export const viaGemini = () => Boolean(geminiKey()) || !aiClient();

export function noKeyResponse() {
  return Response.json(
    { error: "AI hali sozlanmagan. Administrator AI kalitini qo'shishi kerak." },
    { status: 503 },
  );
}

export function errorResponse(e: unknown) {
  if (e instanceof GeminiError) {
    if (e.message === "auth")
      return Response.json({ error: "Sessiya muddati tugagan. Hisobingizga qayta kiring." }, { status: 401 });
    if (e.message === "limit")
      return Response.json({ error: "Bugungi AI limiti tugadi. Ertaga davom eting." }, { status: 429 });
    if (e.message === "no_key") return noKeyResponse();
    if (e.status === 429 || e.status === 503)
      return Response.json({ error: "AI hozir band. Bir daqiqadan so'ng qayta urinib ko'ring." }, { status: 429 });
    if (e.status === 400 || e.status === 401 || e.status === 403)
      return Response.json({ error: "AI kaliti noto'g'ri yoki so'rov rad etildi." }, { status: 500 });
    if (e.status === 422) return Response.json({ error: "AI bu so'rovga javob bera olmadi." }, { status: 422 });
    return Response.json({ error: `AI xatosi (${e.status}).` }, { status: 502 });
  }
  if (e instanceof Anthropic.RateLimitError)
    return Response.json({ error: "AI hozir band. Bir daqiqadan so'ng qayta urinib ko'ring." }, { status: 429 });
  if (e instanceof Anthropic.AuthenticationError)
    return Response.json({ error: "AI kaliti noto'g'ri." }, { status: 500 });
  if (e instanceof Anthropic.APIError)
    return Response.json({ error: `AI xatosi (${e.status}).` }, { status: 502 });
  console.error(e);
  return Response.json({ error: "Kutilmagan xatolik." }, { status: 500 });
}

type Effort = "low" | "medium" | "high";
/** Gemini uchun: harakat darajasi -> o'ylash chegarasi (high = cheklanmagan) */
const BUDGET: Record<Effort, number | undefined> = { low: 512, medium: 2048, high: undefined };
const TEXT_HEADERS = { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" };

/** Matnni oqim (stream) ko'rinishida brauzerga uzatadi. */
export async function streamText(opts: {
  system: string;
  messages: ChatMessage[];
  effort: Effort;
  maxTokens?: number;
  /** Oxirgi xabarga qo'shiladigan video/fayl (faqat Gemini bilan) */
  media?: MediaPart[];
}): Promise<Response> {
  const enc = new TextEncoder();

  if (viaGemini()) {
    const ctrl = new AbortController();
    let chunks: AsyncGenerator<string>;
    try {
      chunks = await geminiStream({ system: opts.system, messages: opts.messages, maxTokens: opts.maxTokens ?? 16000, thinkingBudget: BUDGET[opts.effort], media: opts.media }, ctrl.signal);
    } catch (e) {
      return errorResponse(e);
    }
    const body = new ReadableStream<Uint8Array>({
      async start(controller) {
        let any = false;
        try {
          for await (const t of chunks) {
            any = true;
            controller.enqueue(enc.encode(t));
          }
          if (!any) controller.enqueue(enc.encode("_(AI bu so'rovga javob bera olmadi. Savolni boshqacha bering.)_"));
        } catch (e) {
          if (!ctrl.signal.aborted) {
            console.error(e);
            controller.enqueue(enc.encode("\n\n_(Xatolik: AI javobi uzildi. Qayta urinib ko'ring.)_"));
          }
        } finally {
          controller.close();
        }
      },
      cancel() {
        ctrl.abort();
      },
    });
    return new Response(body, { headers: TEXT_HEADERS });
  }

  const client = aiClient();
  if (!client) return noKeyResponse();
  const stream = client.beta.messages.stream({
    model: MODEL,
    max_tokens: opts.maxTokens ?? 16000,
    system: [{ type: "text", text: opts.system, cache_control: { type: "ephemeral" } }],
    messages: opts.messages,
    output_config: { effort: opts.effort },
    ...FALLBACK,
  });
  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      stream.on("text", (t) => controller.enqueue(enc.encode(t)));
      stream
        .finalMessage()
        .then((m) => {
          if (m.stop_reason === "refusal")
            controller.enqueue(enc.encode("\n\n_(AI bu so'rovga javob bera olmadi. Savolni boshqacha bering.)_"));
        })
        .catch((e) => {
          console.error(e);
          controller.enqueue(enc.encode("\n\n_(Xatolik: AI javobi uzildi. Qayta urinib ko'ring.)_"));
        })
        .finally(() => controller.close());
    },
    cancel() {
      stream.abort();
    },
  });
  return new Response(body, { headers: TEXT_HEADERS });
}

/**
 * Sxemaga mos JSON javob. Muvaffaqiyatsiz bo'lsa xato tashlaydi
 * (errorResponse bilan javobga aylantiriladi); rad etilsa null.
 */
export async function generateJson<T extends z.ZodType>(opts: {
  system: string;
  user: string;
  schema: T;
  effort: Effort;
  maxTokens: number;
  /** Audio va matn qismlari (faqat Gemini bilan ishlaydi) */
  media?: MediaPart[];
}): Promise<z.infer<T> | null> {
  let raw: unknown;
  if (viaGemini()) {
    const { $schema: _drop, ...jsonSchema } = z.toJSONSchema(opts.schema) as Record<string, unknown>;
    void _drop;
    raw = await geminiJson({
      system: opts.system,
      messages: [{ role: "user", content: opts.user }],
      maxTokens: opts.maxTokens,
      thinkingBudget: BUDGET[opts.effort],
      jsonSchema,
      media: opts.media,
    });
  } else {
    const client = aiClient();
    if (!client || opts.media) return null;
    const msg = await client.beta.messages
      .stream({
        model: MODEL,
        max_tokens: opts.maxTokens,
        system: [{ type: "text", text: opts.system, cache_control: { type: "ephemeral" } }],
        output_config: { effort: opts.effort, format: betaZodOutputFormat(opts.schema) },
        messages: [{ role: "user", content: opts.user }],
        ...FALLBACK,
      })
      .finalMessage();
    if (msg.stop_reason === "refusal") return null;
    raw = JSON.parse(msg.content.flatMap((c) => (c.type === "text" ? [c.text] : [])).join(""));
  }
  const out = opts.schema.safeParse(raw);
  return out.success ? out.data : null;
}
