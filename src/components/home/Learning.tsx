"use client";
import { StudyCalendar } from "./StudyCalendar";
import { useHidden } from "@/lib/hidden";
import { GuideVideo } from "../GuideVideo";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useAttempts, useProfile, useStore } from "@/lib/storage";
import { supabase, useUser } from "@/lib/account";
import { plan, skills, progress, dayMs, type Exercise } from "@/lib/learning";
import type { Start } from "./Placement";
import { useRules } from "../LearningRules";
import { useNow } from "../useNow";
import { QUESTION_TYPE_LABELS } from "../skills";
import { WeeklyReport } from "../WeeklyReport";
import { RecallList } from "../RecallList";
import { MistakeReview } from "../MistakeReview";
function finishTime() {
  return Date.now();
}
type Session = { at: number; queue: Exercise[] };
type Log = { at: number; note: string; ids: string[] };
const bands = ["", "4–5", "5.5–6.5", "7+"];
export function Learning({ catalog, embedded = false }: { catalog: Exercise[]; embedded?: boolean }) {
  const hidden = useHidden(),
    user = useUser(),
    [profile] = useProfile(),
    now = useNow();
  const [stored, save] = useStore<Start | null>("placement", null);
  const [session, begin] = useStore<Session | null>("activeStudy", null);
  const [log, record] = useStore<Log[]>("studyLog", []);
  const [note, edit] = useStore("studyNote", "");
  const [attempts] = useAttempts();
  const [earned, saveLevels] = useStore("studyLevels", { reading: 0, listening: 0, at: 0, method: "" });
  const { data } = useRules();
  const [due, block] = useState(false);
  const [extra, set] = useState<Exercise[]>([]);
  useEffect(() => {
    if (!user) return;
    let active = true;
    void supabase()
      .from("custom_tests")
      .select(
        "id,title,kind,level:form->level,section:form->section,question_type:form->groups->0->>type,reading:form->reading,listening:form->listening",
      )
      .eq("published", true)
      .eq("exam", "ielts")
      .in("kind", [...skills, "mock"])
      .then(({ data }) => {
        if (active)
          set(
            (data ?? []).flatMap((x): Exercise[] =>
              x.kind === "mock"
                ? skills
                    .filter((k) => Array.isArray(x[k]) && x[k].length)
                    .map((skill) => ({
                      skill,
                      mock: true,
                      id: "custom:" + x.id + ":" + skill,
                      href: "/custom?id=" + x.id + "&part=" + skill,
                      title: x.title,
                      type: "Mock",
                    }))
                : [
                    {
                      id: "custom:" + x.id,
                      href: "/custom?id=" + x.id,
                      skill: x.kind,
                      title: x.title,
                      type: String(x.question_type ?? x.kind),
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
  const start = stored ?? (initial && [1,2,3].includes(initial.reading) && [1,2,3].includes(initial.listening)
    && [30,60,120].includes(initial.minutes) && Number.isFinite(initial.at) ? initial :
    { reading: 1, listening: 1, at: 0, minutes: 30, method: "default", basic: false });
  const all = [...extra, ...catalog.filter((c) => !hidden.has(c.id))],
    history = attempts.filter((a) => a.at >= start.at);
  const status = {
    reading: progress("reading", start.reading, history, all, data.rules),
    listening: progress("listening", start.listening, history, all, data.rules),
  };
  const levels = {
    reading: Math.max(status.reading.level, earned.reading),
    listening: Math.max(status.listening.level, earned.listening),
  };
  const day = (log.length % 7) + 1,
    week = Math.floor(log.length / 7);
  const advanced = skills.filter((k) => levels[k] === 3);
  const mock = advanced.length ? advanced[week % advanced.length] : undefined;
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
      [...new Set(recent.filter((a) => a.kind.startsWith(skill)).flatMap((x) => Object.keys(x.byType ?? {})))].join(
        ",",
      ),
  }));
  const today =
    day === 7
      ? mock
        ? all.filter((x) => x.mock && x.skill === mock).slice(0, 1)
        : mixed
      : plan(start.minutes, day, levels, all, history);
  const queue = session?.queue ?? today;
  let index = 0;
  if (session)
    for (const a of [...history].reverse())
      if (a.at >= session.at && queue[index]?.id === a.refId && (!queue[index].mock || a.mode === "exam")) index++;
  const current = queue[index];
  const tomorrow = plan(start.minutes, (day % 7) + 1, levels, all, history)[0];
  const finished = log[0] && Math.floor((log[0].at + 18000000) / dayMs) >= Math.floor((now + 18000000) / dayMs);
  if (embedded) return <StudyCalendar now={now} day={day} week={week} minutes={start.minutes} exam={profile.examDate}
    finished={!!finished} queue={queue} index={index} previous={log[0]?.note} log={log} />;
  return (
    <main className="mx-auto max-w-2xl space-y-4 px-4 py-6">
      {!log.length && <GuideVideo topic="intro-level" />}
      <h1 className="text-2xl font-bold">Salom{profile.name ? ", " + profile.name : ""}!</h1>
      <section className="card space-y-4 p-5 sm:p-7">
        <div className="grid grid-cols-2 gap-3">
          {skills.map((k) => (
            <div key={k} className="rounded-xl bg-orange-50 p-3">
              <strong className="capitalize">{k}</strong>
              <p>{levels[k]}-daraja</p>
              <small>Taxminan {bands[levels[k]]}</small>
            </div>
          ))}
        </div>
        {start.basic && !log.length && (
          <p>Avval asosiy so‘z va gaplarni mustahkamlashni tavsiya qilamiz. Mashqni hozir ham boshlashingiz mumkin.</p>
        )}
        {finished ? (
          <>
            <h2 className="text-xl font-bold">Bugungi reja tugadi ✓</h2>
            <p>{log[0].note}</p>
            <p>Ertaga — {day === 7 ? "Haftalik tekshiruv" : current?.title}</p>
            {day === 1 && <WeeklyReport archive={log.length / 7} />}
          </>
        ) : (
          <>
            <p>
              {week + 1}-hafta · {day}-kun · {day === 7 ? (mock ? (mock === "reading" ? 60 : 30) : 20) : start.minutes}{" "}
              daqiqa
            </p>
            <p className="text-sm">Tugallangan kunlar · {log.length}</p>
            <progress className="w-full accent-orange-600" max={queue.length + 1} value={index} />
            {day !== 7 && (
              <p className="text-sm">
                {start.minutes === 30
                  ? "5 daq takrorlash · 22 daq mashq · 3 daq yakun"
                  : start.minutes === 60
                    ? "10 daq takrorlash · 25 + 22 daq mashq · 3 daq yakun"
                    : "15 daq takrorlash · 50 + 50 daq mashq · 5 daq yakun"}
              </p>
            )}
            {((day !== 7 && !index) || (day === 7 && !current)) && (
              <RecallList limit={data.max_recall} days={data.recall_days} onDue={block} />
            )}
            <MistakeReview />
            {current ? (
              <>
                <h2 className="text-xl font-bold capitalize">
                  {current.skill} · {current.title}
                </h2>
                <p>
                  {index + 1} / {queue.length} ·{" "}
                  {(QUESTION_TYPE_LABELS as Record<string, string>)[current.type] ?? current.type}
                </p>
                {due && !index ? (
                  <p>Avval takrorlashni tugating.</p>
                ) : (
                  <Link
                    className="btn-primary w-full"
                    href={current.href}
                    onClick={() => {
                      if (!session) begin({ at: Date.now(), queue });
                    }}
                  >
                    {session ? "Davom etish" : "Boshlash"}
                  </Link>
                )}
              </>
            ) : session ? (
              <>
                {day === 7 && <WeeklyReport />}
                <p>Ertaga — {day === 6 ? "Haftalik tekshiruv" : tomorrow?.title}</p>
                <label className="block">
                  Keyingi safar nima qilaman?
                  <input className="input" value={note} maxLength={300} onChange={(e) => edit(e.target.value)} />
                </label>
                <button
                  className="btn-primary w-full"
                  disabled={!note.trim() || (day === 7 && due)}
                  onClick={() => {
                    saveLevels({
                      ...levels,
                      at: finishTime(),
                      method:
                        levels.reading > start.reading || levels.listening > start.listening ? "mock" : start.method,
                    });
                    record([{ at: finishTime(), note, ids: queue.map((x) => x.id) }, ...log]);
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
            {!session && day !== 7 && (
              <div className="flex gap-2">
                {[30, 60, 120].map((m) => (
                  <button
                    key={m}
                    className={start.minutes === m ? "btn-primary" : "btn-secondary"}
                    onClick={() => save({ ...start, minutes: m })}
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
            test = all.find((x) => x.skill === k && x.mock && !p.wins.has(x.id));
          return (
            <details key={k}>
              <summary className="cursor-pointer font-bold capitalize">
                {k} · {p.level === 3 ? "Haftalik mock" : p.ready ? "Mockka tayyorsiz" : "Keyingi daraja"}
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
                  {Math.ceil((p.retry - now) / dayMs)} kundan keyin qayta urinib ko‘ring. {p.weak.join(", ")}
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
