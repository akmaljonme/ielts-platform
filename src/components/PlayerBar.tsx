"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Pause, Play, SkipBack, SkipForward, X } from "lucide-react";
import { playerAudio, playerClose, playerNext, playerPrev, playerToggle, usePlayer } from "@/lib/player";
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
  if (!t) return null;
  return (
    <div className="sticky top-[4.5rem] z-20 mx-3 mb-1 lg:top-3 lg:mx-6">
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
