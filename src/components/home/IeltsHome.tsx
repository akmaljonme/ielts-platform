"use client";
import { supabase } from "@/lib/account";
import { nextExercise, type ExerciseRef } from "@/lib/next-exercise";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Coins, Flag, Flame } from "lucide-react";
import { accuracyByType, doneToday, ieltsOnly, streak } from "@/lib/progress";
import { formatBand } from "@/lib/scoring";
import { useProStatus } from "@/lib/pro";
import { useAttempts, useProfile, useSavedWords, useStore, type Attempt } from "@/lib/storage";
import { cn, daysUntil } from "@/lib/utils";
import { Container } from "../AppShell";
import { BoardTop } from "../dash/StudentBoard";
import type { PlanTask } from "../dash/blocks";
import { Mascot } from "../shared/Mascot";
import { MiniCalendar } from "../shared/MiniCalendar";
import { dayKey, usePlan } from "@/lib/plan";
import { TeacherNotes } from "../TeacherNotes";
import { useNow } from "../useNow";
import { DashboardGoal } from "../Onboarding";
import { Learning } from "./Learning";
import type { Exercise } from "@/lib/learning";
import { HomeHero } from "./HomeHero";
import { useIeltsDailyLog } from "./IeltsDaily";
import { Passport, STAMP_ICONS, type Stamp } from "./Passport";
import { PlanRows } from "../shared/PlanRows";

type Skill = "listening" | "reading" | "writing" | "speaking";
// Imtihon kunidagi tartib: Listening -> Reading -> Writing -> Speaking
const ORDER: Skill[] = ["listening", "reading", "writing", "speaking"];
const LABEL: Record<Skill, string> = { listening: "Listening", reading: "Reading", writing: "Writing", speaking: "Speaking" };
const EXAM_NOTE: Record<Skill, string> = { listening: "30 daqiqa · 40 savol", reading: "60 daqiqa · 40 savol", writing: "60 daqiqa · 2 ta task", speaking: "11–14 daqiqa · 3 qism" };
const LISTENING_TYPES = new Set(["form-completion", "note-completion", "table-completion", "map-labelling"]);

/** Bekat qatori balandligi (px). Yo'l to'lqini shu davr bilan aylanadi — har bekat markazida yo'l o'rtadan o'tadi. */
const ROW = 204;
interface Focus { id: string; text: string; below: boolean }

/**
 * IELTS bosh sahifasi — "imtihon kuni yo'li": Listening -> Reading -> Writing -> Speaking bekatlari va oxirida imtihon kuni.
 * Har bekatda shu ko'nikmaning bugungi vazifasi va oxirgi bandi. Maskot sahifa surilganda yo'l bo'ylab yuradi,
 * to'xtaganda yonidagi bekatni ko'rsatib, nima qilishni aytadi.
 */
export function IeltsHome({ exercises, catalog }: { catalog: Exercise[]; exercises: Record<"reading" | "listening", ExerciseRef[]> }) {
  const [profile] = useProfile();
  const [all] = useAttempts();
  const [words] = useSavedWords();
  const now = useNow();
  const attempts = useMemo(() => ieltsOnly(all), [all]);
  const name = profile.name.trim();

  // ---------- Bandlar ----------
  const lastBand = (skill: Skill) => attempts.find((a) => (skill === "writing" || skill === "speaking" ? a.kind === skill : a.kind === `${skill}-mock`) && a.band)?.band ?? null;
  const bands: Record<Skill, number | null> = { listening: lastBand("listening"), reading: lastBand("reading"), writing: lastBand("writing"), speaking: lastBand("speaking") };
  const known = ORDER.map((k) => bands[k]).filter((b): b is number => b !== null);
  const overall = known.length ? Math.round((known.reduce((a, b) => a + b, 0) / known.length) * 2) / 2 : null;
  const daysLeft = profile.examDate && now ? daysUntil(profile.examDate, now) : null;
  const weakest = known.length >= 2 ? ORDER.filter((k) => bands[k] !== null).sort((a, b) => bands[a]! - bands[b]!)[0] : null;

  // ---------- Bugungi vazifalar: har bekatga bittadan ----------
  const weak = accuracyByType(attempts).filter((w) => w.total >= 3 && w.pct < 0.7);
  const weakOf = (listening: boolean) => weak.find((w) => LISTENING_TYPES.has(w.type) === listening);
  const today = (pred: (a: Attempt) => boolean) => doneToday(attempts, now, pred);
  const wl = weakOf(true), wr = weakOf(false);
  // admin qo'shgan (mijoz materiali) testlar ham "Start" ro'yxatiga kiradi, birinchi bo'lib
  const [added, setAdded] = useState<{ id: string; title: string; kind: string }[]>([]);
  useEffect(() => {
    let on = true;
    void supabase()
      .from("custom_tests")
      .select("id,title,kind")
      .eq("exam", "ielts")
      .eq("published", true)
      .in("kind", ["reading", "listening"])
      .order("created_at")
      .then(({ data }) => on && setAdded(data ?? []));
    return () => {
      on = false;
    };
  }, []);
  const pool = (kind: "reading" | "listening") => [...added.filter((t) => t.kind === kind).map((t) => ({ id: `custom:${t.id}`, title: t.title, href: `/custom?id=${t.id}` })), ...exercises[kind]];
  const nextL = nextExercise(pool("listening"), attempts, wl?.type);
  const nextR = nextExercise(pool("reading"), attempts, wr?.type);
  const tasks: (PlanTask & { skill: Skill })[] = [
    { skill: "listening", id: "listening", href: nextL?.href ?? "/listening", auto: today((a) => a.kind.startsWith("listening")), title: nextL?.title ?? "Bitta bo'limni tinglang", sub: wl ? `Aniqligingiz ${Math.round(wl.pct * 100)}% — shu turni mustahkamlang` : "Savol turi yoki bitta Part — 15 daqiqa" },
    { skill: "reading", id: "reading", href: nextR?.href ?? "/reading", auto: today((a) => a.kind.startsWith("reading")), title: nextR?.title ?? "Bitta passage o'qing", sub: wr ? `Aniqligingiz ${Math.round(wr.pct * 100)}% — shu turni mustahkamlang` : "Savol turi yoki passage — 20 daqiqa" },
    { skill: "writing", id: "writing", href: "/writing", auto: today((a) => a.kind === "writing"), title: "Bitta esse yozing", sub: "AI 4 mezon bo'yicha baholaydi" },
    { skill: "speaking", id: "speaking", href: "/speaking", auto: today((a) => a.kind === "speaking"), title: "Shadowing yoki Speaking mock", sub: "Tinglang, takrorlang, yozib oling" },
  ];
  const plan = usePlan(tasks, now, "plan:ielts-road");
  const due = now ? words.filter((w) => w.level < 5 && w.nextReview <= now).length : 0;

  // ---------- Kalendar, streak, ochko ----------
  const active = useMemo(() => new Set(all.map((a) => dayKey(a.at))), [all]);
  const marks = useMemo(() => (profile.examDate ? { [profile.examDate]: "IELTS imtihoni kuni" } : {}), [profile.examDate]);
  const streakDays = now ? streak(all, now) : 0;
  const [daily] = useIeltsDailyLog();
  const todayDaily = (now ? daily[dayKey(now)] : undefined) ?? {};
  // Dinar (ochko): har bir to'g'ri javob — 10, to'g'ri yechilgan kunlik sinov — 50
  const points = attempts.reduce((n, a) => n + (a.score ?? 0), 0) * 10 + Object.values(daily).reduce((n, d) => n + (d.reading ? 1 : 0) + (d.listening ? 1 : 0), 0) * 50;

  // ---------- Ko'rinish: yo'l yoki pasport ----------
  const [view, setView] = useStore<"road" | "passport">("ielts-home-view", "road");
  const { no } = useProStatus();
  const dailyWins = Object.values(daily).reduce((n, d) => n + (d.reading ? 1 : 0) + (d.listening ? 1 : 0), 0);
  const has = (pred: (a: Attempt) => boolean) => (attempts.some(pred) ? 1 : 0);
  const I = STAMP_ICONS;
  const stamps: Stamp[] = [
    { id: "first", title: "Birinchi qadam", desc: "Birinchi mashqni bajaring", icon: I.Rocket, progress: Math.min(attempts.length, 1) },
    { id: "listening", title: "Listening", desc: "Listening mock yeching", icon: I.Headphones, progress: has((a) => a.kind === "listening-mock") },
    { id: "reading", title: "Reading", desc: "Reading mock yeching", icon: I.BookOpen, progress: has((a) => a.kind === "reading-mock") },
    { id: "writing", title: "Writing", desc: "Birinchi esseni AI'ga tekshirtiring", icon: I.PenLine, progress: has((a) => a.kind === "writing") },
    { id: "speaking", title: "Speaking", desc: "Speaking mock topshiring", icon: I.Mic, progress: has((a) => a.kind === "speaking") },
    { id: "ten", title: "10 mashq", desc: "10 ta mashq bajaring", icon: I.Zap, progress: Math.min(attempts.length / 10, 1) },
    { id: "streak7", title: "7 kun", desc: "7 kun uzluksiz mashq qiling", icon: I.Flame, progress: Math.min(streakDays / 7, 1) },
    { id: "daily5", title: "Daily ×5", desc: "5 ta kunlik sinovni to'g'ri yeching", icon: I.CalendarCheck, progress: Math.min(dailyWins / 5, 1) },
    { id: "words", title: "25 so'z", desc: "Lug'atga 25 ta so'z saqlang", icon: I.Library, progress: Math.min(words.length / 25, 1) },
    { id: "perfect", title: "Bexato", desc: "Biror mashqda hamma savolga to'g'ri javob bering", icon: I.Star, progress: has((a) => !!a.total && a.total >= 5 && a.score === a.total) },
    { id: "band65", title: "Band 6.5", desc: "Overall 6.5 yoki undan yuqori oling", icon: I.Trophy, progress: overall === null ? 0 : Math.min(overall / 6.5, 1) },
    { id: "target", title: "Maqsad", desc: `Overall ${formatBand(profile.target)} ga yeting`, icon: I.Target, progress: overall === null ? 0 : Math.min(overall / profile.target, 1) },
  ];

  // ---------- Yo'l va maskot ----------
  const rows = ORDER.length + 1; // 4 bekat + imtihon kuni
  const height = ROW * rows;
  const railRef = useRef<HTMLDivElement>(null);
  const catRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(112);
  const [onRoad, setOnRoad] = useState(false);
  const [moving, setMoving] = useState(false);
  const [focus, setFocus] = useState<Focus | null>(null);
  const amp = width * 0.27;
  /** Yo'l markazining gorizontal o'rni: har qator markazida (y = ROW·(i+½)) o'rtadan o'tadi */
  const xAt = (y: number, w = width, a = amp) => w / 2 + a * Math.sin((2 * Math.PI * y) / ROW);
  const roadEnd = height - ROW / 2;
  const path = useMemo(() => {
    let d = "";
    for (let y = 0; y <= roadEnd; y += 6) d += `${y === 0 ? "M" : "L"}${(width / 2 + amp * Math.sin((2 * Math.PI * y) / ROW)).toFixed(1)} ${y}`;
    return d;
  }, [width, amp, roadEnd]);

  // Maskot gapiradigan matnlar ref orqali olinadi — sahifa surilishini tinglovchi qayta ulanmasin
  const say = useRef<string[]>([]);
  useEffect(() => {
    say.current = [
      ...tasks.map((t) => {
        const b = bands[t.skill];
        if (plan.isDone(t)) return `${LABEL[t.skill]} bugun bajarildi. Zo'r!`;
        if (t.skill === weakest) return `${LABEL[t.skill]} ${formatBand(b!)} — bo‘yicha birga mashq qilamizmi?`;
        return b === null ? `${LABEL[t.skill]}: hali ball yo'q. Boshlab ko'ramizmi?` : `${LABEL[t.skill]} ${formatBand(b)}. Davom etamizmi?`;
      }),
      daysLeft !== null && daysLeft >= 0 ? `Imtihongacha ${daysLeft} kun. To'liq mock yechib ko‘rishingiz mumkin.` : "Imtihon sanasini belgilasangiz, rejangizni moslaymiz.",
    ];
  });

  useEffect(() => {
    const rail = railRef.current, cat = catRef.current;
    if (!rail || !cat) return;
    const reset = requestAnimationFrame(() => { setOnRoad(window.scrollY > 30); setFocus(null); });
    let raf = 0;
    let stop: ReturnType<typeof setTimeout> | undefined;
    let center = 0;
    let top = 0;
    const progress = () => Math.min(Math.max(window.scrollY / Math.max(document.documentElement.scrollHeight - window.innerHeight, 1), 0), 1);
    const place = () => {
      raf = 0;
      const w = rail.clientWidth;
      setWidth((cur) => (Math.abs(cur - w) > 1 ? w : cur));
      const r = rail.getBoundingClientRect();
      const size = cat.offsetHeight;
      // Ko'rinadigan oynaning yuqori qismidan pastki qismiga qarab siljiydi — doim ekranda va yo'l ustida qoladi
      const y = Math.min(Math.max(window.innerHeight * (0.26 + 0.42 * progress()) - r.top - size / 2, 0), Math.max(roadEnd - size * 0.6, 0));
      center = y + size / 2;
      top = y;
      cat.style.transform = `translate(${w / 2 + w * 0.27 * Math.sin((2 * Math.PI * center) / ROW) - cat.offsetWidth / 2}px, ${y}px)`;
    };
    const settle = () => {
      setMoving(false);
      if (window.scrollY <= 30) return setFocus(null);
      const i = Math.min(Math.max(Math.round(center / ROW - 0.5), 0), ORDER.length);
      setFocus({ id: i < ORDER.length ? ORDER[i] : "exam", text: say.current[i] ?? "", below: top < 64 });
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(place);
      setOnRoad(window.scrollY > 30);
      setFocus(null);
      setMoving(true);
      clearTimeout(stop);
      stop = setTimeout(settle, 280);
    };
    place();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
      cancelAnimationFrame(reset);
      clearTimeout(stop);
    };
  }, [roadEnd, view]);

  const left = tasks.filter((t) => !plan.isDone(t)).length;
  const ring = (id: string) => (focus?.id === id ? "outline outline-[3px] outline-offset-2 outline-brand-500" : "");

  return (
    <Container className="max-w-7xl">
      <HomeHero
        now={now}
        name={name}
        away={view === "road" && onRoad}
        note={daysLeft !== null && daysLeft >= 0 ? `Imtihongacha ${daysLeft} kun · Maqsad ${formatBand(profile.target)}` : `IELTS Academic · Maqsad ${formatBand(profile.target)}`}
      />

      <BoardTop exam="ielts" />
      <DashboardGoal />
      <Learning catalog={catalog} embedded />
      <Link href="/mistakes#mistakes" className="card mb-3 flex items-center justify-between gap-3 p-4 text-sm font-bold">
        <span>Xatolarni takrorlash va tahlil qilish</span>
        <ArrowRight className="h-4 w-4" />
      </Link>
      <TeacherNotes exam="ielts" className="mb-3" />

      <div className="mb-3 inline-grid grid-cols-2 rounded-full bg-white/60 p-1 text-sm font-bold" role="tablist" aria-label="Bosh sahifa ko'rinishi">
        {([["road", "Yo'l"], ["passport", "Pasport"]] as const).map(([k, label]) => (
          <button key={k} role="tab" aria-selected={view === k} onClick={() => setView(k)} className={cn("rounded-full px-5 py-1.5 transition-colors", view === k ? "bg-brand-500 text-white" : "text-ink-600 hover:text-ink-900")}>{label}</button>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,340px)] xl:grid-cols-[minmax(0,1fr)_minmax(0,380px)]">
        {view === "passport" ? (
          /* ================= Pasport va bugungi reja ================= */
          <div className="flex min-w-0 flex-col gap-4 sm:pt-16">
            <Passport name={name} no={no ? String(no) : ""} overall={overall} target={profile.target} examDate={profile.examDate} daysLeft={daysLeft} stamps={stamps} />
            <section data-tour="plan" className="glass-3 p-5 sm:p-6">
              <h2 className="text-3xl">Qo‘shimcha mashqlar</h2>
              <div className="mt-4"><PlanRows tasks={tasks.map((t) => ({ ...t, title: `${LABEL[t.skill]}: ${t.title}` }))} isDone={plan.isDone} toggle={plan.toggle} doneCount={tasks.length - left} /></div>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link href="/mocks" className="btn-primary">To&apos;liq mock <ArrowRight className="h-4 w-4" /></Link>
                <Link href="/profile" className="btn-secondary">Maqsad va imtihon sanasi</Link>
              </div>
            </section>
          </div>
        ) : (
        /* ================= Yo'l va bekatlar ================= */
        <section data-tour="plan" className="relative grid grid-cols-[72px_minmax(0,1fr)] sm:grid-cols-[112px_minmax(0,1fr)]" aria-label="Bugungi yo'l">
          <div ref={railRef} className="relative" style={{ height }}>
            <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="absolute inset-0" aria-hidden>
              <path d={path} fill="none" stroke="var(--text)" strokeWidth={width * 0.24} strokeLinecap="round" opacity="0.9" />
              <path d={path} fill="none" stroke="var(--bg)" strokeWidth="2.5" strokeDasharray="9 12" strokeLinecap="round" />
              {tasks.map((t, i) => {
                const y = ROW * (i + 0.5);
                const done = plan.isDone(t);
                return (
                  <g key={t.id}>
                    <circle cx={xAt(y)} cy={y} r={width * 0.17} fill={done ? "var(--accent)" : "var(--bg)"} stroke="var(--text)" strokeWidth="3.5" />
                    {!done && <text x={xAt(y)} y={y} textAnchor="middle" dominantBaseline="central" fontSize={width * 0.17} fontWeight="800" fill="var(--text)">{i + 1}</text>}
                  </g>
                );
              })}
            </svg>
            {/* Bajarilgan bekat belgisi va marra bayrog'i */}
            {tasks.map((t, i) => plan.isDone(t) && <Check key={t.id} className="absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 text-white sm:h-5 sm:w-5" strokeWidth={3.5} style={{ left: xAt(ROW * (i + 0.5)), top: ROW * (i + 0.5) }} />)}
            <span className="absolute grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-ink-900 text-white sm:h-14 sm:w-14" style={{ left: xAt(roadEnd), top: roadEnd }}>
              <Flag className="h-5 w-5 sm:h-6 sm:w-6" fill="currentColor" />
            </span>

            <div ref={catRef} className="absolute left-0 top-0 z-20 w-[84px] will-change-transform sm:w-[112px]">
              {/* Kirish animatsiyasi ichki blokda: tashqi blokning joylashuvini (transform) buzmasligi uchun */}
              <div className={onRoad ? "mascot-hop" : "opacity-0"}>
                {focus && (
                  <div className={cn("absolute left-0 z-10", focus.below ? "top-full mt-1" : "bottom-full mb-1")}>
                    <div className={cn("speech speech-start w-max max-w-[168px] animate-fade-up", focus.below && "speech-up")}>{focus.text}</div>
                  </div>
                )}
                <Mascot pose={focus ? "point" : "climb"} moving={moving} className="h-[84px] w-[84px] sm:h-[112px] sm:w-[112px]" />
              </div>
            </div>
          </div>

          <div className="min-w-0">
            {tasks.map((t, i) => {
              const done = plan.isDone(t);
              const b = bands[t.skill];
              return (
                <div key={t.id} className="flex items-center py-2" style={{ height: ROW }}>
                  <article className={cn("glass-3 flex h-full w-full min-w-0 flex-col justify-between p-4 transition-shadow sm:p-5", ring(t.skill))}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={`/brand/sections/${t.skill}.webp`} alt="" width={56} height={56} className="hidden h-14 w-14 shrink-0 object-contain sm:block" />
                        <div className="min-w-0">
                          <div className="eyebrow truncate text-ink-500">Bekat {i + 1}<span className="hidden sm:inline"> · {EXAM_NOTE[t.skill]}</span></div>
                          <h2 className="truncate text-2xl sm:text-3xl">{LABEL[t.skill]}</h2>
                        </div>
                      </div>
                      <Link href={`/${t.skill}`} className="shrink-0 text-right" title={b === null ? "Hali natija yo'q" : "Oxirgi natijangiz"}>
                        <div className="num text-3xl leading-none sm:text-4xl">{b === null ? "—" : formatBand(b)}</div>
                        <div className="eyebrow mt-1 text-ink-500">band</div>
                      </Link>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        type="button" role="checkbox" aria-checked={done} disabled={!!t.auto}
                        aria-label={`${LABEL[t.skill]}: ${t.title} — bajarildi deb belgilash`}
                        onClick={() => plan.toggle(t.id)}
                        className={cn("grid h-6 w-6 shrink-0 place-items-center rounded-md border-2 transition-colors", done ? "border-brand-500 bg-brand-500 text-white" : "border-ink-900/40 hover:border-ink-900")}
                      >
                        {done && <Check className="h-4 w-4" strokeWidth={3.5} />}
                      </button>
                      <div className="min-w-0 flex-1">
                        <div className={cn("truncate font-bold leading-snug", done && "text-ink-500 line-through")}>{t.title}</div>
                        <div className="truncate text-[13px] text-ink-600">{t.sub}</div>
                      </div>
                      <Link href={t.href} className={cn("btn-sm shrink-0", done ? "btn-ghost" : "btn-primary")}>{done ? "Again" : "Start"}</Link>
                    </div>
                  </article>
                </div>
              );
            })}

            {/* Marra: imtihon kuni */}
            <div className="flex items-center py-2" style={{ height: ROW }}>
              <article data-tour={view === "road" ? "level" : undefined} className={cn("flex h-full w-full min-w-0 flex-col justify-between rounded-[28px] p-4 transition-shadow sm:p-5", ring("exam"))} style={{ backgroundImage: "var(--block-deep)", color: "#ffffff" }}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="eyebrow text-white/60">Marra</div>
                    <h2 className="truncate text-2xl sm:text-3xl">Imtihon kuni</h2>
                    <p className="mt-1 text-sm text-white/75">
                      {daysLeft !== null && daysLeft >= 0
                        ? `${new Date(`${profile.examDate}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })} — ${daysLeft} kun qoldi`
                        : "Sana belgilanmagan. Belgilasangiz, qancha vaqt qolgani ko'rinadi."}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <div className="num text-3xl leading-none sm:text-4xl">{overall === null ? "—" : formatBand(overall)}<span className="text-white/50"> → {formatBand(profile.target)}</span></div>
                    <div className="eyebrow mt-1 text-white/60">overall → target</div>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Link href="/mocks" className="btn btn-sm hover:opacity-90" style={{ background: "#ffffff", color: "#d93d22" }}>To&apos;liq mock <ArrowRight className="h-4 w-4" /></Link>
                  <Link href="/profile" className="btn btn-sm hover:opacity-90" style={{ background: "rgba(255, 255, 255,0.18)", color: "#ffffff" }}>{daysLeft !== null && daysLeft >= 0 ? "Maqsadni o'zgartirish" : "Sanani belgilash"}</Link>
                </div>
              </article>
            </div>
          </div>
        </section>
        )}

        {/* ================= O'ng ustun ================= */}
        <div className="flex min-w-0 flex-col gap-4 lg:pt-2">
          <section className="glass-3 p-5">
            <div className="mb-4 flex items-center justify-between gap-2 border-b border-ink-900/10 pb-3 text-sm font-bold">
              <span className="flex items-center gap-1.5" title="Har kuni kamida bitta mashq yechsangiz, hisob o'sadi"><Flame className="h-5 w-5 text-amber-600" /> {streakDays} {streakDays === 1 ? "day" : "days"}</span>
              <span className="flex items-center gap-1.5" title="Dinar: har bir to'g'ri javob — 10, to'g'ri yechilgan kunlik sinov — 50"><Coins className="h-5 w-5 text-amber-600" /> <span className="num">{points}</span></span>
            </div>
            <MiniCalendar now={now} active={active} marks={marks} />
          </section>

          <section className="glass-3 p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-2xl">Daily Challenge</h2>
              <span className="glass-badge py-1.5 text-xs">+50 dinar</span>
            </div>
            <p className="mt-1 text-sm text-ink-600">Har kuni bitta Reading va bitta Listening savoli.</p>
            <div className="mt-3 grid gap-2">
              {(["reading", "listening"] as const).map((k) => {
                const r = todayDaily[k];
                return (
                  <Link key={k} href="/daily" className="flex items-center justify-between gap-3 rounded-[18px] bg-white/60 px-4 py-3 transition hover:bg-white">
                    <span className="text-lg font-bold">{LABEL[k]}</span>
                    <span className="flex items-center gap-2">
                      {r !== undefined && <span className={cn("chip", r ? "bg-emerald-500/20 text-emerald-800" : "bg-red-500/15 text-red-700")}>{r ? "Solved" : "Missed"}</span>}
                      <ArrowRight className="h-4 w-4 text-ink-500" />
                    </span>
                  </Link>
                );
              })}
            </div>
          </section>

          <section data-tour="skills" className="glass-3 p-5">
            <Link href="/progress" className="flex items-center justify-between gap-2">
              <h2 className="text-2xl">Last results</h2>
              <ArrowRight className="h-5 w-5 text-ink-500" />
            </Link>
            <div className="num mt-3 border-b border-ink-900/10 pb-3 text-center text-6xl">{overall === null ? "—" : formatBand(overall)}</div>
            {ORDER.map((k) => (
              <Link key={k} href={`/${k}`} className="flex items-center justify-between border-b border-ink-900/10 py-2.5 last:border-b-0 hover:text-brand-700">
                <span className="text-lg font-bold">{LABEL[k]}{k === weakest && <span className="chip ml-2 bg-amber-400/40 align-middle text-ink-900">eng zaif</span>}</span>
                <span className="num text-2xl">{bands[k] === null ? "—" : formatBand(bands[k]!)}</span>
              </Link>
            ))}
            {overall === null && <p className="mt-2 text-[13px] text-ink-600">Mock test yechsangiz yoki esse yozsangiz, bandlaringiz shu yerda chiqadi.</p>}
          </section>

          <Link href="/vocab" className="glass-3 flex items-center justify-between gap-3 p-5 transition hover:shadow-lg">
            <div className="min-w-0">
              <h2 className="text-2xl">Vocab</h2>
              <p className="mt-1 text-sm text-ink-600">{due > 0 ? `${due} ta so'z takrorlashni kutmoqda` : "Yangi lug'at mavzusini o'rganing"}</p>
            </div>
            <ArrowRight className="h-5 w-5 shrink-0 text-ink-500" />
          </Link>
        </div>
      </div>
    </Container>
  );
}
