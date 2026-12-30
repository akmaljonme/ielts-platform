"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/account";
import { useStore } from "@/lib/storage";
import type { VideoRow } from "@/lib/videos";
import { VideoPlayer } from "./VideoPlayer";
export function GuideVideo({ topic }: { topic: string }) {
  const [seen, save] = useStore<Record<string, boolean>>("learningVideos", {});
  const [video, set] = useState<VideoRow | null>(null);
  const [play, start] = useState(false);
  useEffect(() => {
    if (seen[topic]) return;
    let active = true;
    void supabase()
      .from("videos")
      .select("*")
      .eq("exam", "ielts")
      .eq("topic", topic)
      .eq("published", true)
      .order("position")
      .limit(1)
      .then(({ data }) => {
        if (active) set(data?.[0] ?? null);
      });
    return () => {
      active = false;
    };
  }, [topic, seen]);
  if (!video || seen[topic] || video.topic !== topic) return null;
  const skip = () => save({ ...seen, [topic]: true });
  return play ? (
    <VideoPlayer video={video} onClose={skip} />
  ) : (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-5">
      <div className="card space-y-4 p-6">
        <h2 className="font-bold">{video.title}</h2>
        <button className="btn-primary" onClick={() => start(true)}>
          Videoni ko‘rish
        </button>
        <button className="btn-secondary" onClick={skip}>
          O‘tkazib yuborish
        </button>
      </div>
    </div>
  );
}
