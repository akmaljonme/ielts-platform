import { aiGuard } from "@/lib/ai-guard";
import { errorResponse, generateJson } from "@/lib/ai";
import { DEFINE_SYSTEM } from "@/lib/prompts";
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
  try {
    const out = await generateJson({
      system: DEFINE_SYSTEM,
      user: `Word: ${parsed.data.word}\nSentence: ${parsed.data.sentence ?? "(none)"}`,
      schema: Definition,
      effort: "low",
      maxTokens: 4000,
    });
    if (!out) return Response.json({ error: "Ta'rif topilmadi." }, { status: 422 });
    return Response.json(out);
  } catch (e) {
    return errorResponse(e);
  }
}
