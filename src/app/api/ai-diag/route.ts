import { errorResponse, generateJson } from "@/lib/ai";
import { GeminiError, geminiKey } from "@/lib/gemini";
import { SPEAKING_ASSESS_SYSTEM } from "@/lib/prompts";
import { z } from "zod";

export const maxDuration = 120;

// Vaqtinchalik diagnostika: o'chiriladi. Faqat maxfiy sarlavha bilan ishlaydi.
const DIAG_KEY = "diag-9f3a71c2b84e";

const Schema = z.object({
  overall: z.number(),
  criteria: z.object({
    fluency: z.object({ band: z.number(), comment: z.string() }),
    lexical: z.object({ band: z.number(), comment: z.string() }),
    grammar: z.object({ band: z.number(), comment: z.string() }),
    pronunciation: z.object({ band: z.number(), comment: z.string() }),
  }),
  answers: z.array(z.object({ transcript: z.string(), comment: z.string() })),
  summary: z.string(),
  improvements: z.array(z.string()),
});

export async function POST(req: Request) {
  if (req.headers.get("x-diag-key") !== DIAG_KEY) return new Response("not found", { status: 404 });
  const { audios } = (await req.json().catch(() => ({}))) as { audios?: { mime: string; b64: string }[] };
  if (!Array.isArray(audios) || !audios.length) return Response.json({ ok: false, error: "audios kerak" });
  const media = audios.flatMap((a, i) => [
    { text: `Recording ${i + 1} — Part ${i < 4 ? 1 : i < 8 ? 2 : 3}` },
    { mime: a.mime.split(";")[0] || "audio/webm", data: a.b64 },
  ]);
  const t0 = Date.now();
  try {
    const out = await generateJson({
      system: SPEAKING_ASSESS_SYSTEM,
      user: `IELTS Speaking test: diag. There are ${audios.length} recorded answers below.`,
      schema: Schema,
      effort: "high",
      maxTokens: 16000,
      media,
    });
    return Response.json({ ok: Boolean(out), hasKey: Boolean(geminiKey()), ms: Date.now() - t0, band: out?.overall });
  } catch (e) {
    const detail = e instanceof GeminiError ? { name: "GeminiError", status: e.status, message: e.message } : { name: (e as Error).name, message: (e as Error).message };
    const res = errorResponse(e);
    const client = await res.json().catch(() => ({}));
    return Response.json({ ok: false, hasKey: Boolean(geminiKey()), ms: Date.now() - t0, detail, client });
  }
}
