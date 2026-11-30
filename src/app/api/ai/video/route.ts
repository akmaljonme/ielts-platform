import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { aiGuard } from "@/lib/ai-guard";
import { errorResponse, generateJson, streamText } from "@/lib/ai";
import type { MediaPart } from "@/lib/gemini";
import { VIDEO_LESSON_TASK, VIDEO_NOTES_TASK, VIDEO_QUIZ_TASK, VIDEO_TEACHER_SYSTEM } from "@/lib/prompts";
import { SUPABASE_KEY, SUPABASE_URL } from "@/lib/supabase-config";

// Video dars bo'yicha AI ustoz: konspekt, savol-javob va mini-test.
// Video ma'lumotlari o'quvchining o'z tokeni bilan o'qiladi — premium darsga
// ruxsati bo'lmasa, baza manbani bermaydi va AI ham ishlamaydi.
export const maxDuration = 120;

const Body = z.object({
  videoId: z.string().uuid(),
  mode: z.enum(["notes", "quiz", "chat", "lesson"]),
  messages: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().min(1).max(4000) })).max(20).optional(),
});
const Quiz = z.object({ questions: z.array(z.object({ q: z.string(), options: z.array(z.string()), answer: z.number(), why: z.string() })) });

const Lesson = z.object({ slides: z.array(z.object({ title: z.string(), points: z.array(z.string()), example: z.string(), say: z.string() })) });

const YOUTUBE = /^https:\/\/(www\.)?(youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)[\w-]{6,}/;

export async function POST(req: Request) {
  const denied = await aiGuard(req);
  if (denied) return denied;
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Noto'g'ri so'rov" }, { status: 400 });
  const { videoId, mode, messages } = parsed.data;

  const db = createClient(SUPABASE_URL, SUPABASE_KEY, { global: { headers: { Authorization: req.headers.get("authorization") ?? "" } }, auth: { persistSession: false, autoRefreshToken: false } });
  const [{ data: video }, { data: source }] = await Promise.all([
    db.from("videos").select("title,description,section,topic").eq("id", videoId).maybeSingle(),
    db.from("video_sources").select("url,notes").eq("video_id", videoId).maybeSingle(),
  ]);
  if (!video || !source) return Response.json({ error: "Bu dars siz uchun ochiq emas." }, { status: 403 });

  const url = (source.url as string | null) ?? "";
  const youtube = YOUTUBE.test(url);
  const media: MediaPart[] | undefined = youtube ? [{ fileUri: url.replace("/embed/", "/watch?v=") }] : undefined;
  const context = [
    `Lesson title: ${video.title}`,
    `Section: ${video.section}${video.topic ? ` · question type: ${video.topic}` : ""}`,
    video.description ? `Description: ${video.description}` : "",
    source.notes ? `Teacher's notes for this lesson:\n${source.notes}` : "",
    youtube ? "The video itself is attached." : "The video file is not attached; work from the title and notes.",
  ].filter(Boolean).join("\n");

  try {
    if (mode === "quiz") {
      const out = await generateJson({ system: VIDEO_TEACHER_SYSTEM, user: `${context}\n\n${VIDEO_QUIZ_TASK}`, schema: Quiz, effort: "low", maxTokens: 6000, media });
      const questions = (out?.questions ?? []).filter((q) => q.options.length === 4 && q.answer >= 0 && q.answer < 4).slice(0, 5);
      if (!questions.length) return Response.json({ error: "AI mini-test tuza olmadi. Qayta urinib ko'ring." }, { status: 422 });
      return Response.json({ questions });
    }
    if (mode === "lesson") {
      const out = await generateJson({ system: VIDEO_TEACHER_SYSTEM, user: `${context}\n\n${VIDEO_LESSON_TASK}`, schema: Lesson, effort: "low", maxTokens: 8000, media });
      const clean = (t: string) => t.replace(/\*\*|[#`$]/g, "").trim();
      const slides = (out?.slides ?? [])
        .map((sl) => ({ title: clean(sl.title), points: sl.points.map(clean).filter(Boolean).slice(0, 3), example: clean(sl.example), say: clean(sl.say) }))
        .filter((sl) => sl.title && sl.points.length)
        .slice(0, 8);
      if (slides.length < 3) return Response.json({ error: "AI dars tayyorlay olmadi. Qayta urinib ko'ring." }, { status: 422 });
      return Response.json({ slides });
    }
    if (mode === "notes")
      return streamText({ system: VIDEO_TEACHER_SYSTEM, messages: [{ role: "user", content: `${context}\n\n${VIDEO_NOTES_TASK}` }], effort: "low", maxTokens: 6000, media });
    if (!messages?.length || messages[messages.length - 1].role !== "user") return Response.json({ error: "Noto'g'ri so'rov" }, { status: 400 });
    const [first, ...rest] = messages;
    return streamText({
      system: `${VIDEO_TEACHER_SYSTEM}\n\n${context}`,
      messages: [{ role: first.role, content: first.content }, ...rest],
      effort: "low", maxTokens: 6000, media,
    });
  } catch (e) {
    return errorResponse(e);
  }
}
