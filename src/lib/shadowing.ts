"use client";
// Admin qo'shgan Shadowing videolari (native speaker gapirgan video + matni).
import { useEffect, useState } from "react";
import type { ShadowingClip } from "@/content/types";
import { supabase } from "./account";

export interface ClipRow { id: string; title: string; speaker: string; accent: "american" | "british"; level: ShadowingClip["level"]; video_url: string; script: string; focus: string; published: boolean; created_at: string }

const lines = (s: string) => s.split(/\n+/).map((x) => x.trim()).filter(Boolean);
export const rowToClip = (r: ClipRow): ShadowingClip => ({ id: r.id, accent: r.accent, title: r.title, speaker: r.speaker, level: r.level, videoUrl: r.video_url, script: lines(r.script), focus: lines(r.focus) });

/** `id` berilsa — bitta klip; berilmasa — e'lon qilinganlarining hammasi. null — yuklanmoqda. */
export function useVideoClips(id?: string): ShadowingClip[] | null {
  const [state, setState] = useState<{ key: string; list: ShadowingClip[] } | null>(null);
  const key = id ?? "*";
  useEffect(() => {
    let on = true;
    let q = supabase().from("shadowing_clips").select("*").eq("published", true).order("created_at", { ascending: false });
    if (id) q = q.eq("id", id);
    void q.then(({ data }) => on && setState({ key, list: ((data as ClipRow[]) ?? []).map(rowToClip) }));
    return () => {
      on = false;
    };
  }, [id, key]);
  return state?.key === key ? state.list : null;
}
