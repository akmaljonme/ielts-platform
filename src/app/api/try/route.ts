import katex from "katex";
import { z } from "zod";
import { tryIelts, trySat } from "@/lib/try-items";

// Bosh sahifadagi namuna savolning to'g'ri javobi va izohi. Tashrif buyuruvchi variant tanlagandan keyingina so'raladi,
// shuning uchun javob sahifa kodida turmaydi. Hisob talab qilinmaydi (bosh sahifa hammaga ochiq).
const Body = z.object({ key: z.enum(["ielts", "sat"]) });

export type TryPart = { t: "text"; v: string } | { t: "math"; html: string };
/** Matndagi $...$ ifodalarni serverda KaTeX bilan chizadi (brauzerga katta kutubxona yuklanmasin) */
const render = (s: string): TryPart[] =>
  s.split(/(\$[^$]+\$)/g).filter(Boolean).map((p) =>
    p.startsWith("$") && p.endsWith("$") && p.length > 2 ? { t: "math", html: katex.renderToString(p.slice(1, -1), { throwOnError: false, output: "html" }) } : { t: "text", v: p },
  );

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Noto'g'ri so'rov" }, { status: 400 });
  const it = parsed.data.key === "ielts" ? tryIelts() : trySat();
  if (!it) return Response.json({ error: "Savol topilmadi" }, { status: 404 });
  return Response.json({ answer: it.q.answer[0], explanation: render(it.q.explanation) }, { headers: { "Cache-Control": "no-store" } });
}
