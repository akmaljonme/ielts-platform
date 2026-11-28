import { aiGuard } from "@/lib/ai-guard";
import { streamText } from "@/lib/ai";
import { TUTOR_SYSTEM } from "@/lib/prompts";
import { z } from "zod";

const Body = z.object({
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().min(1).max(12000) }))
    .min(1)
    .max(60),
  context: z.string().max(20000).optional(), // ixtiyoriy: hozirgi sahifa konteksti
});

export async function POST(req: Request) {
  const denied = await aiGuard(req);
  if (denied) return denied;
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success || parsed.data.messages[0].role !== "user")
    return Response.json({ error: "Noto'g'ri so'rov" }, { status: 400 });
  const { messages, context } = parsed.data;
  const system = context ? `${TUTOR_SYSTEM}\n\n<current_page_context>\n${context}\n</current_page_context>` : TUTOR_SYSTEM;
  return streamText({ system, effort: "medium", maxTokens: 8000, messages });
}
