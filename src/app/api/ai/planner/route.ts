import { z } from "zod";
import { aiGuard } from "@/lib/ai-guard";
import { generateJson, errorResponse } from "@/lib/ai";
import { areas } from "@/lib/personal";
const band = z.number().min(0).max(9).multipleOf(0.5);
const body = z.object({
  bands: z.array(band).length(4),
  target: band.min(1),
  days: z.number().int().positive().max(3653),
  minutes: z.union([z.literal(30), z.literal(60), z.literal(120)]),
  sessions: z.number().int().positive().max(3653),
});
const out = z.object({
  phases: z.array(
    z.object({
      title: z.string(),
      priority: z.array(z.enum(areas)),
      tasks: z.object({
        Reading: z.string(),
        Listening: z.string(),
        Writing: z.string(),
        Speaking: z.string(),
      }),
    }),
  ),
});
export async function POST(req: Request) {
  const denied = await aiGuard(req);
  if (denied) return denied;
  const data = body.safeParse(await req.json().catch(() => null));
  if (!data.success)
    return Response.json(
      { error: "Reja parametrlarini tekshiring." },
      { status: 400 },
    );
  try {
    const result = await generateJson({
      system:
        "IELTS Academic murabbiysisiz. O‘zbek tilida aynan uch bosqich tuzing: asoslar, vaqt bilan mashq, imtihon oldidan mustahkamlash. Har bosqichda title qisqa bo‘lsin. priority ichida Reading, Listening, Writing, Speaking har biri bir martadan, zaruriyat tartibida kelsin. Eng katta ball farqiga ko‘proq e’tibor bering. Har bir skill uchun tasks ichida maqsadga mos, aniq o‘lchanadigan bitta topshiriq yozing. Har mashq 30 daqiqa, 120 daqiqalik kunda 60 daqiqa. Qisqa muddatda eng muhim ishlarni tanlang. Ball kafolatlamang.",
      user: JSON.stringify({ ...data.data, order: areas }),
      schema: out,
      effort: "low",
      maxTokens: 3000,
    });
    if (
      !result ||
      result.phases.length !== 3 ||
      result.phases.some(
        (p) =>
          p.priority.length !== 4 ||
          new Set(p.priority).size !== 4 ||
          !p.title.trim() ||
          Object.values(p.tasks).some((t) => !t.trim()),
      )
    )
      return Response.json(
        { error: "Reja to‘liq tuzilmadi." },
        { status: 422 },
      );
    return Response.json(result);
  } catch (e) {
    return errorResponse(e);
  }
}
