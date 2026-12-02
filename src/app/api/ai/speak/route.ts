import { z } from "zod";
import { SUPABASE_KEY, SUPABASE_URL } from "@/lib/supabase-config";

// AI Instructor qahramonining ovozi: matnni nutqqa aylantiradi (Supabase "ai" funksiyasi orqali).
// Kirish va kunlik limitni funksiyaning o'zi tekshiradi; ovoz va ohang ham o'sha yerda belgilangan.
export const maxDuration = 60;
const Body = z.object({ persona: z.enum(["mafia", "professor"]), text: z.string().min(1).max(1400) });

export async function POST(req: Request) {
  const auth = req.headers.get("authorization");
  if (!auth?.startsWith("Bearer ")) return Response.json({ error: "auth" }, { status: 401 });
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "bad_request" }, { status: 400 });
  const res = await fetch(`${SUPABASE_URL}/functions/v1/ai`, {
    method: "POST",
    headers: { "Content-Type": "application/json", apikey: SUPABASE_KEY, Authorization: auth },
    body: JSON.stringify({ tts: parsed.data }),
  }).catch(() => null);
  if (!res) return Response.json({ error: "network" }, { status: 503 });
  const j = (await res.json().catch(() => ({}))) as { audio?: string; mime?: string; error?: string };
  if (!res.ok || !j.audio) return Response.json({ error: j.error ?? "upstream" }, { status: res.ok ? 502 : res.status });
  return Response.json({ audio: j.audio, mime: j.mime }, { headers: { "Cache-Control": "no-store" } });
}
