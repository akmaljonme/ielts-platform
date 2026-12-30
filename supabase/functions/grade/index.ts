import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

// Xavfsiz tekshiruv: to'g'ri javoblar faqat shu yerda (server roli bilan) o'qiladi.
// O'quvchi javoblarini yuboradi -> har biri to'g'ri/noto'g'ri deb belgilanadi va shundan keyingina
// to'g'ri javob, izoh va dalil qaytariladi. Yakuniy topshirishda natija attempt_records'ga yoziladi.

const TEXT_TYPES = new Set([
  "sentence-completion",
  "summary-completion",
  "short-answer",
  "form-completion",
  "note-completion",
  "table-completion",
  "text",
]);
const KINDS = new Set([
  "reading-drill",
  "reading-passage",
  "reading-mock",
  "listening-drill",
  "listening-section",
  "listening-mock",
]);

// Funksiya brauzerdan to'g'ridan-to'g'ri chaqiriladi. Kirish cookie bilan emas, Authorization sarlavhasidagi
// token bilan tekshiriladi, shuning uchun har qanday manbaga ruxsat berish xavfsiz.
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Max-Age": "86400",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS, "Content-Type": "application/json", "Cache-Control": "no-store" },
  });

/** Javobni solishtirish uchun normallashtirish (saytdagi lib/scoring.ts bilan bir xil) */
const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/[“”"'‘’`]/g, "")
    .replace(/[.,;:!?]+$/g, "")
    .replace(/\s+/g, " ")
    .trim();

// Kalit yozuvi. a — to'g'ri javob(lar): matn (ustoz testlari) yoki ro'yxat (tayyor testlar).
// t — solishtirish usuli: savol turi nomi yoki "norm" (normallashtirib).
interface KeyItem {
  a: string | string[];
  t: string;
  ex?: string;
  ev?: string;
}

function alternatives(k: KeyItem): string[] {
  if (Array.isArray(k.a)) return k.a.map((x) => String(x).trim()).filter(Boolean);
  if (TEXT_TYPES.has(k.t))
    return k.a
      .split("/")
      .map((x) => x.trim())
      .filter(Boolean);
  return [k.a.trim()];
}

function correct(k: KeyItem, given: string): boolean {
  if (!given || !given.trim()) return false;
  const alts = alternatives(k);
  if (k.t === "norm" || TEXT_TYPES.has(k.t)) return alts.some((a) => norm(a) === norm(given));
  return alts[0] === given.trim();
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
  if (req.method !== "POST") return json({ error: "method" }, 405);
  const auth = req.headers.get("Authorization") ?? "";
  if (!auth.startsWith("Bearer ")) return json({ error: "auth" }, 401);

  const url = Deno.env.get("SUPABASE_URL")!;
  const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  const { data: who, error: authError } = await admin.auth.getUser(auth.slice(7));
  const uid = who?.user?.id;
  if (authError || !uid) return json({ error: "auth" }, 401);

  let payload: {
    items?: unknown;
    final?: Record<string, unknown>;
    skill?: unknown;
    notes?: Record<string, { thought: string; cause: string; rule: string }>;
  };
  try {
    const raw = await req.text();
    if (raw.length > 200_000) return json({ error: "too_large" }, 413);
    payload = JSON.parse(raw);
  } catch {
    return json({ error: "bad_request" }, 400);
  }
  if (!Array.isArray(payload.items) || payload.items.length === 0 || payload.items.length > 250)
    return json({ error: "bad_request" }, 400);
  const items = (payload.items as Record<string, unknown>[])
    .filter((x) => x && typeof x.ref === "string" && typeof x.k === "string")
    .map((x) => ({
      ref: (x.ref as string).slice(0, 80),
      k: (x.k as string).slice(0, 40),
      v: typeof x.v === "string" ? x.v.slice(0, 300) : "",
      type: typeof x.type === "string" && /^[a-z-]{1,50}$/.test(x.type) ? x.type : null,
      s: typeof x.s === "boolean" ? x.s : null,
      p: typeof x.p === "string" ? x.p.slice(0, 300) : "",
    }));
  if (payload.final?.mode !== "exam" && items.some((x) => x.v.trim() && x.s === null))
    return json({ error: "confidence" }, 400);
  if (items.some((x) => x.k.startsWith("_"))) return json({ error: "bad_request" }, 400);
  const refs = [...new Set(items.map((x) => x.ref))];
  if (!refs.length || refs.length > 12) return json({ error: "bad_request" }, 400);

  // Ustoz testi hali e'lon qilinmagan bo'lsa, uni faqat xodimlar tekshira oladi
  const customIds = refs.filter((r) => r.startsWith("custom:")).map((r) => r.slice(7));
  if (customIds.length) {
    const { data: tests } = await admin
      .from("custom_tests")
      .select("id,published")
      .eq("exam", "ielts")
      .in("id", customIds);
    if ((tests ?? []).some((t) => !t.published) || (tests ?? []).length !== customIds.length) {
      const { data: role } = await admin.from("user_roles").select("role").eq("user_id", uid).maybeSingle();
      if (!role) return json({ error: "forbidden" }, 403);
    }
  }

  const { data: keys, error: keyError } = await admin
    .from("answer_keys")
    .select("ref,items")
    .eq("exam", "ielts")
    .in("ref", refs);
  if (keyError) return json({ error: "server" }, 500);
  const byRef = new Map((keys ?? []).map((r) => [r.ref as string, r]));
  if (byRef.size !== refs.length) return json({ error: "no_key" }, 404);

  let score = 0;
  const results = items.map((it) => {
    const k = (byRef.get(it.ref)!.items as Record<string, KeyItem>)[it.k];
    if (!k) return { ref: it.ref, k: it.k, ok: false, a: [] as string[], ex: "", ev: "" };
    const ok = correct(k, it.v);
    if (ok) score++;
    return { ref: it.ref, k: it.k, ok, a: alternatives(k), ex: k.ex ?? "", ev: k.ev ?? "" };
  });

  const pending = results
    .map(({ ok }, i) => ({ i, ok }))
    .filter(({ i, ok }) => items[i].v.trim() && (!ok || items[i].s === false));
  const rank = (r: { i: number; ok: boolean }) => (r.ok ? 2 : items[r.i].s ? 0 : 1);
  pending.sort((a, b) => rank(a) - rank(b));
  const enough = (v: unknown) => typeof v === "string" && v.length <= 500 && v.trim().split(/\s+/).length >= 2;
  const needsReview = pending.some(({ i }) => {
    const n = payload.notes?.[i];
    return (
      !n ||
      !enough(n.thought) ||
      !enough(n.rule) ||
      !["vocabulary", "paraphrase", "misread", "trap", "time"].includes(n.cause)
    );
  });
  // Birinchi urinishmi: shu testlarning javoblari bu o'quvchiga avval ko'rsatilmaganmi
  const { count } = await admin
    .from("grade_log")
    .select("ref", { count: "exact", head: true })
    .eq("user_id", uid)
    .in("ref", refs);
  const firstTry = (count ?? 0) === 0;
  if (!pending.length || needsReview) await admin.from("grade_log").insert(refs.map((ref) => ({ user_id: uid, ref })));

  const f = payload.final;
  if (
    (!pending.length || needsReview) &&
    f &&
    typeof f === "object" &&
    typeof f.refId === "string" &&
    typeof f.kind === "string" &&
    KINDS.has(f.kind)
  ) {
    const { error: saveError } = await admin.from("attempt_records").insert({
      user_id: uid,
      exam: "ielts",
      ref_id: f.refId.slice(0, 120),
      kind: f.kind,
      title: typeof f.title === "string" ? f.title.slice(0, 160) : "",
      mode: f.mode === "exam" ? "exam" : "practice",
      score,
      total: items.length,
      duration_sec: Number.isFinite(Number(f.durationSec))
        ? Math.max(0, Math.min(Math.round(Number(f.durationSec)), 6 * 3600))
        : null,
      first_try: firstTry,
    });
    if (saveError) return json({ error: "attempt" }, 500);
  }
  if (needsReview) return json({ pending, score });
  const student = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: auth } },
  });
  // Xatolar daftari (faqat IELTS Reading/Listening): xato va "ishonchsiz to'g'ri" javoblar.
  // Tahlil saqlanmasa, dalil ochilmaydi.
  const skill = payload.skill;
  if (skill === "reading" || skill === "listening") {
    const saved = await Promise.all(
      items.map(async (it, i) => {
        const k = (byRef.get(it.ref)!.items as Record<string, KeyItem>)[it.k];
        if (!k || !it.v.trim()) return null;
        const recorded = await admin.rpc("record_mistake", {
          p_user: uid,
          p_ref: it.ref,
          p_k: it.k,
          p_skill: skill,
          p_qtype: it.type ?? k.t,
          p_given: it.v,
          p_sure: it.s,
          p_correct: results[i].ok,
          p_prompt: it.p,
        });
        const n = payload.notes?.[i];
        if (!recorded.data || !n) return recorded;
        return student.rpc("save_mistake_review", {
          p_id: recorded.data,
          p_thought: n.thought,
          p_cause: n.cause,
          p_rule: n.rule,
        });
      }),
    );
    const failed = saved.find((r) => r?.error);
    if (failed) return json({ error: "review" }, 500);
  }

  // Listening skripti: javoblar ochilgach beriladi ("_script" yozuvi — ro'yxat yoki matn)
  const scripts: Record<string, unknown> = {};
  for (const ref of refs) {
    const sc = (byRef.get(ref)!.items as Record<string, { lines?: unknown }>)._script;
    if (sc && sc.lines) scripts[ref] = sc.lines;
  }

  return json({ results, score, total: items.length, firstTry, scripts });
});
