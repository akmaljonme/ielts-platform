import { aiGuard } from "@/lib/ai-guard";
import { streamText } from "@/lib/ai";
import { EXPLAIN_SAT_SYSTEM, EXPLAIN_SYSTEM } from "@/lib/prompts";
import { z } from "zod";

const Body = z.object({
  skill: z.enum(["reading", "listening", "sat-rw", "sat-math"]),
  questionType: z.string().max(60),
  instructions: z.string().max(2000),
  question: z.string().max(2000),
  options: z.array(z.string().max(300)).max(20).optional(),
  correct: z.array(z.string().max(200)).max(10),
  given: z.string().max(200).optional(),
  context: z.string().max(40000), // passage yoki skript (SAT Math'da bo'sh bo'lishi mumkin)
});

export async function POST(req: Request) {
  const denied = await aiGuard(req);
  if (denied) return denied;
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Noto'g'ri so'rov" }, { status: 400 });
  const b = parsed.data;
  const sat = b.skill.startsWith("sat");
  const tag = b.skill === "listening" ? "transcript" : "passage";
  const userMsg = [
    b.context.trim() ? `<${tag}>\n${b.context}\n</${tag}>` : "",
    `Question type: ${b.questionType}`,
    `Instructions: ${b.instructions}`,
    `Question: ${b.question}`,
    b.options?.length ? `Options:\n${b.options.join("\n")}` : "",
    `Correct answer: ${b.correct.join(" / ")}`,
    `Student's answer: ${b.given?.trim() ? b.given : "(no answer)"}`,
  ]
    .filter(Boolean)
    .join("\n\n");
  return streamText({ system: sat ? EXPLAIN_SAT_SYSTEM : EXPLAIN_SYSTEM, effort: "low", maxTokens: 4000, messages: [{ role: "user", content: userMsg }] });
}
