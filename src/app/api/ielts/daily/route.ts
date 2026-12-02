import { z } from "zod";
import { ieltsDaily } from "@/lib/ielts-daily";

// IELTS kunlik sinovi savollari (javobsiz). Kun brauzerdan keladi — o'quvchining o'z vaqt mintaqasidagi sana.
const Body = z.object({ day: z.string().regex(/^20\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/) });

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Noto'g'ri so'rov" }, { status: 400 });
  return Response.json(ieltsDaily(parsed.data.day), { headers: { "Cache-Control": "no-store" } });
}
