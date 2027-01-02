import { createClient } from "@supabase/supabase-js";
import { SUPABASE_KEY, SUPABASE_URL } from "@/lib/supabase-config";
import { calendar, liveCalendar } from "@/lib/schedule";
import { createHash } from "node:crypto";

import { z } from "zod";
import { allAreas, timedAreas } from "@/lib/personal";
const timing = z.object({
  start: z.number().int(),
  end: z.number().int().min(1).max(50000),
  minutes: z.union([z.literal(30), z.literal(60), z.literal(120)]),
  weekdays: z.array(z.number().int().min(0).max(6)).max(7),
  phases: z
    .array(z.object({ priority: z.array(z.enum(allAreas)).min(2).max(4) }))
    .length(3),
});
export async function GET(req: Request) {
  const params = new URL(req.url).searchParams;
  const link = params.get("link");
  let feed: string | null;
  if (link !== null) {
    if (!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(link))
      return new Response(null, { status: 404 });
    const db = createClient(SUPABASE_URL, SUPABASE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data, error } = await db.rpc("idrok_calendar_feed", { link });
    if (error) return new Response(null, { status: 503 });
    if (!data) return new Response(null, { status: 404 });
    const plan = timing.safeParse(data.plan).data;
    if (plan) {
      data.minutes = plan.minutes;
      data.duration = null;
      data.from = null;
      data.exam = new Date(plan.end * 86400000).toISOString().slice(0, 10);
    }
    feed = liveCalendar(
      data,
      createHash("sha256").update(link).digest("hex").slice(0, 24),
      Date.now(),
      plan
        ? (n) =>
            timedAreas(plan, n)
              .map((x) => x.area)
              .join(" + ")
        : undefined,
    );
  } else feed = calendar(params);
  if (!feed) return new Response("Noto‘g‘ri sana yoki vaqt", { status: 400 });
  return new Response(feed, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'inline; filename="idrok.ics"',
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}
