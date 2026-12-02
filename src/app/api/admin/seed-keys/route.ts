import { createClient } from "@supabase/supabase-js";
import { builtInKeys } from "@/lib/secure-content";
import { SUPABASE_KEY, SUPABASE_URL } from "@/lib/supabase-config";

// Tayyor testlarning javob kalitlarini bazaga qayta yozadi (kod ichidagi testlar o'zgartirilgach kerak bo'ladi).
// Ruxsatni baza funksiyasining o'zi tekshiradi: super admin — hammasi, imtihon admini — faqat o'z imtihoni.
export async function POST(req: Request) {
  const auth = req.headers.get("authorization") ?? "";
  const db = createClient(SUPABASE_URL, SUPABASE_KEY, { global: { headers: { Authorization: auth } }, auth: { persistSession: false, autoRefreshToken: false } });
  const { data: role } = await db.rpc("my_role");
  const exams = role === "super_admin" ? ["ielts", "sat"] : role === "ielts_admin" ? ["ielts"] : role === "sat_admin" ? ["sat"] : [];
  if (!exams.length) return Response.json({ error: "Bu amal faqat administratorlar uchun." }, { status: 403 });
  const rows = builtInKeys().filter((r) => exams.includes(r.exam));
  const { data, error } = await db.rpc("seed_builtin_keys", { rows });
  if (error) return Response.json({ error: "Kalitlarni yozib bo'lmadi. Qayta urinib ko'ring." }, { status: 500 });
  return Response.json({ count: data as number }, { headers: { "Cache-Control": "no-store" } });
}
