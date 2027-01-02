"use client";
import { StudyHours } from "./StudyHours";
import { PersonalDay } from "./PersonalDay";
import { PlanBuilder } from "./PlanBuilder";
import type { Personal } from "@/lib/personal";
import { Reminder } from "./Reminder";
import { StudyCalendar } from "./StudyCalendar";
import { useHidden } from "@/lib/hidden";
import { FirstRecall } from "./Placement";
import { Celebrate, chime } from "./Celebrate";
import { Lesson } from "./Lesson";
import {
  topic,
  groupInfo,
  label,
  firstSection,
  hasFirstSection,
  completeQueue,
} from "@/lib/learning";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useAttempts, useProfile, useStore } from "@/lib/storage";
import { supabase, useUser } from "@/lib/account";
import { plan, skills, progress, dayMs, type Exercise } from "@/lib/learning";
import type { Start } from "./Placement";
import { useRules } from "../LearningRules";
import { useNow } from "../useNow";

import { WeeklyReport } from "../WeeklyReport";
import { RecallList } from "../RecallList";
import { MistakeReview } from "../MistakeReview";
function finishTime() {
  return Date.now();
}
type Session = { minutes?: number; at: number; queue: Exercise[] };
type Log = { at: number; note: string; ids: string[] };
const bands = ["", "4–5", "5.5–6.5", "7+"];
export function Learning({
  catalog,
  embedded = false,
  planner = false,
}: {
  catalog: Exercise[];
  embedded?: boolean;
  planner?: boolean;
}) {
  const [personal, savePlan] = useStore<Personal | null>("personalPlan", null);
  const [building, build] = useState(false);
  const hidden = useHidden(),
    user = useUser(),
    [profile] = useProfile(),
    now = useNow();
  const [stored] = useStore<Start | null>("placement", null);
  const [session, begin] = useStore<Session | null>("activeStudy", null);
  const [log, record] = useStore<Log[]>("studyLog", []);
  const [note, edit] = useStore("studyNote", "");
  const [attempts] = useAttempts();
  const [, saveLevels] = useStore("studyLevels", {
    reading: 0,
    listening: 0,
    at: 0,
    method: "",
  });
  const { data } = useRules();
  const [dayBudget, lock] = useStore("dayBudget", { date: -1, minutes: 0 });
  const [due, block] = useState(true);
  const [sound] = useStore("studySound", false);
  const [lesson, learn] = useStore("lastLesson", "");
  const [schedule, change] = useStore("studyDuration", { from: 0, minutes: 0 });
  const [loaded, ready] = useState(false);
  const [extra, set] = useState<Exercise[]>([]);
  useEffect(() => {
    if (!user) return;
    let active = true;
    void supabase()
      .from("custom_tests")
      .select(
        "id,title,kind,level:form->level,section:form->section,groups:form->groups,audio:form->>audioUrl,reading:form->reading,listening:form->listening",
      )
      .eq("published", true)
      .eq("exam", "ielts")
      .in("kind", [...skills, "mock"])
      .then(({ data }) => {
        if (active) ready(true);
        if (active)
          set(
            (data ?? []).flatMap((x): Exercise[] =>
              x.kind === "mock"
                ? skills
                    .filter((k) => Array.isArray(x[k]) && x[k].length)
                    .map((skill) => ({
                      skill,
                      mock: true,
                      parts:
                        skill === "reading"
                          ? (x.reading as string[]).map((id) => "custom:" + id)
                          : undefined,
                      id: "custom:" + x.id + ":" + skill,
                      href: "/custom?id=" + x.id + "&part=" + skill,
                      title: x.title,
                      type: "Mock",
                    }))
                : x.kind === "listening" &&
                    !Number(x.level) &&
                    hasFirstSection(x.groups, x.audio)
                  ? [firstSection(x.id, x.title)]
                  : [
                      {
                        id: "custom:" + x.id,
                        href: "/custom?id=" + x.id,
                        skill: x.kind,
                        title: x.title,
                        ...groupInfo(x.groups),
                        ...(x.kind === "listening" && !x.audio
                          ? { count: 0 }
                          : {}),
                        section: Number(x.section) || undefined,
                        level: Number(x.level) || undefined,
                      },
                    ],
            ),
          );
      });
    return () => {
      active = false;
    };
  }, [user]);
  if (!now) return null;
  const initial = user?.user_metadata?.initial_placement as Start | undefined;
  const start =
    stored ??
    (initial &&
    [1, 2, 3].includes(initial.reading) &&
    [1, 2, 3].includes(initial.listening) &&
    [30, 60, 120].includes(initial.minutes) &&
    Number.isFinite(initial.at)
      ? initial
      : {
          reading: 1,
          listening: 1,
          at: 0,
          minutes: 30,
          method: "default",
          basic: false,
        });
  const date = Math.floor((now + 18000000) / dayMs);

  const minutes =
    session?.minutes ??
    (dayBudget.date === date ? dayBudget.minutes : undefined) ??
    (schedule.from && date >= schedule.from ? schedule.minutes : start.minutes);
  const all = [...extra, ...catalog.filter((c) => !hidden.has(c.id))],
    history = attempts.filter((a) => a.at >= start.at);
  const calibrationEnd = log.length >= 7 ? log[log.length - 7].at : Infinity;
  const status = {
    reading: progress(
      "reading",
      start.reading,
      history,
      all,
      data.rules,
      calibrationEnd,
    ),
    listening: progress(
      "listening",
      start.listening,
      history,
      all,
      data.rules,
      calibrationEnd,
    ),
  };
  const levels = {
    reading: status.reading.level,
    listening: status.listening.level,
  };
  const day = (log.length % 7) + 1,
    week = Math.floor(log.length / 7);
  const recent = history.filter((x) => x.at >= (log[6]?.at ?? start.at));
  const mixed: Exercise[] = skills.map((skill) => ({
    skill,
    id: "weekly-" + skill,
    title: "Haftalik tekshiruv",
    type: "Aralash",
    href:
      "/weekly?skill=" +
      skill +
      "&types=" +
      [
        ...new Set(
          recent
            .filter((a) => a.kind.startsWith(skill))
            .flatMap((x) => Object.keys(x.byType ?? {})),
        ),
      ].join(","),
  }));
  const final =
    !!profile.examDate &&
    Date.parse(profile.examDate) - now < 14 * dayMs &&
    Date.parse(profile.examDate) >= now;
  const today =
    day === 7 ? mixed : plan(minutes, day, levels, all, history, week, final);
  const queue = completeQueue(session?.queue, today, minutes, day);
  let index = 0;
  if (session)
    for (const a of [...history].reverse())
      if (
        a.at >= session.at &&
        queue[index]?.id === a.refId &&
        (!queue[index].mock || a.mode === "exam")
      )
        index++;
  const current = queue[index];
  const finished =
    !!log[0] && Math.floor((log[0].at + 18000000) / dayMs) >= date;
  const nextDay = finished ? day : (day % 7) + 1;
  const nextSkill = nextDay % 2 ? "reading" : "listening";
  const tomorrow =
    nextDay === 7
      ? "Haftalik tekshiruv"
      : topic(
          nextSkill,
          levels[nextSkill],
          week + Number(!finished && day === 7),
        );
  const key = [log.length, index, current?.id].join(":");
  const missing =
    day !== 7 &&
    !queue.some((q) => q.mock) &&
    queue.length <
      (levels.reading === 3 && levels.listening === 3
        ? 1
        : minutes === 120
          ? 4
          : minutes === 60
            ? 2
            : 1);
  const firstDay =
    start.method === "quick" &&
    Math.floor((start.at + 18000000) / dayMs) === date &&
    !log.length;
  const focus =
    day === 7
      ? "Haftalik tekshiruv"
      : current?.mock
        ? current.title
        : current?.skill === "reading" && levels.reading === 1
          ? label(current.type)
          : topic(
              current?.skill ?? (day % 2 ? "reading" : "listening"),
              levels[current?.skill ?? (day % 2 ? "reading" : "listening")],
              week,
            );
  const streak = log.findIndex(
    (l, i) =>
      Math.floor((l.at + 18000000) / dayMs) !== date - i - Number(!finished),
  );
  const run = streak < 0 ? log.length : streak;
  const map = (
    <section className="card mb-4 space-y-3 p-5">
      <h2 className="text-xl font-bold">Sizning yo‘lingiz · taxminiy daraja</h2>
      <div className="grid grid-cols-2 gap-3">
        {skills.map((k) => (
          <div key={k} className="rounded-2xl bg-orange-500/10 p-3">
            <strong className="capitalize">
              {k} · {levels[k]}
            </strong>
            <p>Band {bands[levels[k]]}</p>
            <small>
              {status[k].ready
                ? "O‘tish mockiga tayyorsiz"
                : levels[k] === 1 && k === "reading"
                  ? (status[k].remaining.length || 5) + " ta tur qoldi"
                  : status[k].remaining[0] || "Mashqlarni davom ettiring"}
            </small>
          </div>
        ))}
      </div>
      {Array.from(
        { length: levels.reading === 1 || levels.listening === 1 ? 5 : 4 },
        (_, i) =>
          week -
          (week % (levels.reading === 1 || levels.listening === 1 ? 5 : 4)) +
          i,
      ).map((w) => (
        <div
          key={w}
          className={
            "grid grid-cols-[auto_1fr_1fr] gap-3 rounded-xl p-2 text-sm " +
            (w === week ? "bg-orange-500/15 font-bold" : "")
          }
        >
          <span>{w + 1}-hafta</span>
          {skills.map((k) => (
            <span key={k}>{topic(k, levels[k], w)}</span>
          ))}
        </div>
      ))}
    </section>
  );
  if (user && !loaded && !session) return <p>Reja yuklanmoqda…</p>;
  if (personal && !planner && (embedded || !session))
    return (
      <section className="card p-5">
        <h2 className="mb-3 text-xl font-bold">Bugungi mashqlar</h2>
        <PersonalDay p={personal} n={date} all={all} today={date} />
      </section>
    );
  if (planner && building)
    return (
      <div className="plan-sky">
        <PlanBuilder
          today={date}
          min={data.rules.words}
          previous={personal}
          save={savePlan}
          close={() => build(false)}
        />
      </div>
    );
  if (planner)
    return (
      <div className="plan-sky">
        <div className="mx-auto flex max-w-[1260px] flex-wrap items-center justify-between gap-3 py-6">
          <div>
            <h1 className="text-3xl font-bold">
              Salom{profile.name ? ", " + profile.name : ""}!
            </h1>
            <p className="mt-1">IELTS uchun o‘quv rejangiz</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button className="btn-primary" onClick={() => build(true)}>
              {personal ? "Rejani qayta tuzish" : "+ Reja yaratish"}
            </button>
            {personal && (
              <StudyHours p={personal} today={date} save={savePlan} />
            )}
            <button
              className="btn-secondary"
              onClick={() => {
                const details =
                  document.querySelector<HTMLDetailsElement>("#calendar-sync");
                if (details) {
                  details.open = true;
                  details.scrollIntoView({ block: "start" });
                }
              }}
            >
              Google Calendar
            </button>
          </div>
        </div>
        <StudyCalendar
          personal={personal}
          catalog={all}
          now={now}
          day={day}
          week={week}
          minutes={personal?.minutes ?? minutes}
          exam={profile.examDate}
          finished={finished}
          queue={queue}
          index={index}
          previous={log[0]?.note}
          log={log}
        />
      </div>
    );
  if (embedded)
    return (
      <>
        <section className="card mb-4 space-y-3 p-6">
          <p className="eyebrow">
            {week + 1}-hafta · {day}-kun · {minutes} daqiqa
          </p>
          <h2 className="text-3xl font-bold">
            {finished || firstDay ? "Bugun tayyor ✓" : focus}
          </h2>
          {finished ? (
            <p>Ertaga · {tomorrow}</p>
          ) : (
            <p>
              {firstDay
                ? "Birinchi dars · " + focus
                : "Takrorlash → dars → mashq → tahlil → yakun"}
            </p>
          )}
          {!finished && (!firstDay || minutes > 30) && (
            <Link className="btn-primary w-full" href="/study">
              {session
                ? "Davom etish"
                : firstDay
                  ? "Hozir birinchi darsni boshlash"
                  : "Boshlash"}
            </Link>
          )}
        </section>
        <Reminder
          lesson={focus + " · " + minutes + " daqiqa"}
          finished={finished || firstDay}
          days={log.length}
          run={run}
          levels={levels.reading + "-" + levels.listening}
        />
        <Link
          href="/planner"
          className="card mb-4 flex items-center justify-between gap-3 p-5 font-bold"
        >
          <span>O‘quv rejasi · Taqvim va eslatmalar</span>
          <span aria-hidden>↗</span>
        </Link>
        {map}
      </>
    );
  return (
    <main className="mx-auto max-w-2xl space-y-4 px-4 py-6">
      <Reminder
        lesson={focus + " · " + minutes + " daqiqa"}
        finished={finished}
        days={log.length}
        run={run}
        levels={levels.reading + "-" + levels.listening}
      />
      {start.method === "quick" && <FirstRecall at={start.at} />}
      <h1 className="text-2xl font-bold">
        Salom{profile.name ? ", " + profile.name : ""}!
      </h1>
      <section className="card space-y-4 p-5 sm:p-7">
        <div className="grid grid-cols-2 gap-3">
          {skills.map((k) => (
            <div key={k} className="rounded-xl bg-orange-500/10 p-3">
              <strong className="capitalize">{k}</strong>
              <p>{levels[k]}-daraja</p>
              <small>Taxminan {bands[levels[k]]}</small>
            </div>
          ))}
        </div>
        {start.basic && !log.length && (
          <p>
            Avval asosiy so‘z va gaplarni mustahkamlashni tavsiya qilamiz.
            Mashqni hozir ham boshlashingiz mumkin.
          </p>
        )}
        {finished ? (
          <>
            <Celebrate title="Bugun tayyor ✓" />
            <p>{log[0].note}</p>
            <p>Ertaga — {tomorrow}</p>
            {day === 1 && <WeeklyReport archive={log.length / 7} />}
          </>
        ) : (
          <>
            <p>
              {week + 1}-hafta · {day}-kun · {minutes} daqiqa
            </p>
            <p className="text-sm">Tugallangan kunlar · {log.length}</p>
            <progress
              className="w-full accent-orange-600"
              max={queue.length + 1}
              value={index}
            />
            {day !== 7 && (
              <p className="text-sm">
                {minutes === 30
                  ? "5 daq takrorlash · 3 daq dars · 12 daq mashq · 7 daq tahlil · 3 daq yakun"
                  : minutes === 60
                    ? "10 daq takrorlash · 25 + 3 daq dars · 12 daq mashq · 7 daq tahlil · 3 daq yakun"
                    : "15 daq takrorlash · 50 + 50 daq mashq · 5 daq yakun"}
              </p>
            )}
            {(!index || (day === 7 && !current)) && (
              <RecallList
                limit={Math.min(10, data.max_recall)}
                days={data.recall_days}
                onDue={block}
              />
            )}
            <MistakeReview />
            {missing && (
              <p role="status">
                Rejaga mos yangi to‘plam yetishmayapti. Faqat mavjud mashqlar
                ko‘rsatiladi.
              </p>
            )}
            {current ? (
              <>
                <h2 className="text-xl font-bold capitalize">
                  {current.skill} · {label(current.title)}
                </h2>
                <p>
                  {index + 1} / {queue.length} · {label(current.type)}{" "}
                  {current.seconds
                    ? " · " + current.seconds / 60 + " daqiqa"
                    : ""}
                  {current.count ? " · " + current.count + " savol" : ""}
                </p>
                {due && !index ? (
                  <p>Avval takrorlashni tugating.</p>
                ) : day !== 7 && !current.mock && lesson !== key ? (
                  <>
                    <Lesson q={current} week={week} />
                    <button
                      className="btn-primary w-full"
                      onClick={() => {
                        learn(key);
                        if (!session || queue.length !== session.queue.length)
                          begin({
                            at: session?.at ?? finishTime(),
                            queue,
                            minutes,
                          });
                      }}
                    >
                      Tushundim, mashqqa o‘tish
                    </button>
                  </>
                ) : (
                  <Link
                    className="btn-primary w-full"
                    href={current.href}
                    onClick={() => {
                      if (!session || queue.length !== session.queue.length)
                        begin({
                          at: session?.at ?? finishTime(),
                          queue,
                          minutes,
                        });
                    }}
                  >
                    {session ? "Davom etish" : "Boshlash"}
                  </Link>
                )}
              </>
            ) : session ? (
              <>
                {day === 7 && <WeeklyReport />}
                <p>Ertaga — {tomorrow}</p>
                <label className="block">
                  Bugungi bitta qoida · keyingi safar nima qilaman?
                  <input
                    className="input"
                    value={note}
                    maxLength={300}
                    onChange={(e) => edit(e.target.value)}
                  />
                </label>
                <button
                  className="btn-primary w-full"
                  disabled={!note.trim() || (day === 7 && due)}
                  onClick={() => {
                    if (sound) chime();
                    saveLevels({
                      ...levels,
                      at: finishTime(),
                      method:
                        levels.reading > start.reading ||
                        levels.listening > start.listening
                          ? "mock"
                          : start.method,
                    });
                    record([
                      { at: finishTime(), note, ids: queue.map((x) => x.id) },
                      ...log,
                    ]);
                    begin(null);
                    edit("");
                  }}
                >
                  Kunni yakunlash
                </button>
              </>
            ) : (
              <p>Darajangiz uchun to‘plam topilmadi.</p>
            )}
            {day !== 7 && (
              <div className="flex flex-wrap gap-2">
                <p className="w-full">Ertadan boshlab</p>
                {[30, 60, 120].map((m) => (
                  <button
                    key={m}
                    className={
                      (schedule.minutes || minutes) === m
                        ? "btn-primary"
                        : "btn-secondary"
                    }
                    onClick={() => {
                      lock({ date, minutes });
                      change({ from: date + 1, minutes: m });
                    }}
                  >
                    {m} daq
                  </button>
                ))}
              </div>
            )}
          </>
        )}
        {skills.map((k) => {
          const p = status[k],
            test = all.find(
              (x) => x.skill === k && x.mock && !p.wins.has(x.id),
            );
          return (
            <details key={k}>
              <summary className="cursor-pointer font-bold capitalize">
                {k} ·{" "}
                {p.level === 3
                  ? "Haftalik mock"
                  : p.ready
                    ? "Mockka tayyorsiz"
                    : "Keyingi daraja"}
              </summary>
              <p>{p.remaining.join(" · ")}</p>
              {!p.remaining.length && !p.ready && p.level === 1 && (
                <p>
                  {k === "reading"
                    ? data.rules.reading + "% · " + data.rules.sample + " javob"
                    : data.rules.strong + " ta kuchli to‘plam"}
                </p>
              )}
              {p.retry > now ? (
                <p>
                  {Math.ceil((p.retry - now) / dayMs)} kundan keyin qayta urinib
                  ko‘ring. {p.weak.map(label).join(", ")}
                </p>
              ) : (
                (p.ready || p.level > 1) &&
                test && (
                  <Link href={test.href} className="btn-secondary">
                    Mockni boshlash
                  </Link>
                )
              )}
            </details>
          );
        })}
      </section>
    </main>
  );
}
