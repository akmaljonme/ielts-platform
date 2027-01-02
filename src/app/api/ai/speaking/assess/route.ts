import { isComingSoon } from "@/lib/skill-access";
import { aiGuard } from "@/lib/ai-guard";
import { errorResponse, generateJson } from "@/lib/ai";
import type { MediaPart } from "@/lib/gemini";
import { SPEAKING_ANSWER_SYSTEM, SPEAKING_ASSESS_SYSTEM, SPEAKING_FINAL_SYSTEM } from "@/lib/prompts";
import { z } from "zod";

export const maxDuration = 120;

// Brauzer beradigan audio turlaridan Google'da qayd etilganlariga moslashtiramiz.
// Safari "audio/mp4" beradi — bu aslida M4A (AAC) konteyneri.
const GOOGLE_MIME: Record<string, string> = { "audio/mp4": "audio/m4a", "audio/x-m4a": "audio/m4a" };
const audioMime = (raw: string) => {
  const base = raw.split(";")[0].trim().toLowerCase();
  return GOOGLE_MIME[base] ?? (base || "audio/webm");
};

const Audio = z.object({
  label: z.string().max(200),
  question: z.string().max(1500),
  mime: z.string().max(60),
  audio: z.string().min(100).max(1_500_000),
});

// Bitta yozuvni baholash: kichik so'rov, tez javob qaytaradi.
const AnswerBody = Audio.extend({ mode: z.literal("answer") });
export const PerAnswer = z.object({
  transcript: z.string(),
  fluency: z.number(),
  lexical: z.number(),
  grammar: z.number(),
  pronunciation: z.number(),
  comment: z.string(),
});

// Yakuniy baho: transkriptlar asosida matn bilan (audio so'ralmaydi).
const OverallBody = z.object({
  mode: z.literal("overall"),
  title: z.string().max(200),
  answers: z
    .array(
      z.object({
        label: z.string().max(200),
        question: z.string().max(1500),
        transcript: z.string().max(8000),
        comment: z.string().max(3000),
        /** true — yozuvni AI tinglay olmadi (texnik xatolik), bahoga kiritilmaydi */
        failed: z.boolean().optional(),
        fluency: z.number(),
        lexical: z.number(),
        grammar: z.number(),
        pronunciation: z.number(),
      }),
    )
    .min(1)
    .max(20),
});

const LegacyBody = z.object({
  title: z.string().max(200),
  answers: z.array(Audio).min(1).max(20),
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
  if (isComingSoon("speaking")) return Response.json({error:"Tez orada"},{status:403});
  const denied = await aiGuard(req);
  if (denied) return denied;
  const raw: unknown = await req.json().catch(() => null);
  const mode = (raw as { mode?: unknown } | null)?.mode;

  try {
    if (mode === "answer") {
      const parsed = AnswerBody.safeParse(raw);
      if (!parsed.success) return Response.json({ error: "Yozuv noto'g'ri yoki juda katta." }, { status: 400 });
      const a = parsed.data;
      const out = await generateJson({
        system: SPEAKING_ANSWER_SYSTEM,
        user: `IELTS Speaking — one recorded answer.\n${a.label}\nQuestion: ${a.question}`,
        schema: PerAnswer,
        effort: "low",
        maxTokens: 4000,
        media: [
          { text: `${a.label}\nQuestion: ${a.question}` },
          { mime: audioMime(a.mime), data: a.audio },
        ],
      });
      if (!out) return Response.json({ error: "AI bu yozuvni baholay olmadi." }, { status: 502 });
      return Response.json(out);
    }

    if (mode === "overall") {
      const parsed = OverallBody.safeParse(raw);
      if (!parsed.success) return Response.json({ error: "So'rov noto'g'ri." }, { status: 400 });
      const { title, answers } = parsed.data;
      const text = answers
        .map((a, i) => {
          const said = a.failed ? "(not heard — technical failure, do not penalise this answer)" : a.transcript ? `"${a.transcript}"` : "(silence / no intelligible speech)";
          const bands = a.failed ? "—" : `fluency ${a.fluency}, lexical ${a.lexical}, grammar ${a.grammar}, pronunciation ${a.pronunciation}`;
          return `Answer ${i + 1} — ${a.label}\nQuestion: ${a.question}\nTranscript: ${said}\nIndicative bands: ${bands}\nNotes: ${a.comment || "—"}`;
        })
        .join("\n\n");
      const out = await generateJson({
        system: SPEAKING_FINAL_SYSTEM,
        user: `IELTS Speaking test: ${title}. ${answers.length} recorded answers:\n\n${text}`,
        schema: SpeakingAssessment,
        effort: "high",
        maxTokens: 16000,
      });
      if (!out) return Response.json({ error: "AI javoblarni baholay olmadi. Qayta urinib ko'ring." }, { status: 502 });
      return Response.json(out);
    }

    // Eski mijozlar uchun (keshda qolgan sahifa): hammasi bitta so'rovda.
    const parsed = LegacyBody.safeParse(raw);
    if (!parsed.success) return Response.json({ error: "Yozuvlar juda katta yoki so'rov noto'g'ri." }, { status: 400 });
    const { title, answers } = parsed.data;
    if (answers.reduce((n, a) => n + a.audio.length, 0) > 4_000_000)
      return Response.json({ error: "Yozuvlar hajmi juda katta. Javoblarni qisqaroq yozib ko'ring." }, { status: 413 });
    const media: MediaPart[] = answers.flatMap((a, i) => [
      { text: `Recording ${i + 1} — ${a.label}\nQuestion: ${a.question}` },
      { mime: audioMime(a.mime), data: a.audio },
    ]);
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
