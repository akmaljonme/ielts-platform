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
  /** O'quvchilarga ko'rinadimi */
  published: boolean;
}

export const hasPrice = (p: ProPlan) => Boolean(p.price.trim()) && p.price.trim() !== "--";

/** Adminga yuboriladigan tayyor xabar: tarif, muddat, narx, ID va kim ekani */
export function proMessage(o: { no: number | null; plan?: ProPlan | null; course?: string; name?: string; email?: string | null }) {
  const lines = ["Assalomu alaykum! Xorazmiy platformasida Pro obunani yoqtirmoqchiman.", ""];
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
export const proLink = (text: string, username: string = PRO_TELEGRAM) => `https://t.me/${username}?text=${encodeURIComponent(text)}`;

/** Pro tariflari (admin sozlaydi). Yuklanmaguncha null. `all` — yashirilganlari bilan (admin uchun). */
export function usePlans(all = false): ProPlan[] | null {
  const [plans, setPlans] = useState<ProPlan[] | null>(null);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let on = true;
    void supabase()
      .from("pro_plans")
      .select("*")
      .order("position")
      .then(({ data, error }) => {
        if (!on) return;
        // Tarmoq xatosi: 3 soniyadan keyin qayta uriniladi (bo'sh ro'yxat deb ko'rsatilmaydi)
        if (error) return void setTimeout(() => on && setTick((t) => t + 1), 3000);
        setPlans(((data as ProPlan[]) ?? []).filter((p) => all || p.published !== false).map((p) => ({ ...p, perks: Array.isArray(p.perks) ? p.perks : [] })));
      });
    return () => {
      on = false;
    };
  }, [all, tick]);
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
