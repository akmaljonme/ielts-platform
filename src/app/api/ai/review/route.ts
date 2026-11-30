import { z } from "zod";
import { aiGuard } from "@/lib/ai-guard";
import { streamText } from "@/lib/ai";
import { REVIEW_SYSTEM } from "@/lib/prompts";

// Test tugagach: natija va xatolar asosida AI ustozning shaxsiy darsi.
const Body = z.object({
  exam: z.enum(["ielts", "sat"]),
  title: z.string().max(200),
  score: z.string().max(80),
  byType: z.array(z.object({ type: z.string().max(60), correct: z.number(), total: z.number() })).max(20),
  wrong: z.array(z.object({ n: z.number(), type: z.string().max(60), prompt: z.string().max(600), yours: z.string().max(200), correct: z.string().max(200) })).max(15),
});

export async function POST(req: Request) {
  const denied = await aiGuard(req);
  if (denied) return denied;
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Noto'g'ri so'rov" }, { status: 400 });
  const d = parsed.data;
  const user = [
    `Exam: ${d.exam === "sat" ? "Digital SAT" : "IELTS Academic"}`,
    `Test: ${d.title}`,
    `Score: ${d.score}`,
    `Accuracy by question type:\n${d.byType.map((t) => `- ${t.type}: ${t.correct}/${t.total}`).join("\n")}`,
    d.wrong.length ? `Wrong answers:\n${d.wrong.map((w) => `Q${w.n} [${w.type}] ${w.prompt}\n  student: ${w.yours || "(javob bermagan)"} | correct: ${w.correct}`).join("\n")}` : "No wrong answers.",
  ].join("\n\n");
  return streamText({ system: REVIEW_SYSTEM, messages: [{ role: "user", content: user }], effort: "low", maxTokens: 6000 });
}
