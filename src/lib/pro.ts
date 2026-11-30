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

/** Adminga yuboriladigan tayyor xabar */
export const proMessage = (no: number | null, plan?: ProPlan | null) =>
  `Assalomu alaykum! BandUp platformasida Pro obunani yoqtirmoqchiman.${plan ? `\nTarif: ${plan.title}` : ""}${no ? `\nMening ID raqamim: ${no}` : ""}`;
export const proLink = (no: number | null, plan?: ProPlan | null) => `https://t.me/${PRO_TELEGRAM}?text=${encodeURIComponent(proMessage(no, plan))}`;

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
