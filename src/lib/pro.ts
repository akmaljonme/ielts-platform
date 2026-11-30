"use client";
import { useEffect, useState } from "react";
import { supabase, useUser } from "./account";

/** Pro sotib olish uchun yoziladigan Telegram admin */
export const PRO_TELEGRAM = "f_samigullayev";

/** Adminga yuboriladigan tayyor xabar */
export const proMessage = (no: number | null) =>
  `Assalomu alaykum! BandUp platformasida Pro obunani yoqtirmoqchiman.${no ? `\nMening ID raqamim: ${no}` : ""}`;
export const proLink = (no: number | null) => `https://t.me/${PRO_TELEGRAM}?text=${encodeURIComponent(proMessage(no))}`;

/** Joriy foydalanuvchining ID raqami va Pro holati. Yuklanmaguncha `ready` false. */
export function useProStatus() {
  const user = useUser();
  const uid = user?.id;
  const [state, setState] = useState<{ uid: string; no: number | null; pro: boolean } | null>(null);
  useEffect(() => {
    if (!uid) return;
    let on = true;
    const db = supabase();
    void Promise.all([db.rpc("my_user_no"), db.rpc("is_premium")]).then(([n, p]) => on && setState({ uid, no: (n.data as number | null) ?? null, pro: Boolean(p.data) }));
    return () => {
      on = false;
    };
  }, [uid]);
  const mine = state && state.uid === uid ? state : null;
  return { user, ready: user === null || mine !== null, no: mine?.no ?? null, pro: mine?.pro ?? false };
}
