import { isComingSoon } from "@/lib/skill-access";
import { aiGuard } from "@/lib/ai-guard";
import { errorResponse, generateJson } from "@/lib/ai";
import { WRITING_ASSESS_SYSTEM } from "@/lib/prompts";
import { z } from "zod";

export const maxDuration = 120;

const Body = z.object({
  task: z.union([z.literal(1), z.literal(2)]),
  prompt: z.string().max(4000),
  visual: z.string().max(6000).optional(), // Task 1 grafik ma'lumoti matn ko'rinishida
  essay: z.string().min(20).max(8000),
});

const Criterion = z.object({ band: z.number(), comment: z.string() });
export const Assessment = z.object({
  overall: z.number(),
  criteria: z.object({
    task: Criterion,
    coherence: Criterion,
    lexical: Criterion,
    grammar: Criterion,
  }),
  summary: z.string(),
  strengths: z.array(z.string()),
  improvements: z.array(z.string()),
  errors: z.array(
    z.object({
      original: z.string(),
      correction: z.string(),
      category: z.enum(["grammar", "vocabulary", "spelling", "punctuation", "coherence", "task"]),
      explanation: z.string(),
    }),
  ),
});
export type AssessmentT = z.infer<typeof Assessment>;

export async function POST(req: Request) {
  if (isComingSoon("writing")) return Response.json({error:"Tez orada"},{status:403});
  const denied = await aiGuard(req);
  if (denied) return denied;
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Esse juda qisqa yoki so'rov noto'g'ri." }, { status: 400 });
  const b = parsed.data;
  const words = b.essay.trim().split(/\s+/).length;
  try {
    const out = await generateJson({
      system: WRITING_ASSESS_SYSTEM,
      user: `IELTS Academic Writing Task ${b.task}\n\n<prompt>\n${b.prompt}\n</prompt>\n${
        b.visual ? `\n<visual_data>\n${b.visual}\n</visual_data>\n` : ""
      }\n<essay word_count="${words}">\n${b.essay}\n</essay>`,
      schema: Assessment,
      effort: "high",
      maxTokens: 32000,
    });
    if (!out) return Response.json({ error: "AI javobini o'qib bo'lmadi, qayta urinib ko'ring." }, { status: 502 });
    return Response.json(out);
  } catch (e) {
    return errorResponse(e);
  }
}
