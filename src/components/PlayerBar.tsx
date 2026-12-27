"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Music, Pause, Play, SkipBack, SkipForward, X } from "lucide-react";
import { supabase } from "@/lib/account";
import { listOwnTracks, playerAudio, playerClose, playerNext, playerPrev, playerToggle, playTracks, usePlayer, type Track } from "@/lib/player";
import { fmtTime } from "@/lib/utils";

/** Telegram uslubidagi bir qatorli pleyer: sahifa tepasida turadi, qo'shiq nomi va boshqaruv tugmalari. */
export function PlayerBar() {
  const { queue, index, playing } = usePlayer();
  const [time, setTime] = useState(0);
  const t = queue[index];
  useEffect(() => {
    const a = playerAudio();
    if (!a || !t) return;
    const on = () => setTime(a.currentTime);
    a.addEventListener("timeupdate", on);
    return () => a.removeEventListener("timeupdate", on);
  }, [t]);
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  /** Hech narsa qo'yilmagan: butun playlist (umumiy + o'quvchining o'zi) boshidan qo'yiladi; bo'sh bo'lsa — playlist sahifasi ochiladi */
  async function start() {
    if (busy) return;
    setBusy(true);
    const [shared, own] = await Promise.all([
      supabase().from("playlist_tracks").select("id,title,artist,url").order("sort").order("created_at").then(({ data }) => (data as Track[]) ?? []),
      listOwnTracks().catch(() => [] as Track[]),
    ]);
    setBusy(false);
    const all = [...shared, ...own];
    if (all.length) playTracks(all, 0);
    else router.push("/playlist");
  }
  if (!t)
    return (
      <div className="player-layer sticky top-16 z-20 mb-3 px-3 py-2 lg:top-0 lg:px-6 lg:py-3">
        <div className="glass-panel mx-auto flex h-11 max-w-7xl items-center gap-1 rounded-full px-2 text-sm" role="region" aria-label="Musiqa pleyeri">
          <span className="grid h-8 w-8 shrink-0 place-items-center text-ink-400" aria-hidden><SkipBack className="h-4 w-4" fill="currentColor" /></span>
          <button onClick={() => void start()} disabled={busy} aria-label="Playlistni qo'yish" className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-ink-900 text-white"><Play className="ml-0.5 h-4 w-4" fill="currentColor" /></button>
          <span className="grid h-8 w-8 shrink-0 place-items-center text-ink-400" aria-hidden><SkipForward className="h-4 w-4" fill="currentColor" /></span>
          <Link href="/playlist" className="flex min-w-0 flex-1 items-center justify-center gap-2 truncate px-2 font-bold text-ink-600 hover:text-ink-900">
            <Music className="h-4 w-4 shrink-0" /> <span className="truncate">My Playlist — qo&apos;shiq tanlang</span>
          </Link>
          <span className="w-8 shrink-0" />
        </div>
      </div>
    );
  return (
    <div className="player-layer sticky top-16 z-20 mb-3 px-3 py-2 lg:top-0 lg:px-6 lg:py-3">
      <div className="glass-panel mx-auto flex h-11 max-w-7xl items-center gap-1 rounded-full px-2 text-sm" role="region" aria-label="Musiqa pleyeri">
        <button onClick={playerPrev} aria-label="Oldingi qo'shiq" className="grid h-8 w-8 shrink-0 place-items-center rounded-full hover:bg-white/70"><SkipBack className="h-4 w-4" fill="currentColor" /></button>
        <button onClick={playerToggle} aria-label={playing ? "To'xtatish" : "Davom ettirish"} className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-ink-900 text-white">
          {playing ? <Pause className="h-4 w-4" fill="currentColor" /> : <Play className="ml-0.5 h-4 w-4" fill="currentColor" />}
        </button>
        <button onClick={() => playerNext()} aria-label="Keyingi qo'shiq" className="grid h-8 w-8 shrink-0 place-items-center rounded-full hover:bg-white/70"><SkipForward className="h-4 w-4" fill="currentColor" /></button>
        <Link href="/playlist" className="min-w-0 flex-1 truncate px-2 text-center font-bold hover:underline">
          {t.artist ? `${t.artist} — ${t.title}` : t.title}
        </Link>
        <span className="num shrink-0 px-1 text-xs text-ink-600">{fmtTime(Math.floor(time))}</span>
        <button onClick={playerClose} aria-label="Pleyerni yopish" className="grid h-8 w-8 shrink-0 place-items-center rounded-full hover:bg-white/70"><X className="h-4 w-4" /></button>
      </div>
    </div>
  );
}
