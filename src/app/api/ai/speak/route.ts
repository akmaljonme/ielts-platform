import { z } from "zod";
import { SUPABASE_KEY, SUPABASE_URL } from "@/lib/supabase-config";

// AI Instructor qahramonining ovozi: matn bo'lagini nutqqa aylantiradi (Supabase "ai" funksiyasi orqali).
// Kirish va limitni funksiyaning o'zi tekshiradi; ovoz va ohang ham o'sha yerda belgilangan.
// `head` — javobning birinchi bo'lagi (kunlik limitdan faqat shu sanaladi).
export const maxDuration = 60;
const Body = z.object({ persona: z.enum(["mafia", "professor"]), text: z.string().min(1).max(700), head: z.boolean().optional() });

export async function POST(req: Request) {
  const auth = req.headers.get("authorization");
  if (!auth?.startsWith("Bearer ")) return Response.json({ error: "auth" }, { status: 401 });
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "bad_request" }, { status: 400 });
  const res = await fetch(`${SUPABASE_URL}/functions/v1/ai`, {
    method: "POST",
    headers: { "Content-Type": "application/json", apikey: SUPABASE_KEY, Authorization: auth },
    body: JSON.stringify({ tts: { ...parsed.data, head: parsed.data.head === true } }),
  }).catch(() => null);
  if (!res) return Response.json({ error: "network" }, { status: 503 });
  if (!res.ok || !res.body) {
    const j = (await res.json().catch(() => ({}))) as { error?: string; status?: number };
    // Ovoz xizmatining daqiqalik cheklovi ("rate") — brauzer biroz kutib qayta urinadi; kunlik limit ("limit") — yo'q
    if (j.error === "upstream" && j.status === 429) return Response.json({ error: "rate" }, { status: 429 });
    return Response.json({ error: j.error ?? "upstream" }, { status: res.ok ? 502 : res.status });
  }
  // Funksiya javobi o'zgarishsiz uzatiladi: Gemini — SSE ichida, Azure — xom PCM. X-Voice-Mode: fast | slow
  return new Response(res.body, { headers: { "Content-Type": res.headers.get("content-type") ?? "text/event-stream", "X-Voice-Mode": res.headers.get("x-voice-mode") ?? "slow", "Cache-Control": "no-store" } });
}
