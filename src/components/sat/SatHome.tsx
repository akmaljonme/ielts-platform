"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Coins, Flag, Flame, Trophy } from "lucide-react";
import { supabase } from "@/lib/account";
import { useHidden } from "@/lib/hidden";
import { olympiadHref, olympiadState, useBoard, useOlympiads } from "@/lib/olympiad";
import { cn } from "@/lib/utils";
import { Container } from "../AppShell";
import { BoardTop } from "../dash/StudentBoard";
import { TeacherNotes } from "../TeacherNotes";
import { Mascot } from "./Mascot";
import { MiniCalendar } from "./MiniCalendar";
import { PlanRows } from "./PlanRows";
import { dayKey, usePlan, useSatData } from "./useSatData";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

interface Focus { id: string; text: string; side: "left" | "right"; below: boolean }

/**
 * SAT bosh sahifasi. Chapda bugungi reja, mock va kunlik sinov; o'ngda kalendar, olimpiada va oxirgi mock;
 * o'rtada "zina": pastda birinchi ball, tepada maqsad. Maskot sahifa surilganda zinadan tushadi,
 * to'xtaganda yonidagi blokni ko'rsatib, nima qilishni aytadi.
 */
export function SatHome({ mocks: builtIn }: { mocks: { id: string; title: string }[] }) {
  const d = useSatData();
  const { now, tasks } = d;
  const hidden = useHidden();

  // ---------- Bugungi reja ----------
  const { isDone, toggle, doneCount, nextTask } = usePlan(tasks, now);

  // ---------- Navbatdagi mock ----------
  const [custom, setCustom] = useState<{ id: string; title: string }[]>([]);
  useEffect(() => {
    let on = true;
    void supabase().from("custom_tests").select("id,title").eq("kind", "sat-mock").eq("published", true).order("created_at", { ascending: true })
      .then(({ data }) => on && setCustom((data as { id: string; title: string }[]) ?? []));
    return () => {
      on = false;
    };
  }, []);
  const mockList = useMemo(
    () => [...builtIn.filter((m) => !hidden.has(m.id)).map((m) => ({ ref: m.id, title: m.title, href: `/sat/test/${m.id}` })), ...custom.map((c) => ({ ref: `custom:${c.id}`, title: c.title, href: `/custom?id=${c.id}` }))],
    [builtIn, custom, hidden],
  );
  const solved = new Set(d.attempts.filter((a) => a.kind === "sat-mock").map((a) => a.refId));
  const nextMock = mockList.find((m) => !solved.has(m.ref)) ?? null;
  const mockNo = nextMock ? mockList.indexOf(nextMock) + 1 : mockList.length;

  // ---------- Olimpiada ----------
  const olys = useOlympiads("sat");
  const live = now ? olys?.find((o) => olympiadState(o, now) === "live") : undefined;
  const soon = now ? olys?.filter((o) => olympiadState(o, now) === "soon").at(-1) : undefined;
  const lastDone = now ? olys?.find((o) => olympiadState(o, now) === "done") : undefined;
  const shown = live ?? lastDone;
  const board = useBoard(shown?.id);
  const top3 = (board ?? []).filter((r) => r.place <= 3);
  const mine = (board ?? []).find((r) => r.me);

  // ---------- Kalendar ----------
  const active = useMemo(() => new Set(d.all.map((a) => dayKey(a.at))), [d.all]);
  const marks = useMemo(() => {
    const m: Record<string, string> = {};
    for (const o of olys ?? []) m[dayKey(Date.parse(o.starts_at))] = `Olimpiada: ${o.title}`;
    if (d.profile.examDate) m[d.profile.examDate] = "SAT imtihoni kuni";
    return m;
  }, [olys, d.profile.examDate]);

  // ---------- Zina: birinchi ball (pastda) -> maqsad (tepada) ----------
  const target = d.profile.target;
  const start = d.firstMock?.satScore ?? null;
  const current = d.lastMock?.satScore ?? null;
  const climbed = start !== null && current !== null && target > start ? Math.min(Math.max((current - start) / (target - start), 0), 1) : 0;

  // ---------- Maskot: surilganda zinadan tushadi, to'xtaganda yonidagi blokni ko'rsatadi ----------
  const wrapRef = useRef<HTMLDivElement>(null);
  const ladderRef = useRef<HTMLDivElement>(null);
  const catRef = useRef<HTMLDivElement>(null);
  const [onLadder, setOnLadder] = useState(false);
  const [focus, setFocus] = useState<Focus | null>(null);
  const [moving, setMoving] = useState(false);
  useEffect(() => {
    const ladder = ladderRef.current, cat = catRef.current, wrap = wrapRef.current;
    if (!ladder || !cat || !wrap) return;
    let raf = 0;
    let stop: ReturnType<typeof setTimeout> | undefined;
    let catY = 0;
    let catTop = 0;
    const progress = () => Math.min(Math.max(window.scrollY / Math.max(document.documentElement.scrollHeight - window.innerHeight, 1), 0), 1);
    const place = () => {
      raf = 0;
      if (!ladder.offsetParent) return; // telefonda zina yo'q
      const r = ladder.getBoundingClientRect();
      const mh = cat.offsetHeight;
      // Ko'rinadigan oynaning yuqori qismidan pastki qismiga qarab siljiydi — doim ekranda qoladi
      const y = Math.min(Math.max(window.innerHeight * (0.24 + 0.46 * progress()) - r.top - mh / 2, 0), Math.max(r.height - mh, 0));
      cat.style.transform = `translate(-50%, ${y}px)`;
      catY = r.top + y + mh / 2;
      catTop = y;
    };
    const settle = () => {
      setMoving(false);
      if (!ladder.offsetParent || window.scrollY <= 30) return setFocus(null);
      const mid = ladder.getBoundingClientRect().left + ladder.offsetWidth / 2;
      const cards = [...wrap.querySelectorAll<HTMLElement>("[data-mascot]")].map((el) => ({ el, r: el.getBoundingClientRect() }));
      // Eng pastga tushilganda — kunlik sinov; aks holda maskot ro'parasidagi blok
      const atEnd = progress() > 0.97 ? cards.find((c) => c.el.dataset.mascotId === "daily") : undefined;
      const hit = atEnd ?? cards.filter((c) => c.r.top <= catY && c.r.bottom >= catY).sort((a, b) => Math.abs((a.r.top + a.r.bottom) / 2 - catY) - Math.abs((b.r.top + b.r.bottom) / 2 - catY))[0]
        ?? cards.sort((a, b) => Math.abs((a.r.top + a.r.bottom) / 2 - catY) - Math.abs((b.r.top + b.r.bottom) / 2 - catY))[0];
      if (!hit) return setFocus(null);
      setFocus({ id: hit.el.dataset.mascotId ?? "", text: hit.el.dataset.mascot ?? "", side: (hit.r.left + hit.r.right) / 2 < mid ? "left" : "right", below: catTop < 70 });
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(place);
      setOnLadder(window.scrollY > 30);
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
      clearTimeout(stop);
    };
  }, []);

  const date = now ? new Date(now) : null;
  const hour = date?.getHours() ?? 9;
  const part = hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening";
  const ring = (id: string) => (focus?.id === id ? "outline outline-[3px] outline-offset-2 outline-brand-500" : "");

  return (
    <Container className="max-w-7xl">
      {/* ---------- Salomlashuv: qog'ozdagi kabi yirik "GOOD morning", maskot so'z ustida yotadi ---------- */}
      <header className="relative pb-3 pt-[clamp(48px,6vw,84px)]">
        <h1 className="flex flex-wrap items-end gap-x-[clamp(10px,1.6vw,26px)] gap-y-1" aria-label={`Good ${part}`}>
          <span className="hero-word text-[clamp(84px,13.5vw,196px)]">GOOD</span>
          <span className="relative mb-[0.5vw]">
            {/* Maskot so'z ustida yotib salom beradi; sahifa surilganda zinaga o'tadi */}
            <span className={cn("pointer-events-none absolute bottom-[50%] left-[14%] block transition-all max-sm:bottom-[-12%] max-sm:left-[104%] duration-300", onLadder && "lg:translate-y-3 lg:scale-75 lg:opacity-0")}>
              <span className="absolute bottom-[34%] left-[92%] block max-sm:hidden"><span className="speech speech-left block w-max max-w-[200px]">{d.name ? `Salom, ${d.name}!` : "Salom!"}</span></span>
              <span className="mascot-wobble block"><Mascot pose="lie" className="h-[clamp(92px,10.5vw,150px)] w-[clamp(92px,10.5vw,150px)]" /></span>
            </span>
            <span className="hero-word block text-[clamp(44px,6.6vw,96px)]">{part}</span>
          </span>
        </h1>
        <div className="mt-4 flex flex-wrap items-baseline gap-x-4 gap-y-1 border-t-2 border-ink-900/80 pt-3">
          {date && <div className="text-2xl font-bold sm:text-3xl">{MONTHS[date.getMonth()]} {date.getDate()}, <span className="text-ink-500">{DAYS[date.getDay()]}</span></div>}
          <p className="text-[15px] text-ink-600">
            {nextTask ? `Bugun ${tasks.length - doneCount} ta vazifa kutmoqda — birinchisidan boshlang.` : "Bugungi vazifalar bajarildi. Barakalla!"}
            {d.daysLeft !== null && d.daysLeft >= 0 && ` Imtihongacha ${d.daysLeft} kun.`}
          </p>
        </div>
      </header>

      <BoardTop exam="sat" />
      <TeacherNotes exam="sat" className="mb-3" />

      <div ref={wrapRef} className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_112px_minmax(0,340px)] xl:grid-cols-[minmax(0,1fr)_128px_minmax(0,380px)]">
        {/* ================= Chap ustun ================= */}
        <div className="flex min-w-0 flex-col gap-4">
          <section data-tour="plan" data-mascot-id="plan" data-mascot={nextTask ? `Buni bajarasanmi? "${nextTask.title}"` : "Bugungi reja bajarildi. Zo'r!"} className={cn("glass-3 p-5 transition-shadow sm:p-6", ring("plan"))}>
            <h2 className="text-3xl">Today&apos;s plan</h2>
            <div className="mt-4"><PlanRows tasks={tasks} isDone={isDone} toggle={toggle} doneCount={doneCount} /></div>
            <Link href="/sat/planner" className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-brand-700 hover:underline">Study Planner <ArrowRight className="h-4 w-4" /></Link>
          </section>

          <section data-mascot-id="mock" data-mascot={nextMock ? "To'liq mock yechib ko'rasanmi?" : "Hamma mock yechilgan — qayta urinib ko'r!"} className={cn("glass-3 flex flex-wrap items-center justify-between gap-4 p-5 transition-shadow sm:p-6", ring("mock"))}>
            <div className="min-w-0">
              <div className="eyebrow text-ink-500">Full-length test</div>
              <h2 className="mt-1 truncate text-3xl">{mockList.length ? `Mock test ${mockNo}` : "Mock test"}</h2>
              <p className="mt-1 truncate text-sm text-ink-600">{nextMock ? nextMock.title : mockList.length ? "Hamma mock yechilgan. Qayta yechib, o'sishni ko'ring." : "Hozircha mock test yo'q."}</p>
            </div>
            <Link href={nextMock?.href ?? "/sat/mock"} className="btn-primary shrink-0">Take test <ArrowRight className="h-4 w-4" /></Link>
          </section>

          <section data-mascot-id="daily" data-mascot="Daily Challenge'ni ishlab ko'r — bugungi qiyin savol!" className={cn("glass-3 p-5 transition-shadow sm:p-6", ring("daily"))}>
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-3xl">Daily Challenge</h2>
              <span className="glass-badge py-1.5 text-xs">+50 ochko</span>
            </div>
            <p className="mt-1 text-sm text-ink-600">Har kuni bitta qiyin Math va bitta qiyin English savoli. Ishlay olasizmi?</p>
            <div className="mt-4 grid gap-2.5">
              {([["math", "Math"], ["rw", "R&W"]] as const).map(([k, label]) => {
                const r = d.todayDaily[k];
                return (
                  <Link key={k} href="/sat/daily" className="flex items-center justify-between gap-3 rounded-[18px] bg-white/60 px-4 py-3.5 transition hover:bg-white">
                    <span className="text-xl font-bold">{label}</span>
                    <span className="flex items-center gap-2">
                      {r !== undefined && <span className={cn("chip", r ? "bg-emerald-500/20 text-emerald-800" : "bg-red-500/15 text-red-700")}>{r ? "Solved" : "Missed"}</span>}
                      <span className="chip bg-red-500/15 text-red-700">Hard</span>
                      <ArrowRight className="h-4 w-4 text-ink-500" />
                    </span>
                  </Link>
                );
              })}
            </div>
          </section>

          {/* Telefonda zina o'rniga: maqsadgacha yo'l */}
          <section className="glass-3 p-5 lg:hidden">
            <div className="flex items-end justify-between">
              <div><div className="eyebrow text-ink-500">Start</div><div className="num text-3xl">{start ?? "—"}</div></div>
              {current !== null && <div className="text-center"><div className="eyebrow text-ink-500">Now</div><div className="num text-3xl">{current}</div></div>}
              <div className="text-right"><div className="eyebrow text-ink-500">Target</div><div className="num text-3xl">{target}</div></div>
            </div>
            <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-ink-200"><div className="h-full rounded-full" style={{ width: `${Math.round(climbed * 100)}%`, backgroundImage: "var(--btn-grad)" }} /></div>
          </section>
        </div>

        {/* ================= Zina ================= */}
        <div className="relative hidden lg:flex lg:flex-col">
          <Link href="/sat/planner" title="Maqsad ball — o'zgartirish" className="num block text-center text-[40px] leading-none transition-colors hover:text-brand-600 xl:text-5xl">{target}</Link>
          <div className="eyebrow mt-1 text-center text-ink-500">target</div>
          <div ref={ladderRef} className="relative mx-auto mt-3 w-[84px] flex-1">
            <div className="ladder absolute inset-0" aria-hidden />
            {start !== null && current !== null && current !== start && (
              <div className="absolute left-full ml-1 flex -translate-y-1/2 items-center gap-1 whitespace-nowrap text-xs font-bold text-brand-700" style={{ top: `${(1 - climbed) * 100}%` }} title="Oxirgi mock natijangiz">
                <Flag className="h-4 w-4" fill="currentColor" /> {current}
              </div>
            )}
            <div ref={catRef} className="absolute left-1/2 top-0 z-20 w-[120px] will-change-transform" style={{ transform: "translate(-50%, 0px)" }}>
              {/* Kirish animatsiyasi ichki blokda: tashqi blokning joylashuvini (transform) buzmasligi uchun */}
              <div className={onLadder ? "mascot-hop" : "opacity-0"}>
                {/* Gap pufagi: maskot zinaning tepasida bo'lsa pastida chiqadi — maqsad ballni to'smasin */}
                {focus && (
                  <div className={cn("absolute left-1/2 z-10 -translate-x-1/2", focus.below ? "top-full mt-2" : "bottom-full mb-1")}>
                    <div className={cn("speech w-max max-w-[190px] animate-fade-up", focus.below && "speech-up")}>{focus.text}</div>
                  </div>
                )}
                <Mascot pose={focus ? "point" : "climb"} flip={focus?.side === "left"} moving={moving} className="h-[120px] w-[120px]" />
              </div>
            </div>
          </div>
          <div className="num mt-3 text-center text-[40px] leading-none xl:text-5xl">{start ?? "?"}</div>
          <div className="eyebrow mt-1 text-center text-ink-500">{start === null ? "birinchi mock" : "start"}</div>
        </div>

        {/* ================= O'ng ustun ================= */}
        <div className="flex min-w-0 flex-col gap-4">
          <section data-mascot-id="calendar" data-mascot={d.streakDays > 0 ? `${d.streakDays} kun ketma-ket! Bugun ham uzmaylik.` : "Bugun bitta mashq — va streak boshlanadi!"} className={cn("glass-3 p-5 transition-shadow", ring("calendar"))}>
            <div className="mb-4 flex items-center justify-between gap-2 border-b border-ink-900/10 pb-3 text-sm font-bold">
              <span className="flex items-center gap-1.5" title="Har kuni kamida bitta mashq yechsangiz, hisob o'sadi"><Flame className="h-5 w-5 text-red-600" /> {d.streakDays} {d.streakDays === 1 ? "day" : "days"}</span>
              <span className="flex items-center gap-1.5" title="Ochko: har bir to'g'ri javob — 10, to'g'ri yechilgan kunlik sinov — 50"><Coins className="h-5 w-5 text-amber-500" /> <span className="num">{d.points}</span></span>
            </div>
            <MiniCalendar now={now} active={active} marks={marks} />
            <div className="mt-3 space-y-1.5 border-t border-ink-900/10 pt-3 text-[13px] text-ink-700">
              {d.daysLeft !== null && d.daysLeft >= 0 ? <div>SAT imtihoni: <b>{d.daysLeft} kundan keyin</b></div> : <Link href="/sat/planner" className="block font-semibold text-brand-700 hover:underline">Imtihon sanasini belgilang</Link>}
              {live && <div>Olimpiada hozir ochiq: <b>{live.title}</b></div>}
              {!live && soon && <div>Keyingi olimpiada: <b>{new Date(soon.starts_at).toLocaleDateString("en-GB", { day: "numeric", month: "long" })}</b></div>}
            </div>
          </section>

          <section data-mascot-id="olympiad" data-mascot={live ? "Olimpiada ochiq — qatnashasanmi?" : "Olimpiada reytingida o'rningni ko'r!"} className={cn("glass-3 p-5 transition-shadow", ring("olympiad"))}>
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-2xl">Saturday Olympiad</h2>
              <Trophy className="h-5 w-5 text-amber-500" />
            </div>
            {olys === null ? (
              <div className="mt-3 h-24 animate-pulse rounded-2xl bg-white/50" />
            ) : !shown ? (
              <p className="mt-2 text-sm text-ink-600">{soon ? `Birinchi olimpiada ${new Date(soon.starts_at).toLocaleDateString("en-GB", { day: "numeric", month: "long" })} kuni bo'ladi.` : "Hali olimpiada o'tkazilmagan. E'lon qilinganda shu yerda ko'rinadi."}</p>
            ) : (
              <>
                <p className="mt-1 truncate text-[13px] text-ink-600">{shown.title}{live ? " — hozir ochiq" : ""}</p>
                <ol className="mt-3 space-y-1">
                  {top3.map((r) => (
                    <li key={r.place} className={cn("flex items-center justify-between gap-3 rounded-xl px-3 py-2 text-sm", r.me ? "bg-brand-500/15 font-bold" : "bg-white/50")}>
                      <span className="truncate"><span className="num mr-2">{r.place}.</span>{r.name}{r.me && " (siz)"}</span>
                      <span className="num">{r.sat_score ?? `${r.score}/${r.total}`}</span>
                    </li>
                  ))}
                  {mine && mine.place > 3 && (
                    <li className="flex items-center justify-between gap-3 rounded-xl bg-brand-500/15 px-3 py-2 text-sm font-bold">
                      <span className="truncate"><span className="num mr-2">{mine.place}.</span>{mine.name} (siz)</span>
                      <span className="num">{mine.sat_score ?? `${mine.score}/${mine.total}`}</span>
                    </li>
                  )}
                  {board && board.length === 0 && <li className="rounded-xl bg-white/50 px-3 py-2 text-sm text-ink-600">Hali hech kim topshirmagan.</li>}
                </ol>
                {live && !mine && <Link href={olympiadHref(live)} className="btn-primary btn-sm mt-3">Qatnashish <ArrowRight className="h-4 w-4" /></Link>}
              </>
            )}
            <Link href="/sat/olympiad" className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-brand-700 hover:underline">Weekly Olympiad <ArrowRight className="h-4 w-4" /></Link>
          </section>

          <section data-mascot-id="last" data-mascot={current === null ? "Birinchi mockni yech — darajangni bilamiz!" : `Oxirgi natijang ${current}. Maqsadgacha ${Math.max(target - current, 0)} ball!`} className={cn("glass-3 p-5 transition-shadow", ring("last"))}>
            <Link href="/progress" className="flex items-center justify-between gap-2">
              <h2 className="text-2xl">Last Mock</h2>
              <ArrowRight className="h-5 w-5 text-ink-500" />
            </Link>
            <div className="num mt-3 border-b border-ink-900/10 pb-3 text-center text-6xl">{current ?? "—"}</div>
            {[["R&W", d.lastMock?.satSections?.rw], ["Math", d.lastMock?.satSections?.math]].map(([label, v]) => (
              <div key={String(label)} className="flex items-center justify-between border-b border-ink-900/10 py-2.5 last:border-b-0">
                <span className="text-lg font-bold">{label}</span>
                <span className="num text-2xl">{v ?? "—"}</span>
              </div>
            ))}
            {current === null && <p className="mt-2 text-[13px] text-ink-600">To&apos;liq mock yechsangiz, ballaringiz shu yerda chiqadi.</p>}
          </section>
        </div>
      </div>
    </Container>
  );
}
