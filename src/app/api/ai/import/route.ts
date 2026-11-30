import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { aiGuard } from "@/lib/ai-guard";
import { errorResponse, generateJson } from "@/lib/ai";
import { PROMPTS, SCHEMAS, toListening, toReading, toSatQuestions, toSpeaking, toWriting } from "@/lib/pdf-import";
import { SUPABASE_KEY, SUPABASE_URL } from "@/lib/supabase-config";

// PDF yoki HTML fayldan testning bitta bo'lagini ajratib beradi (faqat adminlar uchun).
// PDF brauzerdan to'g'ridan-to'g'ri yopiq "imports" saqlash joyiga yuklanadi;
// bu yerda admin tokeni bilan o'qiladi va AI'ga beriladi.
export const maxDuration = 300;

const Body = z.object({
  /** PDF: "imports" saqlash joyidagi yo'l */
  path: z.string().regex(/^[a-z]+\/[0-9a-f-]{36}\.pdf$/).optional(),
  /** HTML: sahifaning manba matni (brauzerda tozalab yuboriladi) */
  html: z.string().min(50).max(600_000).optional(),
  what: z.enum(["reading", "listening", "writing", "speaking", "sat-rw", "sat-math"]),
  /** reading: passage raqami; listening: qism raqami; sat: modul raqami */
  index: z.number().int().min(1).max(4).default(1),
  /** sat: savollar oralig'i */
  from: z.number().int().min(1).max(60).default(1),
  to: z.number().int().min(1).max(60).default(10),
});
const ADMINS = ["super_admin", "ielts_admin", "sat_admin"];

export async function POST(req: Request) {
  const auth = req.headers.get("authorization") ?? "";
  const db = createClient(SUPABASE_URL, SUPABASE_KEY, { global: { headers: { Authorization: auth } }, auth: { persistSession: false, autoRefreshToken: false } });
  const { data: role } = await db.rpc("my_role");
  if (!ADMINS.includes(role as string)) return Response.json({ error: "Bu amal faqat administratorlar uchun." }, { status: 403 });
  const denied = await aiGuard(req);
  if (denied) return denied;
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Noto'g'ri so'rov" }, { status: 400 });
  const { path, html, what, index, from, to } = parsed.data;
  if (!path === !html) return Response.json({ error: "Noto'g'ri so'rov" }, { status: 400 });

  let media: { mime: string; data: string }[] | undefined;
  if (path) {
    const file = await db.storage.from("imports").download(path);
    if (file.error || !file.data) return Response.json({ error: "PDF faylni o'qib bo'lmadi. Qayta yuklab ko'ring." }, { status: 400 });
    media = [{ mime: "application/pdf", data: Buffer.from(await file.data.arrayBuffer()).toString("base64") }];
  }
  const ask = <T extends z.ZodType>(p: { system: string; user: string }, schema: T) =>
    generateJson({ system: p.system, user: html ? `${p.user}\n\nHTML source of the test page:\n<document>\n${html}\n</document>` : p.user, schema, effort: "low", maxTokens: 24000, media });

  try {
    if (what === "reading") {
      const r = await ask(PROMPTS.reading(index), SCHEMAS.reading);
      if (!r) return Response.json({ error: "AI bu qismni ajrata olmadi." }, { status: 422 });
      return Response.json(r.found && r.paragraphs.length ? { found: true, pieces: [toReading(r)] } : { found: false, pieces: [] });
    }
    if (what === "listening") {
      const r = await ask(PROMPTS.listening(index), SCHEMAS.listening);
      if (!r) return Response.json({ error: "AI bu qismni ajrata olmadi." }, { status: 422 });
      return Response.json(r.found && r.groups.length ? { found: true, pieces: [toListening(r)] } : { found: false, pieces: [] });
    }
    if (what === "writing") {
      const r = await ask(PROMPTS.writing(), SCHEMAS.writing);
      if (!r) return Response.json({ error: "AI bu qismni ajrata olmadi." }, { status: 422 });
      const pieces = toWriting(r);
      return Response.json({ found: pieces.length > 0, pieces });
    }
    if (what === "speaking") {
      const r = await ask(PROMPTS.speaking(), SCHEMAS.speaking);
      if (!r) return Response.json({ error: "AI bu qismni ajrata olmadi." }, { status: 422 });
      return Response.json(r.found && r.cue.trim() ? { found: true, pieces: [toSpeaking(r)] } : { found: false, pieces: [] });
    }
    const section = what === "sat-math" ? "math" : "rw";
    const r = await ask(PROMPTS.sat(section, index, from, to), SCHEMAS.sat);
    if (!r) return Response.json({ error: "AI bu qismni ajrata olmadi." }, { status: 422 });
    const questions = r.found ? toSatQuestions(r, section) : [];
    return Response.json({ found: questions.length > 0, questions, fromKey: r.answersFromKey });
  } catch (e) {
    return errorResponse(e);
  }
}
