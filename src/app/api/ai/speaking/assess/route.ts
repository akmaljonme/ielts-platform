import { aiGuard } from "@/lib/ai-guard";
import { errorResponse, generateJson } from "@/lib/ai";
import type { MediaPart } from "@/lib/gemini";
import { SPEAKING_ASSESS_SYSTEM } from "@/lib/prompts";
import { z } from "zod";

export const maxDuration = 120;

const Body = z.object({
  title: z.string().max(200),
  answers: z
    .array(z.object({ label: z.string().max(200), question: z.string().max(1500), mime: z.string().max(60), audio: z.string().min(100).max(1_500_000) }))
    .min(1)
    .max(14),
});

const Criterion = z.object({ band: z.number(), comment: z.string() });
export const SpeakingAssessment = z.object({
  overall: z.number(),
  criteria: z.object({ fluency: Criterion, lexical: Criterion, grammar: Criterion, pronunciation: Criterion }),
  answers: z.array(z.object({ transcript: z.string(), comment: z.string() })),
  summary: z.string(),
  improvements: z.array(z.string()),
});
export type SpeakingAssessmentT = z.infer<typeof SpeakingAssessment>;

export async function POST(req: Request) {
  const denied = await aiGuard(req);
  if (denied) return denied;
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Yozuvlar juda katta yoki so'rov noto'g'ri." }, { status: 400 });
  const { title, answers } = parsed.data;
  // Umumiy hajm chegarasi (base64): ~4 MB
  if (answers.reduce((n, a) => n + a.audio.length, 0) > 4_000_000)
    return Response.json({ error: "Yozuvlar hajmi juda katta. Javoblarni qisqaroq yozib ko'ring." }, { status: 413 });

  const media: MediaPart[] = answers.flatMap((a, i) => [
    { text: `Recording ${i + 1} — ${a.label}\nQuestion: ${a.question}` },
    // MediaRecorder "audio/webm;codecs=opus" kabi qiymat beradi — faqat asosiy turini olamiz
    { mime: a.mime.split(";")[0] || "audio/webm", data: a.audio },
  ]);
  try {
    const out = await generateJson({
      system: SPEAKING_ASSESS_SYSTEM,
      user: `IELTS Speaking test: ${title}. There are ${answers.length} recorded answers below.`,
      schema: SpeakingAssessment,
      effort: "high",
      maxTokens: 16000,
      media,
    });
    if (!out) return Response.json({ error: "AI javoblarni baholay olmadi. Qayta urinib ko'ring." }, { status: 502 });
    return Response.json(out);
  } catch (e) {
    return errorResponse(e);
  }
}
