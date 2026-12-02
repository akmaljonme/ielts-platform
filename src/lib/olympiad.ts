"use client";
// Haftalik olimpiada: admin belgilagan test, belgilangan vaqt oralig'ida imtihon rejimida yechiladi.
// Reyting server tekshirgan natijalardan (attempt_records) olinadi — o'quvchi brauzerida o'zgartirib bo'lmaydi.
import { useEffect, useState } from "react";
import { supabase } from "./account";

export interface Olympiad { id: string; exam: "ielts" | "sat"; title: string; ref_id: string; href: string; test_title: string; starts_at: string; ends_at: string }
export interface BoardRow { place: number; name: string; sat_score: number | null; score: number; total: number; me: boolean; participants: number }

export const olympiadState = (o: Olympiad, now: number) => (now < Date.parse(o.starts_at) ? "soon" : now <= Date.parse(o.ends_at) ? "live" : "done") as "soon" | "live" | "done";
/** Imtihon rejimida ochiladigan havola */
export const olympiadHref = (o: Olympiad) => `${o.href}${o.href.includes("?") ? "&" : "?"}exam=1`;

export function useOlympiads(exam: "ielts" | "sat"): Olympiad[] | null {
  const [rows, setRows] = useState<Olympiad[] | null>(null);
  useEffect(() => {
    let on = true;
    void supabase().from("olympiads").select("*").eq("exam", exam).order("starts_at", { ascending: false }).limit(30)
      .then(({ data }) => on && setRows((data as Olympiad[]) ?? []));
    return () => {
      on = false;
    };
  }, [exam]);
  return rows;
}

export function useBoard(id: string | undefined): BoardRow[] | null {
  const [state, setState] = useState<{ id: string; rows: BoardRow[] } | null>(null);
  useEffect(() => {
    if (!id) return;
    let on = true;
    void supabase().rpc("olympiad_board", { p_id: id }).then(({ data }) => on && setState({ id, rows: (data as BoardRow[]) ?? [] }));
    return () => {
      on = false;
    };
  }, [id]);
  return id && state?.id === id ? state.rows : null;
}
