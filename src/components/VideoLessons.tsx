"use client";
import { useEffect, useMemo, useState } from "react";
import { Lock, PlayCircle, Sparkles } from "lucide-react";
import { supabase, useUser } from "@/lib/account";
import { accuracyByType, forExam } from "@/lib/progress";
import { useAttempts } from "@/lib/storage";
import { cn } from "@/lib/utils";
import { SECTION_LABEL, SECTIONS, topicLabel, type VideoRow, type VideoSection } from "@/lib/videos";
import { Container, PageHeader, useExam } from "./AppShell";
import { VideoPlayer } from "./VideoPlayer";

const TILE: Record<VideoSection, string> = {
  reading: "bg-brand-500 text-white", listening: "bg-red-500 text-ink-900", writing: "bg-amber-500 text-ink-900", speaking: "bg-ink-900 text-white",
  "sat-rw": "bg-brand-500 text-white", "sat-math": "bg-red-500 text-ink-900",
};

/** O'quvchi uchun "Video darslar" bo'limi. */
export function VideoLessons() {
  const [exam] = useExam();
  const user = useUser();
  const [attempts] = useAttempts();
  const [videos, setVideos] = useState<VideoRow[] | null>(null);
  const [premium, setPremium] = useState(false);
  const [section, setSection] = useState<VideoSection | null>(null);
  const [play, setPlay] = useState<VideoRow | null>(null);
  const sections = SECTIONS[exam];
  const cur = section && sections.includes(section) ? section : sections[0];

  useEffect(() => {
    let on = true;
    void supabase()
      .from("videos")
      .select("*")
      .eq("exam", exam)
      .eq("published", true)
      .order("position")
      .order("created_at")
      .then(({ data }) => on && setVideos((data as VideoRow[]) ?? []));
    return () => {
      on = false;
    };
  }, [exam]);
  useEffect(() => {
    let on = true;
    if (!user) return;
    void supabase()
      .rpc("is_premium")
      .then(({ data }) => on && setPremium(Boolean(data)));
    return () => {
      on = false;
    };
  }, [user]);

  // Tavsiya: eng ko'p xato qilingan savol turlariga mos videolar
  const advice = useMemo(() => {
    if (!videos) return [];
    const weak = accuracyByType(forExam(attempts, exam)).filter((w) => w.total >= 3 && w.pct < 0.7).slice(0, 3);
    return weak.flatMap((w) => videos.filter((v) => v.topic === w.type).slice(0, 1).map((v) => ({ v, pct: Math.round(w.pct * 100) })));
  }, [videos, attempts, exam]);

  const list = (videos ?? []).filter((v) => v.section === cur);
  const open = (v: VideoRow) => v.is_free || (user && premium);

  return (
    <Container>
      <PageHeader eyebrow="Video darslar" title="Video darslar" desc="Har bir bo'lim va savol turi bo'yicha ustozlarning tushuntirishlari. Boshidagi darslar tekin, davomi Premium obunada ochiladi." />

      {advice.length > 0 && (
        <section className="mb-6 rounded-[24px] bg-ink-900 p-5 text-white sm:p-6">
          <div className="flex items-center gap-2 text-sm font-extrabold text-amber-400">
            <Sparkles className="h-4 w-4" /> Sizga tavsiya
          </div>
          <p className="mt-1 text-sm text-white/70">Test natijalaringiz bo&apos;yicha shu savol turlarida ko&apos;proq xato qilyapsiz. Avval shu darslarni qayta ko&apos;rib chiqing.</p>
          <div className="mt-4 grid gap-2 sm:grid-cols-3">
            {advice.map(({ v, pct }) => (
              <button key={v.id} onClick={() => setPlay(v)} className="flex items-center gap-3 rounded-2xl bg-white/10 p-3 text-left transition-colors hover:bg-white/20">
                {open(v) ? <PlayCircle className="h-6 w-6 shrink-0 text-amber-400" /> : <Lock className="h-5 w-5 shrink-0 text-white/60" />}
                <span className="min-w-0">
                  <span className="block truncate text-sm font-bold">{v.title}</span>
                  <span className="block text-xs text-white/60">{topicLabel(v.section, v.topic)} · aniqligingiz {pct}%</span>
                </span>
              </button>
            ))}
          </div>
        </section>
      )}

      <div className="mb-5 flex flex-wrap gap-2">
        {sections.map((s) => (
          <button key={s} onClick={() => setSection(s)} className={cn("rounded-full px-5 py-2.5 text-sm font-extrabold transition-colors", cur === s ? "bg-ink-900 text-white" : "bg-white text-ink-700 hover:text-ink-900")}>
            {SECTION_LABEL[s]}
            <span className="ml-2 opacity-60">{(videos ?? []).filter((v) => v.section === s).length}</span>
          </button>
        ))}
      </div>

      {!videos ? (
        <div className="card h-40 animate-pulse" />
      ) : list.length === 0 ? (
        <div className="card p-8 text-center">
          <div className="text-lg font-extrabold">Bu bo&apos;limda hali video dars yo&apos;q</div>
          <p className="mt-2 text-sm text-ink-600">Ustozlar dars qo&apos;shishi bilan shu yerda ko&apos;rinadi.</p>
        </div>
      ) : (
        <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((v, i) => {
            const can = open(v);
            return (
              <li key={v.id}>
                <button onClick={() => setPlay(v)} className="card group flex h-full w-full flex-col p-0 text-left">
                  <div className={cn("relative grid aspect-video place-items-center overflow-hidden rounded-t-[20px]", TILE[v.section])}>
                    {v.thumb && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={v.thumb} alt="" loading="lazy" className={cn("absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105", !can && "blur-[2px] brightness-50")} />
                    )}
                    <span className="num absolute left-3 top-2.5 rounded-lg bg-black/55 px-2 py-0.5 text-sm" style={{ color: "#ffffff" }}>{String(i + 1).padStart(2, "0")}</span>
                    <span className="relative grid h-14 w-14 place-items-center rounded-full bg-black/55 transition-transform group-hover:scale-110" style={{ color: "#ffffff" }}>
                      {can ? <PlayCircle className="h-8 w-8" /> : <Lock className="h-6 w-6" />}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <div className="flex flex-wrap gap-1.5">
                      <span className={cn("chip", v.is_free ? "bg-emerald-500/15 text-emerald-700" : "bg-amber-500/20 text-amber-800")}>{v.is_free ? "Tekin" : "Premium"}</span>
                      {v.topic && <span className="chip bg-ink-100 text-ink-700">{topicLabel(v.section, v.topic)}</span>}
                    </div>
                    <div className="mt-2 font-extrabold leading-snug">{v.title}</div>
                    {v.description && <p className="mt-1 text-sm leading-relaxed text-ink-600">{v.description}</p>}
                  </div>
                </button>
              </li>
            );
          })}
        </ol>
      )}

      {play && <VideoPlayer video={play} onClose={() => setPlay(null)} />}
    </Container>
  );
}

/** Test natijasida: xato ko'p bo'lgan savol turlariga mos video darslarga havola. Mos video bo'lmasa, hech narsa ko'rsatmaydi. */
export function VideoAdvice({ topics }: { topics: string[] }) {
  const key = topics.join(",");
  const [videos, setVideos] = useState<VideoRow[]>([]);
  const [play, setPlay] = useState<VideoRow | null>(null);
  useEffect(() => {
    let on = true;
    if (!key) return;
    void supabase()
      .from("videos")
      .select("*")
      .in("topic", key.split(","))
      .eq("published", true)
      .order("position")
      .limit(6)
      .then(({ data }) => on && setVideos((data as VideoRow[]) ?? []));
    return () => {
      on = false;
    };
  }, [key]);
  // Har bir mavzudan bittadan
  const shown = topics.flatMap((t) => videos.filter((v) => v.topic === t).slice(0, 1));
  if (!shown.length) return null;
  return (
    <div className="mt-3 rounded-xl bg-amber-500/15 p-3 text-sm">
      <div className="font-bold">Shu mavzudagi video darsni qayta ko&apos;ring:</div>
      <div className="mt-2 flex flex-wrap gap-2">
        {shown.map((v) => (
          <button key={v.id} onClick={() => setPlay(v)} className="btn-secondary btn-sm">
            {v.is_free ? <PlayCircle className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />} {v.title}
          </button>
        ))}
      </div>
      {play && <VideoPlayer video={play} onClose={() => setPlay(null)} />}
    </div>
  );
}
