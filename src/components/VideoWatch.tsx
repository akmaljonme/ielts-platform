"use client";
import SkillsSoon from "./SkillsSoon";
import { isComingSoon } from "@/lib/skill-access";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Lock, PlayCircle } from "lucide-react";
import { supabase, useUser } from "@/lib/account";
import { cn } from "@/lib/utils";
import { SECTION_LABEL, topicLabel, type VideoRow } from "@/lib/videos";
import { Container } from "./AppShell";
import { useVideoSource, VideoStage, VideoTeacher } from "./VideoPlayer";

/** Video dars sahifasi: katta video, ostida keng AI ustoz bloki, yonida shu bo'limning boshqa darslari. */
export function VideoWatch() {
  const id = useSearchParams().get("id") ?? "";
  const user = useUser();
  const [data, setData] = useState<{ id: string; video: VideoRow | null; list: VideoRow[] } | null>(null);

  useEffect(() => {
    let on = true;
    (async () => {
      const db = supabase();
      const { data: v } = await db.from("videos").select("*").eq("id", id).eq("published", true).maybeSingle();
      const video = (v as VideoRow | null) ?? null;
      const { data: l } = video ? await db.from("videos").select("*").eq("exam", video.exam).eq("section", video.section).eq("published", true).order("position").order("created_at") : { data: [] };
      if (on) setData({ id, video, list: (l as VideoRow[]) ?? [] });
    })();
    return () => {
      on = false;
    };
  }, [id]);

  const ready = data?.id === id;
  const video = ready ? data.video : null;
  const src = useVideoSource(id);

  if (!ready) return <Container><div className="card h-[60vh] animate-pulse" /></Container>;
  if (video && isComingSoon(video.section)) return <SkillsSoon />;
  if (!video)
    return (
      <Container>
        <div className="card p-8 text-center">
          <div className="text-lg font-extrabold">Dars topilmadi</div>
          <Link href="/videos" className="btn-secondary mt-4">Video darslarga qaytish</Link>
        </div>
      </Container>
    );

  const at = data!.list.findIndex((x) => x.id === video.id);
  const next = data!.list[at + 1];

  return (
    <Container className="max-w-[1400px]">
      <Link href="/videos" className="btn-ghost btn-sm -ml-2 mb-3"><ArrowLeft className="h-4 w-4" /> Video darslar</Link>
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-5">
          <div className="grid aspect-video place-items-center overflow-hidden rounded-[28px] bg-black">
            <VideoStage title={video.title} src={src} />
          </div>
          <div>
            <div className="flex flex-wrap gap-1.5">
              <span className="chip bg-ink-900 text-white">{SECTION_LABEL[video.section]}</span>
              {video.topic && <span className="chip bg-white text-ink-700">{topicLabel(video.section, video.topic)}</span>}
              <span className={cn("chip", video.is_free ? "bg-emerald-500/15 text-emerald-700" : "bg-amber-500/20 text-amber-800")}>{video.is_free ? "Tekin" : "Pro"}</span>
            </div>
            <h1 className="mt-3 text-3xl sm:text-4xl">{video.title}</h1>
            {video.description && <p className="mt-2 max-w-3xl text-[15px] leading-relaxed text-ink-600">{video.description}</p>}
          </div>
          {src ? (
            <VideoTeacher key={video.id} video={video} teacherNotes={src.notes} signedIn={Boolean(user)} page />
          ) : src === null ? (
            <div className="card p-6 text-sm text-ink-600">AI ustoz (konspekt, savol-javob, mini-test) Pro yoqilgach shu yerda ochiladi.</div>
          ) : null}
          {next && (
            <Link href={`/videos/watch?id=${next.id}`} className="card group flex items-center justify-between gap-4 p-5">
              <span>
                <span className="block text-xs font-bold uppercase tracking-wider text-ink-500">Keyingi dars</span>
                <span className="mt-1 block text-lg font-extrabold">{next.title}</span>
              </span>
              <PlayCircle className="h-8 w-8 shrink-0 text-ink-400 transition-colors group-hover:text-ink-900" />
            </Link>
          )}
        </div>

        <aside className="xl:sticky xl:top-4 xl:self-start">
          <div className="card p-3">
            <div className="px-2 pb-2 pt-1 text-sm font-extrabold">{SECTION_LABEL[video.section]} darslari · {data!.list.length}</div>
            <ol className="max-h-[70vh] space-y-1 overflow-y-auto">
              {data!.list.map((x, i) => (
                <li key={x.id}>
                  <Link href={`/videos/watch?id=${x.id}`} className={cn("flex items-center gap-3 rounded-2xl p-2 transition-colors", x.id === video.id ? "bg-ink-100" : "hover:bg-ink-100")}>
                    <span className="relative grid aspect-video w-24 shrink-0 place-items-center overflow-hidden rounded-xl bg-ink-900">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      {x.thumb && <img src={x.thumb} alt="" loading="lazy" onError={(e) => { e.currentTarget.style.display = "none"; }} className="absolute inset-0 h-full w-full object-cover" />}
                      {!x.is_free && <Lock className="relative h-4 w-4" style={{ color: "#ffffff" }} />}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-xs font-bold text-ink-500">{String(i + 1).padStart(2, "0")} · {x.is_free ? "Tekin" : "Pro"}</span>
                      <span className="line-clamp-2 text-sm font-bold leading-snug">{x.title}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        </aside>
      </div>
    </Container>
  );
}
