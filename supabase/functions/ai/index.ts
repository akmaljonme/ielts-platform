import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

// AI vositachisi: hisobga kirgan o'quvchining so'rovini Gemini'ga uzatadi.
// Kalit Vault'da turadi va faqat shu funksiya (server roli) o'qiy oladi.
// Kirishni funksiyaning o'zi tekshiradi: bump_ai_usage() faqat haqiqiy
// foydalanuvchi tokeni bilan ishlaydi va kunlik limitni ham shu yerda sanaydi.
const BASE = "https://generativelanguage.googleapis.com/v1beta/models";
// Tartib tezlik bo'yicha: birinchisi javob bermasa yoki band bo'lsa, keyingisiga o'tiladi.
const MODELS = ["gemini-2.5-flash", "gemini-3.5-flash-lite", "gemini-flash-lite-latest", "gemini-3.5-flash", "gemini-flash-latest"];
const DEFAULT_DAILY_LIMIT = 60;

const json = (body: unknown, status: number) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return json({ error: "method" }, 405);
  const auth = req.headers.get("Authorization") ?? "";
  if (!auth.startsWith("Bearer ")) return json({ error: "auth" }, 401);

  const url = Deno.env.get("SUPABASE_URL")!;
  const anon = Deno.env.get("SUPABASE_ANON_KEY")!;
  const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

  const admin = createClient(url, service, { auth: { persistSession: false } });
  // Kunlik limit Super Admin panelidan o'zgartiriladi (app_settings.ai_daily_limit)
  const { data: setting } = await admin.from("app_settings").select("value").eq("key", "ai_daily_limit").maybeSingle();
  const limit = Number(setting?.value) > 0 ? Number(setting?.value) : DEFAULT_DAILY_LIMIT;

  const asUser = createClient(url, anon, { global: { headers: { Authorization: auth } }, auth: { persistSession: false } });
  const { data: used, error: usageError } = await asUser.rpc("bump_ai_usage");
  if (usageError) return json({ error: "auth" }, 401);
  if ((used as number) > limit) return json({ error: "limit", limit }, 429);

  const { data: key } = await admin.rpc("ai_provider_key");
  if (!key) return json({ error: "no_key" }, 503);

  let payload: { stream?: boolean; body?: unknown };
  try {
    payload = await req.json();
  } catch {
    return json({ error: "bad_request" }, 400);
  }
  const method = payload.stream ? "streamGenerateContent?alt=sse" : "generateContent";
  // Javob boshlanishini kutish chegarasi: oqimda sarlavhalar tez keladi,
  // oddiy so'rovda esa butun javob tayyor bo'lguncha kutiladi.
  const waitMs = payload.stream ? 12000 : 50000;

  let lastStatus = 504;
  let lastMessage = "timeout";
  for (const model of MODELS) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), waitMs);
    try {
      const res = await fetch(`${BASE}/${model}:${method}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key as string },
        body: JSON.stringify(payload.body),
        signal: ctrl.signal,
      });
      clearTimeout(timer);
      if (res.ok) {
        return new Response(res.body, {
          headers: { "Content-Type": res.headers.get("Content-Type") ?? "application/json", "Cache-Control": "no-store" },
        });
      }
      lastStatus = res.status;
      lastMessage = await res.json().then((j) => String(j?.error?.message ?? "")).catch(() => "");
      if (![400, 404, 429, 500, 503].includes(res.status)) break;
    } catch (_e) {
      clearTimeout(timer);
      lastStatus = 504;
      lastMessage = "timeout";
    }
  }
  return json({ error: "upstream", status: lastStatus, message: lastMessage.slice(0, 300) }, 502);
});
