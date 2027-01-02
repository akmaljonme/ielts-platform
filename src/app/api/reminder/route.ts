import { createClient } from "@supabase/supabase-js";
import { SUPABASE_URL, SUPABASE_KEY } from "@/lib/supabase-config";
import { z } from "zod";
const body = z.object({
  action: z.enum(["link", "sync", "news"]),
  clock: z
    .string()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/)
    .optional(),
  lesson: z.string().max(140).optional(),
  finished: z.boolean().optional(),
  days: z.number().int().nonnegative().optional(),
  run: z.number().int().nonnegative().optional(),
  levels: z
    .string()
    .regex(/^(?:[123]-[123])?$/)
    .optional(),
  news: z.string().trim().min(1).max(350).optional(),
  confirmed: z.boolean().optional(),
});
export async function POST(req: Request) {
  const target = process.env.REMINDER_WORKER_URL,
    secret = process.env.REMINDER_WORKER_SECRET;
  if (!target?.startsWith("https://") || !secret)
    return new Response(null, { status: 503 });
  const token = req.headers.get("authorization") ?? "";
  if (!token.startsWith("Bearer ")) return new Response(null, { status: 401 });
  const db = createClient(SUPABASE_URL, SUPABASE_KEY, {
    global: { headers: { Authorization: token } },
    auth: { persistSession: false },
  });
  const {
    data: { user },
  } = await db.auth.getUser(token.slice(7));
  if (!user) return new Response(null, { status: 401 });
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return new Response(null, { status: 400 });
  const v = parsed.data;
  if (
    v.action !== "news" &&
    (!v.lesson ||
      v.finished === undefined ||
      v.days === undefined ||
      (v.action === "link" && !v.clock))
  )
    return new Response(null, { status: 400 });
  if (v.action === "news") {
    const { data } = await db.rpc("my_role");
    if (
      !v.confirmed ||
      !v.news ||
      !["ielts_admin", "super_admin"].includes(data)
    )
      return new Response(null, { status: 403 });
  }
  try {
    const result = await fetch(target, {
      method: "POST",
      redirect: "error",
      signal: AbortSignal.timeout(5000),
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + secret,
      },
      body: JSON.stringify({ ...v, uid: user.id }),
    });
    if (result.ok)
      return Response.json(await result.json(), {
        headers: { "Cache-Control": "no-store" },
      });
  } catch {}
  return new Response(null, { status: 502 });
}
