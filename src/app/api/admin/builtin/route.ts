import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { builtInTests } from "@/lib/builtin-list";
import { copyBuiltIn } from "@/lib/decompile";
import { SUPABASE_KEY, SUPABASE_URL } from "@/lib/supabase-config";

// Tayyor testlar ro'yxati va (tahrirlash uchun) javobli to'liq nusxasi — faqat adminlar uchun.
// Javoblar shu yerda, serverda turadi: brauzer kodiga kiritilmaydi.
const Body = z.union([z.object({ exam: z.enum(["ielts", "sat"]) }), z.object({ ref: z.string().min(1).max(120) })]);
const ADMINS = ["super_admin", "ielts_admin", "sat_admin"];

export async function POST(req: Request) {
  const auth = req.headers.get("authorization") ?? "";
  const db = createClient(SUPABASE_URL, SUPABASE_KEY, { global: { headers: { Authorization: auth } }, auth: { persistSession: false, autoRefreshToken: false } });
  const { data: role } = await db.rpc("my_role");
  if (!ADMINS.includes(role as string)) return Response.json({ error: "Bu amal faqat administratorlar uchun." }, { status: 403 });
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Noto'g'ri so'rov" }, { status: 400 });
  if ("exam" in parsed.data) return Response.json({ tests: builtInTests(parsed.data.exam) }, { headers: { "Cache-Control": "no-store" } });
  const copy = copyBuiltIn(parsed.data.ref);
  if (!copy) return Response.json({ error: "Bu testni tahrirlab bo'lmaydi." }, { status: 404 });
  return Response.json({ copy }, { headers: { "Cache-Control": "no-store" } });
}
