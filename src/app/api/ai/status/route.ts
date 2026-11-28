import { aiConfigured } from "@/lib/ai";
import { geminiKey } from "@/lib/gemini";
import { connection } from "next/server";

// Sozlamani tekshirish uchun: kalit QIYMATLARI hech qachon qaytarilmaydi,
// faqat AI ga aloqador o'zgaruvchilarning nomlari va muhit turi.
export async function GET() {
  // Build paytida emas, har so'rovda hisoblansin
  await connection();
  const names = Object.keys(process.env).filter((n) => /gemini|google|anthropic|^ai_/i.test(n));
  return Response.json(
    {
      configured: aiConfigured(),
      provider: geminiKey() ? "gemini" : aiConfigured() ? "anthropic" : null,
      environment: process.env.VERCEL_ENV ?? "local",
      variables: names.map((n) => ({ name: n, empty: !process.env[n]?.trim() })),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
