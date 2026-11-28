import { aiClient } from "@/lib/ai";
import { geminiKey } from "@/lib/gemini";
import { connection } from "next/server";

// Sozlamani tekshirish uchun: kalit QIYMATLARI hech qachon qaytarilmaydi.
export async function GET() {
  // Build paytida emas, har so'rovda hisoblansin
  await connection();
  const provider = geminiKey() ? "gemini (server kaliti)" : aiClient() ? "anthropic" : "gemini (Supabase funksiyasi orqali)";
  return Response.json(
    { provider, environment: process.env.VERCEL_ENV ?? "local" },
    { headers: { "Cache-Control": "no-store" } },
  );
}
