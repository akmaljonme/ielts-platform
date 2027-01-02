import { isComingSoon } from "@/lib/skill-access";
import { aiGuard } from "@/lib/ai-guard";
import { streamText } from "@/lib/ai";
import { BAND8_SYSTEM } from "@/lib/prompts";
import { z } from "zod";

const Body = z.object({
  task: z.union([z.literal(1), z.literal(2)]),
  prompt: z.string().max(4000),
  visual: z.string().max(6000).optional(),
  essay: z.string().min(20).max(8000),
});

export async function POST(req: Request) {
  if (isComingSoon("writing")) return Response.json({error:"Tez orada"},{status:403});
  const denied = await aiGuard(req);
  if (denied) return denied;
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Noto'g'ri so'rov" }, { status: 400 });
  const b = parsed.data;
  return streamText({
    system: BAND8_SYSTEM,
    effort: "medium",
    messages: [
      {
        role: "user",
        content: `Task ${b.task}\n<prompt>\n${b.prompt}\n</prompt>\n${b.visual ? `<visual_data>\n${b.visual}\n</visual_data>\n` : ""}<student_essay>\n${b.essay}\n</student_essay>`,
      },
    ],
  });
}
