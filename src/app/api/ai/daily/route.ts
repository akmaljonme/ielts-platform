import { z } from "zod";
import { aiGuard } from "@/lib/ai-guard";
import { errorResponse, generateJson } from "@/lib/ai";
import { DAILY_SYSTEM } from "@/lib/prompts";

// Kunlik yo'l-yo'riq: o'quvchining oxirgi natijalari va xatolari asosida bugungi reja.
const AREAS = { ielts: ["reading", "listening", "writing", "speaking", "vocab", "videos", "mock"], sat: ["sat-rw", "sat-math", "sat-mock", "vocab", "videos"] } as const;
const Body = z.object({
  exam: z.enum(["ielts", "sat"]),
  target: z.string().max(20),
  current: z.string().max(20),
  daysLeft: z.number().nullable(),
  byType: z.array(z.object({ type: z.string().max(60), correct: z.number(), total: z.number() })).max(24),
  recent: z.array(z.object({ title: z.string().max(160), result: z.string().max(60), daysAgo: z.number() })).max(12),
});
const Out = z.object({ headline: z.string(), why: z.string(), steps: z.array(z.object({ title: z.string(), detail: z.string(), area: z.string() })), tip: z.string() });

export async function POST(req: Request) {
  const denied = await aiGuard(req);
  if (denied) return denied;
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Noto'g'ri so'rov" }, { status: 400 });
  const d = parsed.data;
  const areas: readonly string[] = AREAS[d.exam];
  const user = [
    `Exam: ${d.exam === "sat" ? "Digital SAT" : "IELTS Academic"}. Current level: ${d.current || "unknown"}. Target: ${d.target}.${d.daysLeft !== null ? ` Days until exam: ${d.daysLeft}.` : ""}`,
    `Accuracy by question type (all time):\n${d.byType.map((t) => `- ${t.type}: ${t.correct}/${t.total}`).join("\n") || "(no data)"}`,
    `Recent work:\n${d.recent.map((r) => `- ${r.title}: ${r.result} (${r.daysAgo} days ago)`).join("\n") || "(none)"}`,
    `Allowed area keys: ${areas.join(", ")}`,
  ].join("\n\n");
  try {
    const out = await generateJson({ system: DAILY_SYSTEM, user, schema: Out, effort: "low", maxTokens: 3000 });
    if (!out || !out.steps.length) return Response.json({ error: "AI maslahat bera olmadi." }, { status: 422 });
    return Response.json({ ...out, steps: out.steps.slice(0, 3).map((s) => ({ ...s, area: areas.includes(s.area) ? s.area : areas[0] })) });
  } catch (e) {
    return errorResponse(e);
  }
}
