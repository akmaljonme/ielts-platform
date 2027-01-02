"use client";
import { isComingSoon } from "@/lib/skill-access";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Crown, Lock, PlayCircle, Sparkles } from "lucide-react";
import { supabase, useUser } from "@/lib/account";
import { accuracyByType, ieltsOnly } from "@/lib/progress";
import { useAttempts } from "@/lib/storage";
import { cn } from "@/lib/utils";
import { SECTION_LABEL, SECTIONS, topicLabel, type VideoRow, type VideoSection } from "@/lib/videos";
import { Container, PageHeader, useExam } from "./AppShell";
import { SkeletonCards } from "./Loading";

const TILE: Record<VideoSection, string> = {
  reading: "#f85737", listening: "#6fc9bb", writing: "#ff7a5f", speaking: "#fa6a4d",
};
const watch = (v: VideoRow) => `/videos/watch?id=${v.id}`;

/** Muqova: rasm bo'lsa — rasm, bo'lmasa bo'lim rangidagi katak. Ustida tartib raqami va ijro belgisi. */
function Cover({ v, n, locked, big }: { v: VideoRow; n: number; locked: boolean; big?: boolean }) {
  return (
    <div className="relative grid aspect-video place-items-center overflow-hidden rounded-[20px]" style={{ backgroundImage: `linear-gradient(135deg, ${TILE[v.section]}, #ff7a5f)` }}>
      {v.thumb && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={v.thumb} alt="" loading="lazy" onError={(e) => { e.currentTarget.style.display = "none"; }} className={cn("absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105", locked && "brightness-50")} />
      )}
      <span className="absolute inset-x-0 bottom-0 h-1/2" style={{ background: "linear-gradient(to top, rgba(0, 0, 0,0.55), transparent)" }} />
      <span className="num absolute left-3 top-3 rounded-lg px-2 py-0.5 text-sm" style={{ backgroundColor: "rgba(0, 0, 0,0.6)", color: "#ffffff" }}>{String(n).padStart(2, "0")}</span>
      <span className={cn("absolute right-3 top-3 rounded-full px-2.5 py-1 text-xs font-extrabold")} style={v.is_free ? { backgroundColor: "#fa6a4d", color: "#ffffff" } : { backgroundColor: "#171717", color: "#ffc4b8" }}>
        {v.is_free ? "Tekin" : "Pro"}
      </span>
      <span className={cn("relative grid place-items-center rounded-full transition-transform group-hover:scale-110", big ? "h-20 w-20" : "h-14 w-14")} style={{ backgroundColor: "rgba(255, 255, 255,0.95)", color: "#f85737" }}>
        {locked ? <Lock className={big ? "h-8 w-8" : "h-6 w-6"} /> : <PlayCircle className={big ? "h-11 w-11" : "h-8 w-8"} />}
      </span>
    </div>
  );
}

/** O'quvchi uchun "Video darslar" bo'limi: bo'limlar, birinchi dars katta, qolganlari kartalar. */
export function VideoLessons() {
  const [exam] = useExam();
  const user = useUser();
  const [attempts] = useAttempts();
  const [videos, setVideos] = useState<VideoRow[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [reload, setReload] = useState(0);
  const [premium, setPremium] = useState(false);
  const [section, setSection] = useState<VideoSection | null>(null);
  const sections = SECTIONS[exam];
  const cur = section && !isComingSoon(section) && sections.includes(section) ? section : (sections.find((s) => (videos ?? []).some((v) => v.section === s)) ?? sections[0]);

  useEffect(() => {
    let on = true;
    void supabase()
      .from("videos")
      .select("*")
      .eq("exam", exam)
      .eq("published", true)
      .in("section", ["reading", "listening"])
      .order("position")
      .order("created_at")
      .then(({ data, error }) => {
        if (!on) return;
        setFailed(Boolean(error));
        if (!error) setVideos((data as VideoRow[]) ?? []);
      });
    return () => {
      on = false;
    };
  }, [exam, reload]);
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
    const weak = accuracyByType(ieltsOnly(attempts)).filter((w) => w.total >= 3 && w.pct < 0.7).slice(0, 3);
    return weak.flatMap((w) => videos.filter((v) => v.topic === w.type).slice(0, 1).map((v) => ({ v, pct: Math.round(w.pct * 100) })));
  }, [videos, attempts]);

  const list = (videos ?? []).filter((v) => v.section === cur);
  const locked = (v: VideoRow) => !v.is_free && !premium;
  const [first, ...rest] = list;
  const proCount = (videos ?? []).filter((v) => !v.is_free).length;

  return (
    <Container>
      <PageHeader image="/brand/icons/videos.webp" eyebrow="Video darslar" title="Video darslar" desc="Ustozlarning tushuntirishlari — bo'lim va savol turi bo'yicha. Har bir dars ostida AI ustoz: konspekt yozadi, savolingizga javob beradi va tushunganingizni tekshiradi." />

      {!premium && proCount > 0 && (
        <Link href="/pro" className="group mb-5 flex flex-wrap items-center justify-between gap-3 rounded-[24px] bg-amber-500 px-5 py-4 text-ink-900 sm:px-6">
          <span className="flex items-center gap-3 text-[15px] font-bold"><Crown className="h-5 w-5 shrink-0" /> Boshidagi darslar tekin. Pro bilan qolgan {proCount} ta dars ham ochiladi.</span>
          <span className="flex items-center gap-1.5 text-sm font-extrabold">Pro olish <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></span>
        </Link>
      )}

      {advice.length > 0 && (
        <section className="mb-6 rounded-[24px] bg-ink-900 p-5 text-white sm:p-6">
          <div className="flex items-center gap-2 text-sm font-extrabold text-amber-400">
            <Sparkles className="h-4 w-4" /> Sizga tavsiya
          </div>
          <p className="mt-1 text-sm text-white/70">Test natijalaringiz bo&apos;yicha shu savol turlarida ko&apos;proq xato qilyapsiz. Avval shu darslarni ko&apos;rib chiqing.</p>
          <div className="mt-4 grid gap-2 sm:grid-cols-3">
            {advice.map(({ v, pct }) => (
              <Link key={v.id} href={watch(v)} className="flex items-center gap-3 rounded-2xl bg-white/10 p-3 transition-colors hover:bg-white/20">
                {locked(v) ? <Lock className="h-5 w-5 shrink-0 text-white/60" /> : <PlayCircle className="h-6 w-6 shrink-0 text-amber-400" />}
                <span className="min-w-0">
                  <span className="block truncate text-sm font-bold">{v.title}</span>
                  <span className="block text-xs text-white/60">{topicLabel(v.section, v.topic)} · aniqligingiz {pct}%</span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Bo'limlar */}
      <div className={cn("mb-6 grid gap-2", sections.length === 4 ? "grid-cols-2 lg:grid-cols-4" : "grid-cols-2")}>
        {sections.map((s) => {
          const count = (videos ?? []).filter((v) => v.section === s).length;
          const on = cur === s;
          return (
            <button key={s} disabled={isComingSoon(s)} onClick={() => setSection(s)} className={cn("flex items-center gap-3 rounded-[20px] border-2 p-3 text-left transition-colors", on ? "border-ink-900 bg-white" : "border-transparent bg-white/60 hover:bg-white")}>
              <span className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-2xl" style={{ backgroundColor: exam === "ielts" ? "#ffffff" : TILE[s] }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {exam === "ielts" ? <img src={`/brand/sections/${s}.webp`} alt="" className="h-full w-full object-contain p-1" /> : <PlayCircle className="h-5 w-5" style={{ color: "#ffffff" }} />}
              </span>
              <span className="min-w-0">
                <span className="block truncate font-extrabold">{SECTION_LABEL[s]}</span>
                <span className="block text-xs font-semibold text-ink-500">{isComingSoon(s) ? "Tez orada" : count + " ta dars"}</span>
              </span>
            </button>
          );
        })}
      </div>

      {failed ? (
        <div role="alert" className="card p-10 text-center">
          <div className="text-lg font-extrabold">Darslarni yuklab bo&apos;lmadi</div>
          <p className="mt-2 text-sm text-ink-600">Internet aloqasini tekshiring.</p>
          <button onClick={() => { setFailed(false); setReload((n) => n + 1); }} className="btn-primary mt-4">Qayta urinish</button>
        </div>
      ) : !videos ? (
        <SkeletonCards n={6} />
      ) : !first ? (
        <div className="card p-10 text-center">
          <div className="text-lg font-extrabold">Bu bo&apos;limda hali video dars yo&apos;q</div>
          <p className="mt-2 text-sm text-ink-600">Ustozlar dars qo&apos;shishi bilan shu yerda ko&apos;rinadi.</p>
        </div>
      ) : (
        <>
          {/* Birinchi dars — katta */}
          <Link href={watch(first)} className="card group grid gap-5 p-4 md:grid-cols-5 md:items-center md:p-5">
            <div className="md:col-span-3"><Cover v={first} n={1} locked={locked(first)} big /></div>
            <div className="p-1 md:col-span-2 md:p-2">
              <div className="eyebrow track-eyebrow">{rest.length ? "Shundan boshlang" : SECTION_LABEL[cur]}</div>
              <h2 className="mt-2 text-2xl leading-tight sm:text-3xl">{first.title}</h2>
              {first.topic && <div className="mt-2 text-sm font-bold text-ink-500">{topicLabel(first.section, first.topic)}</div>}
              {first.description && <p className="mt-2 text-[15px] leading-relaxed text-ink-600">{first.description}</p>}
              <span className="btn-primary mt-5">{locked(first) ? "Pro bilan ochish" : "Darsni ko'rish"} <ArrowRight className="h-4 w-4" /></span>
            </div>
          </Link>

          {rest.length > 0 && (
            <ol className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {rest.map((v, i) => (
                <li key={v.id}>
                  <Link href={watch(v)} className="card group block h-full p-3">
                    <Cover v={v} n={i + 2} locked={locked(v)} />
                    <div className="p-2 pt-3">
                      {v.topic && <div className="text-xs font-bold uppercase tracking-wide text-ink-500">{topicLabel(v.section, v.topic)}</div>}
                      <div className="mt-1 text-lg font-extrabold leading-snug">{v.title}</div>
                      {v.description && <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-ink-600">{v.description}</p>}
                    </div>
                  </Link>
                </li>
              ))}
            </ol>
          )}
        </>
      )}
    </Container>
  );
}

/** Test natijasida: xato ko'p bo'lgan savol turlariga mos video darslarga havola. Mos video bo'lmasa, hech narsa ko'rsatmaydi. */
export function VideoAdvice({ topics }: { topics: string[] }) {
  const key = topics.join(",");
  const [videos, setVideos] = useState<VideoRow[]>([]);
  useEffect(() => {
    let on = true;
    if (!key) return;
    void supabase()
      .from("videos")
      .select("*")
      .in("topic", key.split(","))
      .eq("published", true)
      .in("section", ["reading", "listening"])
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
      <div className="font-bold">Shu mavzudagi video darsni ko&apos;ring:</div>
      <div className="mt-2 flex flex-wrap gap-2">
        {shown.map((v) => (
          <Link key={v.id} href={watch(v)} target="_blank" className="btn-secondary btn-sm">
            {v.is_free ? <PlayCircle className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />} {v.title}
          </Link>
        ))}
      </div>
    </div>
  );
}
