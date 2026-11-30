"use client";
import { useEffect, useState } from "react";
import { supabase, useUser } from "./account";

/** Pro sotib olish uchun yoziladigan Telegram admin */
export const PRO_TELEGRAM = "f_samigullayev";

export interface ProPlan {
  id: string;
  months: number;
  title: string;
  /** Admin yozgan narx matni ("--" — hali belgilanmagan) */
  price: string;
  note: string | null;
  perks: string[];
  popular: boolean;
  position: number;
}

export const hasPrice = (p: ProPlan) => Boolean(p.price.trim()) && p.price.trim() !== "--";

/** Adminga yuboriladigan tayyor xabar: tarif, muddat, narx, ID va kim ekani */
export function proMessage(o: { no: number | null; plan?: ProPlan | null; course?: string; name?: string; email?: string | null }) {
  const lines = ["Assalomu alaykum! BandUp platformasida Pro obunani yoqtirmoqchiman.", ""];
  if (o.course) lines.push(`Kurs: ${o.course}`);
  if (o.plan) {
    lines.push(`Tarif: ${o.plan.title} (${o.plan.months} oy)`);
    lines.push(`Narx: ${hasPrice(o.plan) ? o.plan.price : "hali e'lon qilinmagan"}`);
  }
  if (o.no) lines.push(`ID raqamim: ${o.no}`);
  if (o.name?.trim()) lines.push(`Ism: ${o.name.trim()}`);
  if (o.email) lines.push(`Email: ${o.email}`);
  return lines.join("\n");
}
export const proLink = (text: string) => `https://t.me/${PRO_TELEGRAM}?text=${encodeURIComponent(text)}`;

/**
 * So'rov kartasi (rasm): tarif, narx va ID yozilgan 1080x1080 PNG. Telegramda matn bilan
 * birga yuboriladi — admin bir qarashda kim, qaysi tarif va qaysi ID ekanini ko'radi.
 */
export async function proCard(o: { no: number | null; plan: ProPlan; course: string; name?: string }): Promise<Blob | null> {
  const c = document.createElement("canvas");
  c.width = c.height = 1080;
  const g = c.getContext("2d");
  if (!g) return null;
  const font = getComputedStyle(document.body).fontFamily || "sans-serif";
  await document.fonts?.ready;
  const text = (t: string, x: number, y: number, size: number, color: string, weight = 800, max = 920) => {
    g.font = `${weight} ${size}px ${font}`;
    g.fillStyle = color;
    let s = t;
    while (g.measureText(s).width > max && s.length > 4) s = s.slice(0, -2);
    g.fillText(s === t ? t : `${s.trimEnd()}…`, x, y);
  };
  const box = (x: number, y: number, w: number, h: number, r: number, color: string) => {
    g.fillStyle = color;
    g.beginPath();
    g.roundRect(x, y, w, h, r);
    g.fill();
  };
  g.fillStyle = "#f5f0e8";
  g.fillRect(0, 0, 1080, 1080);
  box(50, 50, 980, 980, 64, "#22292b");
  text("Band", 110, 170, 64, "#ffffff", 900);
  const bw = g.measureText("Band").width;
  text("Up", 110 + bw, 170, 64, "#ff5d47", 900);
  box(760, 112, 210, 78, 39, "#f5b800");
  text("PRO", 820, 166, 44, "#22292b", 900);
  text(`PRO OBUNA SO'ROVI · ${o.course.toUpperCase()}`, 110, 290, 30, "rgba(255,255,255,0.55)", 800);
  text(o.plan.title, 110, 410, 120, "#ffffff", 900);
  text(`${o.course} kursi · ${o.plan.months} oy`, 110, 470, 40, "rgba(255,255,255,0.6)", 700);
  box(110, 530, 860, 150, 36, "rgba(255,255,255,0.08)");
  text("NARX", 150, 588, 26, "rgba(255,255,255,0.55)", 800);
  text(hasPrice(o.plan) ? o.plan.price : "hali e'lon qilinmagan", 150, 650, 56, "#f5b800", 900, 780);
  box(110, 710, 860, 190, 36, "#f5b800");
  text("ID RAQAM", 150, 772, 26, "rgba(34,41,43,0.65)", 800);
  text(String(o.no ?? "—"), 150, 868, 100, "#22292b", 900);
  if (o.name?.trim()) text(o.name.trim(), 110, 965, 36, "#ffffff", 800, 560);
  text(new Date().toLocaleDateString("ru-RU"), 760, 965, 32, "rgba(255,255,255,0.55)", 700);
  return new Promise((resolve) => c.toBlob((b) => resolve(b), "image/png"));
}

/** Pro tariflari (admin sozlaydi). Yuklanmaguncha null. */
export function usePlans(): ProPlan[] | null {
  const [plans, setPlans] = useState<ProPlan[] | null>(null);
  useEffect(() => {
    let on = true;
    void supabase()
      .from("pro_plans")
      .select("*")
      .order("position")
      .then(({ data }) => on && setPlans(((data as ProPlan[]) ?? []).map((p) => ({ ...p, perks: Array.isArray(p.perks) ? p.perks : [] }))));
    return () => {
      on = false;
    };
  }, []);
  return plans;
}

/** Joriy foydalanuvchining ID raqami va Pro holati. Yuklanmaguncha `ready` false. */
export function useProStatus() {
  const user = useUser();
  const uid = user?.id;
  const [state, setState] = useState<{ uid: string; no: number | null; pro: boolean; until: string | null } | null>(null);
  useEffect(() => {
    if (!uid) return;
    let on = true;
    const db = supabase();
    void Promise.all([db.rpc("my_user_no"), db.rpc("is_premium"), db.from("premium_users").select("expires_at").eq("user_id", uid).maybeSingle()]).then(
      ([n, p, e]) => on && setState({ uid, no: (n.data as number | null) ?? null, pro: Boolean(p.data), until: (e.data?.expires_at as string | null) ?? null }),
    );
    return () => {
      on = false;
    };
  }, [uid]);
  const mine = state && state.uid === uid ? state : null;
  return { user, ready: user === null || mine !== null, no: mine?.no ?? null, pro: mine?.pro ?? false, until: mine?.until ?? null };
}
