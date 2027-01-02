import { calendar } from "@/lib/schedule";
export function GET(req: Request) {
  const feed = calendar(new URL(req.url).searchParams);
  if (!feed) return new Response("Noto‘g‘ri sana yoki vaqt", { status: 400 });
  return new Response(feed, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'inline; filename="idrok.ics"',
    },
  });
}
