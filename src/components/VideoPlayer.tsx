"use client";
import { useEffect, useState } from "react";
import { Loader2, Lock, X } from "lucide-react";
import Link from "next/link";
import { supabase, useUser } from "@/lib/account";
import { toEmbed } from "@/lib/utils";
import type { VideoRow } from "@/lib/videos";

/**
 * Videoni ochadi. Manzil alohida jadvalda turadi va baza uni faqat ko'rishga haqli
 * odamga beradi (tekin video — hammaga, premium — premium o'quvchiga). Fayl bo'lsa,
 * bir soatlik vaqtinchalik havola olinadi.
 */
export function VideoPlayer({ video, onClose }: { video: VideoRow; onClose: () => void }) {
  const user = useUser();
  /** undefined = yuklanmoqda, null = ruxsat yo'q */
  const [src, setSrc] = useState<{ url: string; file: boolean } | null | undefined>(undefined);

  useEffect(() => {
    let on = true;
    (async () => {
      const { data } = await supabase().from("video_sources").select("url,path").eq("video_id", video.id).maybeSingle();
      if (!on) return;
      if (!data) return setSrc(null);
      if (data.path) {
        const { data: signed } = await supabase().storage.from("videos").createSignedUrl(data.path as string, 3600);
        if (on) setSrc(signed?.signedUrl ? { url: signed.signedUrl, file: true } : null);
      } else {
        const url = data.url as string;
        setSrc({ url: toEmbed(url), file: /\.(mp4|webm|mov)(\?|$)/i.test(url) });
      }
    })();
    return () => {
      on = false;
    };
  }, [video.id, user]);

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-3 sm:p-6" onClick={onClose}>
      <div className="w-full max-w-4xl" onClick={(e) => e.stopPropagation()}>
        <div className="mb-3 flex items-center justify-between gap-4 text-white">
          <h3 className="plain-heading min-w-0 truncate text-lg">{video.title}</h3>
          <button onClick={onClose} aria-label="Yopish" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/15 hover:bg-white/25">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="grid aspect-video place-items-center overflow-hidden rounded-3xl bg-black">
          {src === undefined ? (
            <Loader2 className="h-7 w-7 animate-spin text-white/70" />
          ) : src === null ? (
            <div className="max-w-sm p-6 text-center text-white">
              <Lock className="mx-auto h-8 w-8 text-amber-400" />
              <div className="mt-3 text-lg font-extrabold">Bu dars Premium uchun</div>
              <p className="mt-2 text-sm text-white/70">
                {user ? "Premium obuna yoqilgach, bu video ochiladi. Yoqish uchun ustozingizga yoki administratorga murojaat qiling." : "Avval hisobingizga kiring. Premium obunangiz bo'lsa, video ochiladi."}
              </p>
              {!user && <Link href="/login" className="btn-primary mt-4">Kirish</Link>}
            </div>
          ) : src.file ? (
            <video src={src.url} controls autoPlay controlsList="nodownload" className="h-full w-full" />
          ) : (
            <iframe src={src.url} title={video.title} allow="accelerometer; autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen className="h-full w-full" />
          )}
        </div>
      </div>
    </div>
  );
}
