"use client";
import { Reminder } from "./Reminder";
import { useEffect, useState } from "react";
import { GuideVideo } from "../GuideVideo";
import { Celebrate, chime } from "./Celebrate";
import { useNow } from "../useNow";
import { useProfile, useStore } from "@/lib/storage";
import { placement, type Levels } from "@/lib/learning";
import { TelegramField } from "../TelegramField";
import { useUser } from "@/lib/account";
const real =
  "improve borrow clear travel journey agree harmful garden light choice honest change reduce compare explain replace estimate temporary reveal evidence adapt emerge interpret widespread reluctant diminish consequence substantial".split(
    " ",
  );
const fake =
  "glinterp shroven plavish trenful zorment clibber frandish dremple blovent sprolly flintery prindleth".split(
    " ",
  );
const texts = [
  "On Monday morning, Ben visited a small farm near his town. He wanted to buy fresh eggs for his family. The shop was closed, so he walked around the garden while he waited. He saw five hens by the gate. A farmer came out and offered him a basket of red apples. Ben took two apples and thanked her. When the shop opened, he bought a box of eggs and went home by bus. He made lunch with his sister. They saved the fruit for later.",
  "A library in Bristol has begun lending tools to local residents. The scheme opened in May with a collection donated by builders. Although members pay nothing to borrow equipment, they leave a deposit that is returned when each item comes back. Initially the organisers expected drills to be the most popular choice. In practice, ladders were requested far more frequently. To keep the service affordable, volunteers now inspect the tools every Friday. An expansion into nearby towns has been proposed, but the committee will wait until winter before making a decision.",
  "Researchers investigating urban heat compared neighbourhoods with similar population densities but contrasting levels of tree cover. Although satellite observations suggested a substantial cooling effect at midday, street sensors revealed a smaller difference than anticipated. The discrepancy arose partly because satellites measure surface temperatures, whereas pedestrians experience the air above those surfaces. After sunset the pattern varied with wind speed, making comparisons less reliable. The researchers cautioned against extrapolating from a single summer and recommended extending the study to coastal cities, where humidity might modify the relationship. Funding for this extension remains uncertain.",
];
const tasks = [
  [
    "Ben went on Tuesday.|FALSE",
    "He saw five hens.|TRUE",
    "The farmer grew pears.|NOT GIVEN",
    "He travelled home by bus.|TRUE",
  ],
  [
    "Builders donated tools.|TRUE",
    "Members lose their deposit even after returning the tool.|FALSE",
    "Ladders were requested more often than drills.|TRUE",
    "The scheme employs ten people.|NOT GIVEN",
  ],
  [
    "Population density differed greatly.|FALSE",
    "Street sensors suggested less cooling than expected.|TRUE",
    "Wind affected evening comparisons.|TRUE",
    "A university guaranteed funding.|NOT GIVEN",
  ],
  [
    "First name|David",
    "Surname|Okafor",
    "Final number of bikes|3",
    "Requested month|June",
  ],
  [
    "Festival name — ___ Book Festival|Lakeside",
    "Previous venue — public ___|library",
    "Price of a single talk ($)|8",
    "Weekend pass ($)|25",
  ],
  [
    "Insects being kept|bees",
    "Protection from strong ___|wind",
    "Daily need besides food|water",
    "Objects in the shallow dish|stones",
  ],
];
const clips = ["ld-form", "ld-mcq", "ld-note"];
export type Start = Levels & {
  method: string;
  minutes: number;
  at: number;
  basic: boolean;
};
type State = {
  phase: string;
  step?: number;
  later?: number;
  listening?: number;
  errors?: string[];
  minutes: number;
  deck: string[];
  known: string[];
  words: number;
  index: number;
  mid: number;
  reading: number;
  basic: boolean;
  answers: string[];
};
export function Placement({
  diagnostic = false,
  finish,
  min,
}: {
  diagnostic?: boolean;
  finish: (v: Start) => void;
  min: number;
}) {
  const user = useUser(),
    [profile, save] = useProfile();
  const now = useNow();
  const [sound] = useStore("studySound", false);
  const saved = useStore<State>("placementDraft16", {
    phase: "goal",
    minutes: 30,
    deck: [],
    known: [],
    words: 0,
    index: 0,
    mid: 0,
    reading: 1,
    basic: false,
    answers: [],
  });
  const draft = useState<State>(() => ({
    phase: "tasks",
    minutes: 60,
    deck: [
      ...real.slice(0, 8),
      ...real.slice(15, 19),
      ...fake.slice(0, 4),
    ].sort(() => Math.random() - 0.5),
    known: [],
    words: 0,
    index: 0,
    mid: 0,
    reading: 1,
    basic: false,
    answers: [],
  }));
  const [s, write] = diagnostic ? draft : saved;
  const patch = (v: Partial<State>) => write({ ...s, ...v });
  useEffect(() => {
    if (s.phase !== "building") return;
    const t = setTimeout(() => write({ ...s, phase: "ready" }), 3200);
    return () => clearTimeout(t);
  }, [s, write]);
  const step = s.step ?? 0,
    audio = s.index >= 3,
    w = s.deck[s.known.length];
  function mark(yes: boolean) {
    const known = [...s.known, yes ? w : ""];
    if (known.length < 16) return patch({ known });
    const words =
      100 *
      (known.filter((x) => real.includes(x)).length / 12 -
        known.filter((x) => fake.includes(x)).length / 4);
    patch({ known, words, index: 1, phase: "reading" });
  }
  function check() {
    if (step < 2) return patch({ step: step + 1 });
    const missed = tasks[s.index]
      .slice(0, 3)
      .filter(
        (q, i) =>
          q.split("|")[1].toLowerCase() !== s.answers[i]?.trim().toLowerCase(),
      );
    const score = 3 - missed.length,
      errors = [...(s.errors ?? []), ...missed.map((q) => s.index + "|" + q)];
    const reset = { errors, answers: [], step: 0 };
    if (s.index % 3 === 1)
      return patch({
        ...reset,
        mid: score,
        index: s.index + (score >= 2 ? 1 : -1),
      });
    const level = placement(s.mid, score, s.words, min);
    if (audio && diagnostic)
      return finish({
        reading: s.reading,
        listening: level,
        minutes: s.minutes,
        method: "quick",
        basic: s.basic,
        at: Date.now(),
      });
    if (audio) {
      if (sound) chime();
      patch({ ...reset, listening: level, phase: "party" });
    } else
      patch({
        ...reset,
        reading: level,
        basic: s.mid < 2 && score < 2 && s.words < 20,
        index: 4,
        phase: "listening",
      });
  }
  const button = (text: string, phase: string) => (
    <button className="btn-primary w-full" onClick={() => patch({ phase })}>
      {text}
    </button>
  );
  const progress = s.phase === "reading" ? 1 : s.phase === "listening" ? 2 : 0;
  return (
    <section className="card space-y-5 p-5 sm:p-8">
      {!diagnostic && s.phase !== "goal" && (
        <Reminder
          lesson={
            audio
              ? "Listening · 4 daqiqa"
              : "Birinchi kun · rejangizni tayyorlang"
          }
          finished={["party", "ready", "building", "later"].includes(s.phase)}
          days={0}
        />
      )}
      {s.phase === "goal" ? (
        <>
          <h1 className="text-2xl font-bold">Maqsadingiz nima?</h1>
          <p>
            Taxminiy darajangizni aniqlaymiz · 3 ta qisqa vazifa · 10 daqiqa
          </p>
          <label className="block">
            Maqsadli band
            <select
              className="input"
              value={profile.target}
              onChange={(e) => save({ ...profile, target: +e.target.value })}
            >
              {Array.from({ length: 11 }, (_, i) => (
                <option key={i}>{4 + i / 2}</option>
              ))}
            </select>
          </label>
          <label className="block">
            Imtihon sanasi
            <input
              className="input"
              type="date"
              value={profile.examDate}
              onChange={(e) => save({ ...profile, examDate: e.target.value })}
            />
          </label>
          {user && <TelegramField userId={user.id} />}
          <p>Kuniga qancha vaqt ajratasiz?</p>
          <div className="flex flex-wrap gap-2">
            {[30, 60, 120].map((m) => (
              <button
                key={m}
                className={s.minutes === m ? "btn-primary" : "btn-secondary"}
                onClick={() => patch({ minutes: m })}
              >
                {m} daq
              </button>
            ))}
          </div>
          <button
            className="btn-primary w-full"
            onClick={() =>
              patch({
                phase: "intro",
                deck: [
                  ...real.slice(0, 8),
                  ...real.slice(15, 19),
                  ...fake.slice(0, 4),
                ].sort(() => Math.random() - 0.5),
              })
            }
          >
            Davom etish
          </button>
        </>
      ) : s.phase === "intro" ? (
        <>
          <GuideVideo topic="intro-level" />
          <h2>Bugun nega 3 ta vazifa qilamiz?</h2>
          <p>
            So‘z boyligingiz, o‘qish va tinglash ko‘nikmalaringizga mos birinchi
            darsni tanlaymiz.
          </p>
          {button("Tushundim", "tasks")}
        </>
      ) : ["tasks", "reading", "listening"].includes(s.phase) ? (
        <>
          <h2 className="text-xl font-bold">
            {progress
              ? "Barakalla! " + progress + " ta vazifa tayyor"
              : "Rejangizga 3 qadam qoldi"}
          </h2>
          <progress
            className="w-full accent-orange-600"
            value={progress}
            max={3}
          />{" "}
          {Math.round((progress * 100) / 3)}%
          {["So‘zlar · 2 daq", "Reading · 4 daq", "Listening · 4 daq"].map(
            (t, i) => (
              <p key={t}>
                {i < progress ? "✓" : i + 1 + ". "}
                {t}
              </p>
            ),
          )}
          {button(
            progress === 2
              ? "Listeningni hozir qilaman"
              : progress
                ? "Keyingisi · Reading"
                : "Boshlash",
            progress ? "test" : "words",
          )}
          {progress === 2 && s.minutes === 30 && (
            <button
              className="btn-secondary"
              onClick={() =>
                patch({
                  phase: "later",
                  later: Math.floor((Date.now() + 18000000) / 86400000) + 1,
                })
              }
            >
              Ertaga
            </button>
          )}
        </>
      ) : s.phase === "later" ? (
        <>
          {Math.floor((now + 18000000) / 86400000) < (s.later ?? 0) && (
            <p>Bugun tayyor ✓ Ertaga Listening qoldi.</p>
          )}
          {button("Listeningni boshlash", "test")}
        </>
      ) : s.phase === "party" ? (
        <>
          <Celebrate title="Hammasi tugadi! 3 ta vazifa tayyor" />
          {button("Rejamni ko‘rish", "building")}
        </>
      ) : s.phase === "building" ? (
        <p role="status" className="animate-pulse">
          Rejangiz tuzilmoqda… Haftalar va birinchi dars tayyorlanmoqda.
        </p>
      ) : s.phase === "ready" ? (
        <>
          <h2>Taxminiy darajangiz</h2>
          <p>
            Reading · {s.reading} / Listening · {s.listening}
          </p>
          <p>Maqsad · {profile.target}</p>
          <button
            className="btn-primary w-full"
            onClick={() =>
              finish({
                reading: s.reading,
                listening: s.listening!,
                minutes: s.minutes,
                basic: s.basic,
                method: "quick",
                at: Date.now(),
              })
            }
          >
            Haftalar xaritasini ochish
          </button>
        </>
      ) : s.phase === "words" ? (
        <>
          <p>So‘zlar · {s.known.length + 1}/16</p>
          <h2 className="text-3xl">{w}</h2>
          <button className="btn-primary w-full" onClick={() => mark(true)}>
            Bilaman
          </button>
          <button className="btn-secondary w-full" onClick={() => mark(false)}>
            Bilmayman
          </button>
        </>
      ) : (
        <>
          <h2>
            {audio ? "Listening" : "Reading"} · {s.index % 3 === 1 ? 1 : 2}/2 ·
            savol {step + 1}/3
          </h2>
          {audio ? (
            <audio
              key={s.index}
              className="w-full"
              controls
              src={"/audio/listening/" + clips[s.index - 3] + ".mp3"}
            />
          ) : (
            <p className="leading-7">{texts[s.index]}</p>
          )}
          {tasks[s.index].slice(step, step + 1).map((q) => {
            const i = step;
            const change = (v: string) => {
              const answers = s.answers.slice();
              answers[i] = v;
              patch({ answers });
            };
            return (
              <label key={q} className="block">
                {q.split("|")[0]}
                {audio ? (
                  <input
                    className="input"
                    value={s.answers[i] ?? ""}
                    onChange={(e) => change(e.target.value)}
                  />
                ) : (
                  <select
                    className="input"
                    value={s.answers[i] ?? ""}
                    onChange={(e) => change(e.target.value)}
                  >
                    <option value="">Tanlang</option>
                    <option>TRUE</option>
                    <option>FALSE</option>
                    <option>NOT GIVEN</option>
                  </select>
                )}
              </label>
            );
          })}
          <button
            className="btn-primary"
            disabled={!s.answers[step]?.trim()}
            onClick={check}
          >
            Davom etish
          </button>
        </>
      )}
    </section>
  );
}
export function FirstRecall({ at }: { at: number }) {
  const [draft] = useStore<{ errors?: string[] }>("placementDraft16", {});
  const [i, next] = useStore("placementRecall" + at, 0);
  const now = useNow();
  const row = draft.errors?.[i];
  if (
    !row ||
    Math.floor((now + 18000000) / 86400000) <=
      Math.floor((at + 18000000) / 86400000)
  )
    return null;
  const [id, q, a] = row.split("|");
  return (
    <section className="card space-y-3 p-4" key={row}>
      <h3>Birinchi kundan takrorlash</h3>
      {+id < 3 ? (
        <p>{texts[+id]}</p>
      ) : (
        <audio controls src={"/audio/listening/" + clips[+id - 3] + ".mp3"} />
      )}
      <p>{q}</p>
      <details>
        <summary>Javobni esladim</summary>
        {a}
        <button className="btn-secondary" onClick={() => next(i + 1)}>
          Davom etish
        </button>
      </details>
    </section>
  );
}
