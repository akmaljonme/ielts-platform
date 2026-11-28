import "server-only";
import { createClient } from "@supabase/supabase-js";
import { aiConfigured, noKeyResponse } from "./ai";
import { SUPABASE_KEY, SUPABASE_URL } from "./supabase-config";

/** Bir o'quvchi kuniga nechta AI so'rov yubora oladi. */
const DAILY_LIMIT = Number(process.env.AI_DAILY_LIMIT) || 60;

/**
 * AI yo'llari uchun himoya: faqat hisobga kirgan o'quvchi, kunlik limit bilan.
 * Ruxsat bo'lsa null, aks holda tayyor xato javobini qaytaradi.
 */
export async function aiGuard(req: Request): Promise<Response | null> {
  if (!aiConfigured()) return noKeyResponse();
  const auth = req.headers.get("authorization");
  if (!auth?.startsWith("Bearer "))
    return Response.json({ error: "AI ustozdan foydalanish uchun hisobingizga kiring." }, { status: 401 });
  const db = createClient(SUPABASE_URL, SUPABASE_KEY, {
    global: { headers: { Authorization: auth } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await db.rpc("bump_ai_usage");
  if (error && /fetch failed|network/i.test(error.message))
    return Response.json({ error: "Hisob xizmati bilan bog'lanib bo'lmadi. Birozdan so'ng qayta urinib ko'ring." }, { status: 503 });
  if (error)
    return Response.json({ error: "Sessiya muddati tugagan. Hisobingizga qayta kiring." }, { status: 401 });
  if ((data as number) > DAILY_LIMIT)
    return Response.json({ error: `Bugungi AI limiti tugadi (${DAILY_LIMIT} ta so'rov). Ertaga davom eting.` }, { status: 429 });
  return null;
}
