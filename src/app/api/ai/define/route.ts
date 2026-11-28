import { aiGuard } from "@/lib/ai-guard";
import { aiClient, errorResponse, FALLBACK, MODEL, noKeyResponse } from "@/lib/ai";
import { DEFINE_SYSTEM } from "@/lib/prompts";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";

const Body = z.object({ word: z.string().min(1).max(60), sentence: z.string().max(1000).optional() });
const Definition = z.object({
  lemma: z.string(),
  pos: z.string(),
  definition: z.string(),
  uz: z.string(),
  example: z.string(),
});

export async function POST(req: Request) {
  const denied = await aiGuard(req);
  if (denied) return denied;
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Noto'g'ri so'rov" }, { status: 400 });
  const client = aiClient();
  if (!client) return noKeyResponse();
  try {
    const res = await client.beta.messages.parse({
      model: MODEL,
      max_tokens: 2000,
      system: DEFINE_SYSTEM,
      output_config: { effort: "low", format: betaZodOutputFormat(Definition) },
      messages: [
        {
          role: "user",
          content: `Word: ${parsed.data.word}\nSentence: ${parsed.data.sentence ?? "(none)"}`,
        },
      ],
      ...FALLBACK,
    });
    if (res.stop_reason === "refusal" || !res.parsed_output)
      return Response.json({ error: "Ta'rif topilmadi." }, { status: 422 });
    return Response.json(res.parsed_output);
  } catch (e) {
    return errorResponse(e);
  }
}
