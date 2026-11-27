import "server-only";
import Anthropic from "@anthropic-ai/sdk";

// Model .env orqali o'zgartiriladi (AI_MODEL). Standart: Claude Opus 5.5.
export const MODEL = process.env.AI_MODEL || "claude-opus-5-5";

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

export function noKeyResponse() {
  return Response.json(
    { error: "AI hali sozlanmagan. Administrator .env.local fayliga ANTHROPIC_API_KEY qo'shishi kerak." },
    { status: 503 },
  );
}

export function errorResponse(e: unknown) {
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

/** Matnni oqim (stream) ko'rinishida brauzerga uzatadi. */
export function streamText(opts: {
  system: string;
  messages: Anthropic.Beta.BetaMessageParam[];
  effort: Effort;
  maxTokens?: number;
}): Response {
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
  const enc = new TextEncoder();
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
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });
}

export { FALLBACK };
