import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

// Xavfsiz tekshiruv: to'g'ri javoblar faqat shu yerda (server roli bilan) o'qiladi.
// O'quvchi javoblarini yuboradi -> har biri to'g'ri/noto'g'ri deb belgilanadi va shundan keyingina
// to'g'ri javob, izoh va dalil qaytariladi. Yakuniy topshirishda natija attempt_records'ga yoziladi.

const TEXT_TYPES = new Set(["sentence-completion", "summary-completion", "short-answer", "form-completion", "note-completion", "table-completion", "text"]);
const KINDS = new Set(["reading-drill", "reading-passage", "reading-mock", "listening-drill", "listening-section", "listening-mock", "sat-drill", "sat-module", "sat-mock"]);

// Funksiya brauzerdan to'g'ridan-to'g'ri chaqiriladi. Kirish cookie bilan emas, Authorization sarlavhasidagi
// token bilan tekshiriladi, shuning uchun har qanday manbaga ruxsat berish xavfsiz.
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Max-Age": "86400",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json", "Cache-Control": "no-store" } });

/** Javobni solishtirish uchun normallashtirish (saytdagi lib/scoring.ts bilan bir xil) */
const norm = (s: string) =>
  s.toLowerCase().replace(/[“”"'‘’`]/g, "").replace(/[.,;:!?]+$/g, "").replace(/\s+/g, " ").trim();

// Kalit yozuvi. a — to'g'ri javob(lar): matn (ustoz testlari) yoki ro'yxat (tayyor testlar).
// t — solishtirish usuli: savol turi nomi, "norm" (normallashtirib), "sat-choice", "sat-text".
interface KeyItem { a: string | string[]; t: string; ex?: string; ev?: string }

function alternatives(k: KeyItem): string[] {
  if (Array.isArray(k.a)) return k.a.map((x) => String(x).trim()).filter(Boolean);
  if (k.t === "sat-text") return k.a.split("|").map((x) => x.trim()).filter(Boolean);
  if (TEXT_TYPES.has(k.t)) return k.a.split("/").map((x) => x.trim()).filter(Boolean);
  return [k.a.trim()];
}

/** "3/4", "0.75", ".75", "-1.5" kabi yozuvni songa aylantiradi (saytdagi lib/sat.ts bilan bir xil) */
function toNumber(s: string): number | null {
  const t = s.trim().replace(/\s+/g, "").replace(",", ".");
  if (/^-?\d*\.?\d+$/.test(t)) return Number(t);
  const m = t.match(/^(-?\d+)\/(\d+)$/);
  if (m && Number(m[2]) !== 0) return Number(m[1]) / Number(m[2]);
  return null;
}

function correct(k: KeyItem, given: string): boolean {
  if (!given || !given.trim()) return false;
  const alts = alternatives(k);
  if (k.t === "sat-choice") return alts.includes(given);
  if (k.t === "sat-text") {
    const g = given.trim().toLowerCase().replace(/\s+/g, "");
    if (alts.some((a) => a.toLowerCase().replace(/\s+/g, "") === g)) return true;
    // SAT kasr va o'nli yozuvni teng qabul qiladi (4 xonagacha yaxlitlash bilan)
    const gn = toNumber(given);
    if (gn === null) return false;
    return alts.some((a) => {
      const an = toNumber(a);
      if (an === null) return false;
      return Math.abs(an - gn) <= (Number.isInteger(an) ? 1e-9 : 6e-4);
    });
  }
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

  let payload: { items?: unknown; final?: Record<string, unknown>; skill?: unknown };
  try {
    const raw = await req.text();
    if (raw.length > 200_000) return json({ error: "too_large" }, 413);
    payload = JSON.parse(raw);
  } catch {
    return json({ error: "bad_request" }, 400);
  }
  if (!Array.isArray(payload.items) || payload.items.length === 0 || payload.items.length > 250) return json({ error: "bad_request" }, 400);
  const items = (payload.items as Record<string, unknown>[])
    .filter((x) => x && typeof x.ref === "string" && typeof x.k === "string")
    .map((x) => ({ ref: (x.ref as string).slice(0, 80), k: (x.k as string).slice(0, 40), v: typeof x.v === "string" ? x.v.slice(0, 300) : "",
      s: typeof x.s === "boolean" ? x.s : null, p: typeof x.p === "string" ? x.p.slice(0, 300) : "" }));
  if (items.some((x) => x.k.startsWith("_"))) return json({ error: "bad_request" }, 400);
  const refs = [...new Set(items.map((x) => x.ref))];
  if (!refs.length || refs.length > 12) return json({ error: "bad_request" }, 400);

  // Ustoz testi hali e'lon qilinmagan bo'lsa, uni faqat xodimlar tekshira oladi
  const customIds = refs.filter((r) => r.startsWith("custom:")).map((r) => r.slice(7));
  // SAT bo'limi (rw | math) — ballni bo'limlar bo'yicha hisoblash uchun
  const sectionOf = new Map<string, string>();
  if (customIds.length) {
    const { data: tests } = await admin.from("custom_tests").select("id,published,kind").in("id", customIds);
    for (const t of tests ?? []) if (t.kind === "sat-rw" || t.kind === "sat-math") sectionOf.set(`custom:${t.id}`, t.kind === "sat-math" ? "math" : "rw");
    if ((tests ?? []).some((t) => !t.published) || (tests ?? []).length !== customIds.length) {
      const { data: role } = await admin.from("user_roles").select("role").eq("user_id", uid).maybeSingle();
      if (!role) return json({ error: "forbidden" }, 403);
    }
  }

  const { data: keys, error: keyError } = await admin.from("answer_keys").select("ref,exam,items").in("ref", refs);
  if (keyError) return json({ error: "server" }, 500);
  const byRef = new Map((keys ?? []).map((r) => [r.ref as string, r]));
  if (byRef.size !== refs.length) return json({ error: "no_key" }, 404);

  for (const [ref, row] of byRef) {
    const sec = (row.items as Record<string, { section?: unknown }>)._meta?.section;
    if (sec === "rw" || sec === "math") sectionOf.set(ref, sec);
  }
  const sec: Record<string, { c: number; t: number }> = { rw: { c: 0, t: 0 }, math: { c: 0, t: 0 } };

  let score = 0;
  const results = items.map((it) => {
    const k = (byRef.get(it.ref)!.items as Record<string, KeyItem>)[it.k];
    const s = sec[sectionOf.get(it.ref) ?? ""];
    if (s) s.t++;
    if (!k) return { ref: it.ref, k: it.k, ok: false, a: [] as string[], ex: "", ev: "" };
    const ok = correct(k, it.v);
    if (ok) score++;
    if (ok && s) s.c++;
    return { ref: it.ref, k: it.k, ok, a: alternatives(k), ex: k.ex ?? "", ev: k.ev ?? "" };
  });

  // Xatolar daftari (faqat IELTS Reading/Listening): xato va "ishonchsiz to'g'ri" javoblar.
  // Yozib bo'lmasa ham tekshiruv natijasi o'quvchiga qaytariladi.
  const skill = payload.skill;
  if (skill === "reading" || skill === "listening") {
    const saved = await Promise.all(items.map((it, i) => {
      const k = (byRef.get(it.ref)!.items as Record<string, KeyItem>)[it.k];
      if (!k || !it.v.trim()) return null;
      return admin.rpc("record_mistake", { p_user: uid, p_ref: it.ref, p_k: it.k, p_skill: skill, p_qtype: k.t, p_given: it.v, p_sure: it.s, p_correct: results[i].ok, p_prompt: it.p });
    }));
    const failed = saved.find((r) => r?.error);
    if (failed) console.error("record_mistake", failed.error?.message);
  }

  // Birinchi urinishmi: shu testlarning javoblari bu o'quvchiga avval ko'rsatilmaganmi
  const { count } = await admin.from("grade_log").select("ref", { count: "exact", head: true }).eq("user_id", uid).in("ref", refs);
  const firstTry = (count ?? 0) === 0;
  await admin.from("grade_log").insert(refs.map((ref) => ({ user_id: uid, ref })));

  // Listening skripti: javoblar ochilgach beriladi ("_script" yozuvi — ro'yxat yoki matn)
  const scripts: Record<string, unknown> = {};
  for (const ref of refs) {
    const sc = (byRef.get(ref)!.items as Record<string, { lines?: unknown }>)._script;
    if (sc && sc.lines) scripts[ref] = sc.lines;
  }

  // SAT balli (saytdagi lib/sat.ts bilan bir xil chiziqli taxmin): bo'lim 200–800, umumiy — ikkalasining yig'indisi
  const sectionScore = (c: number, t: number) => Math.round((200 + (600 * c) / t) / 10) * 10;
  const rw = sec.rw.t ? sectionScore(sec.rw.c, sec.rw.t) : undefined;
  const math = sec.math.t ? sectionScore(sec.math.c, sec.math.t) : undefined;
  const satScore = rw === undefined && math === undefined ? null : (rw ?? 0) + (math ?? 0);

  const f = payload.final;
  if (f && typeof f === "object" && typeof f.refId === "string" && typeof f.kind === "string" && KINDS.has(f.kind)) {
    await admin.from("attempt_records").insert({
      user_id: uid,
      exam: (byRef.get(refs[0])!.exam as string) ?? "ielts",
      ref_id: f.refId.slice(0, 120),
      kind: f.kind,
      title: typeof f.title === "string" ? f.title.slice(0, 160) : "",
      mode: f.mode === "exam" ? "exam" : "practice",
      score,
      total: items.length,
      duration_sec: Number.isFinite(Number(f.durationSec)) ? Math.max(0, Math.min(Math.round(Number(f.durationSec)), 6 * 3600)) : null,
      first_try: firstTry,
      sat_score: satScore,
      sections: satScore === null ? null : { rw: rw ?? null, math: math ?? null },
    });
  }
  return json({ results, score, total: items.length, firstTry, scripts });
});
