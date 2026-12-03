"use client";
import { useEffect, useRef, useState } from "react";
import { Music, Pause, Play, Plus, Trash2 } from "lucide-react";
import { supabase } from "@/lib/account";
import { addOwnTrack, deleteOwnTrack, listOwnTracks, OWN_MAX_MB, playerToggle, playTracks, usePlayer, type Track } from "@/lib/player";
import { cn } from "@/lib/utils";
import { Container, PageHeader } from "./AppShell";

/** My Playlist: platforma qo'ygan qo'shiqlar + o'quvchining o'z qurilmasidagi fayllari. */
export function Playlist() {
  const [shared, setShared] = useState<Track[] | null>(null);
  const [own, setOwn] = useState<Track[]>([]);
  const [note, setNote] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const { queue, index, playing } = usePlayer();
  const currentId = queue[index]?.id;

  useEffect(() => {
    let on = true;
    void supabase().from("playlist_tracks").select("id,title,artist,url").order("sort").order("created_at")
      .then(({ data }) => on && setShared(((data as Track[]) ?? []).map((t) => ({ ...t }))));
    void listOwnTracks().then((t) => on && setOwn(t)).catch(() => {});
    return () => {
      on = false;
    };
  }, []);

  async function add(files: FileList | null) {
    if (!files?.length) return;
    setNote(null);
    const added: Track[] = [];
    const skipped: string[] = [];
    for (const f of [...files]) {
      if (!f.type.startsWith("audio/") && !/\.(mp3|m4a|aac|ogg|wav|flac)$/i.test(f.name)) skipped.push(`${f.name}: audio fayl emas`);
      else if (f.size > OWN_MAX_MB * 1024 * 1024) skipped.push(`${f.name}: ${OWN_MAX_MB} MB dan katta`);
      else
        try {
          added.push(await addOwnTrack(f));
        } catch {
          skipped.push(`${f.name}: saqlab bo'lmadi (qurilma xotirasi to'lgan bo'lishi mumkin)`);
        }
    }
    if (added.length) setOwn((p) => [...p, ...added]);
    if (skipped.length) setNote(`Qo'shilmadi — ${skipped.join("; ")}`);
    if (input.current) input.current.value = "";
  }

  const all = [...(shared ?? []), ...own];
  const row = (t: Track) => {
    const cur = t.id === currentId;
    return (
      <li key={t.id} className={cn("flex items-center gap-3 rounded-[18px] px-3 py-2.5 transition-colors", cur ? "bg-white shadow-md" : "bg-white/50 hover:bg-white/80")}>
        <button
          onClick={() => (cur ? playerToggle() : playTracks(all, all.findIndex((x) => x.id === t.id)))}
          aria-label={cur && playing ? `${t.title} — to'xtatish` : `${t.title} — eshitish`}
          className={cn("grid h-10 w-10 shrink-0 place-items-center rounded-full", cur ? "bg-brand-500 text-white" : "bg-ink-900 text-white")}
        >
          {cur && playing ? <Pause className="h-4 w-4" fill="currentColor" /> : <Play className="ml-0.5 h-4 w-4" fill="currentColor" />}
        </button>
        <div className="min-w-0 flex-1">
          <div className="truncate font-bold">{t.title}</div>
          {t.artist && <div className="truncate text-[13px] text-ink-600">{t.artist}</div>}
        </div>
        {t.own && (
          <button
            onClick={() => void deleteOwnTrack(t.id).then(() => setOwn((p) => p.filter((x) => x.id !== t.id)))}
            aria-label={`${t.title} — o'chirish`}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-ink-500 hover:bg-red-500/10 hover:text-red-700"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        )}
      </li>
    );
  };

  return (
    <Container className="max-w-3xl">
      <PageHeader eyebrow="Musiqa" title="My Playlist" desc="Dars qilayotganda fonda musiqa eshiting. Qo'shiq tanlasangiz, sahifa tepasida bir qatorli pleyer chiqadi va boshqa bo'limlarga o'tganingizda ham to'xtamaydi." />

      <section className="glass-3 p-5 sm:p-6">
        <h2 className="text-2xl">Xorazmiy playlist</h2>
        {shared === null ? (
          <div className="mt-4 h-24 animate-pulse rounded-2xl bg-white/50" />
        ) : shared.length ? (
          <ul className="mt-4 space-y-2">{shared.map(row)}</ul>
        ) : (
          <p className="mt-2 text-sm text-ink-600">Hozircha umumiy qo&apos;shiqlar qo&apos;yilmagan.</p>
        )}
      </section>

      <section className="glass-3 mt-4 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl">Mening qo&apos;shiqlarim</h2>
            <p className="mt-1 text-sm text-ink-600">Qurilmangizdagi audio fayllar. Ular faqat shu brauzerda saqlanadi — serverga yuklanmaydi.</p>
          </div>
          <button onClick={() => input.current?.click()} className="btn-primary"><Plus className="h-4 w-4" /> Qo&apos;shiq qo&apos;shish</button>
          <input ref={input} type="file" accept="audio/*,.mp3,.m4a,.aac,.ogg,.wav,.flac" multiple hidden onChange={(e) => void add(e.target.files)} />
        </div>
        {note && <p role="status" className="mt-3 text-sm font-medium text-red-700">{note}</p>}
        {own.length ? (
          <ul className="mt-4 space-y-2">{own.map(row)}</ul>
        ) : (
          <div className="mt-4 grid place-items-center rounded-[20px] bg-white/40 px-4 py-8 text-center text-sm text-ink-600">
            <Music className="mb-2 h-7 w-7 text-ink-400" />
            Hali qo&apos;shiq qo&apos;shilmagan. MP3 fayllarni tanlang ({OWN_MAX_MB} MB gacha).
          </div>
        )}
      </section>
    </Container>
  );
}
