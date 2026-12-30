"use client";
import { useState } from "react";
import { useProfile, useStore } from "@/lib/storage";
import { fromBand, placement, skills, type Levels } from "@/lib/learning";
import { TelegramField } from "../TelegramField";
import { useUser } from "@/lib/account";
const real =
  "improve borrow clear travel journey agree harmful garden light choice honest change reduce compare explain replace estimate temporary reveal evidence adapt emerge interpret widespread reluctant diminish consequence substantial".split(
    " ",
  );
const fake =
  "glinterp shroven plavish trenful zorment clibber frandish dremple blovent sprolly flintery prindleth".split(" ");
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
  ["First name|David", "Surname|Okafor", "Final number of bikes|3", "Requested month|June"],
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
export type Start = Levels & { method: string; minutes: number; at: number; basic: boolean };
type State = {
  phase: string;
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
export function Placement({ finish, min }: { finish: (v: Start) => void; min: number }) {
  const user = useUser(),
    [profile, save] = useProfile();
  const [bands, setBands] = useState({ reading: 5.5, listening: 5.5 });
  const [s, write] = useStore<State>("placementDraft", {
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
  const patch = (v: Partial<State>) => write({ ...s, ...v });
  function done(reading: number, listening: number, basic = false) {
    finish({ reading, listening, basic, method: s.phase, minutes: s.minutes, at: Date.now() });
  }
  const w = s.deck[s.known.length],
    audio = s.index >= 3;
  function mark(yes: boolean) {
    const known = [...s.known, yes ? w : ""];
    if (known.length < 40) return patch({ known });
    const words =
      100 * (known.filter((x) => real.includes(x)).length / 28 - known.filter((x) => fake.includes(x)).length / 12);
    patch({ known, words, phase: "test", index: 1 });
  }
  function check() {
    const score = tasks[s.index].filter(
      (q, i) => q.split("|")[1].toLowerCase() === s.answers[i]?.trim().toLowerCase(),
    ).length;
    if (s.index % 3 === 1) return patch({ mid: score, index: s.index + (score >= 3 ? 1 : -1), answers: [] });
    const level = placement(s.mid, score, s.words, min),
      basic = s.basic || (s.mid < 3 && score < 3 && s.words < 20);
    if (audio) done(s.reading, level, basic);
    else patch({ reading: level, basic, index: 4, answers: [] });
  }
  return (
    <section className="card space-y-5 p-5 sm:p-8">
      {s.phase === "goal" ? (
        <>
          <h1 className="text-2xl font-bold">Maqsadingiz nima?</h1>
          <p>Taxminiy darajangizni aniqlaymiz · 12 daqiqa</p>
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
          <div className="flex gap-2">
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
            onClick={() => patch({ phase: "words", deck: [...real, ...fake].sort(() => Math.random() - 0.5) })}
          >
            Darajani aniqlash
          </button>
          <button className="btn-secondary w-full" onClick={() => patch({ phase: "bands" })}>
            IELTS natijam bor
          </button>
          <button className="btn-secondary w-full" onClick={() => patch({ phase: "samples" })}>
            Matn orqali tanlash
          </button>
        </>
      ) : s.phase === "bands" ? (
        <>
          {skills.map((k) => (
            <label key={k} className="block capitalize">
              {k}
              <select className="input" value={bands[k]} onChange={(e) => setBands({ ...bands, [k]: +e.target.value })}>
                {Array.from({ length: 19 }, (_, i) => (
                  <option key={i}>{i / 2}</option>
                ))}
              </select>
            </label>
          ))}
          <button className="btn-primary" onClick={() => done(fromBand(bands.reading), fromBand(bands.listening))}>
            Natijamni saqlash
          </button>
        </>
      ) : s.phase === "samples" ? (
        <>
          <h2>Bemalol tushungan eng murakkab matnni tanlang</h2>
          {texts.map((t, i) => (
            <button
              key={i}
              className="rounded-xl border p-4 text-left hover:border-orange-500"
              onClick={() => done(i + 1, i + 1)}
            >
              {t}
            </button>
          ))}
        </>
      ) : s.phase === "words" ? (
        <>
          <p>Lug‘at · {s.known.length + 1}/40 · 3 daqiqa</p>
          <h2 className="py-10 text-center text-3xl font-bold">{w}</h2>
          <button className="btn-primary w-full" onClick={() => mark(true)}>
            Bilaman
          </button>
          <button className="btn-secondary w-full" onClick={() => mark(false)}>
            Bilmayman
          </button>
        </>
      ) : (
        <>
          <h2 className="text-xl font-bold">
            {audio ? "Listening" : "Reading"} · {s.index % 3 === 1 ? 1 : 2}/2 · jami 4 daqiqa
          </h2>
          {audio ? (
            <audio className="w-full" controls src={"/audio/listening/" + clips[s.index - 3] + ".mp3"} />
          ) : (
            <p className="leading-7">{texts[s.index]}</p>
          )}
          {tasks[s.index].map((q, i) => {
            const change = (v: string) => {
              const answers = s.answers.slice();
              answers[i] = v;
              patch({ answers });
            };
            return (
              <label key={q} className="block">
                {q.split("|")[0]}
                {audio ? (
                  <input className="input" value={s.answers[i] ?? ""} onChange={(e) => change(e.target.value)} />
                ) : (
                  <select className="input" value={s.answers[i] ?? ""} onChange={(e) => change(e.target.value)}>
                    <option value="">Tanlang</option>
                    <option>TRUE</option>
                    <option>FALSE</option>
                    <option>NOT GIVEN</option>
                  </select>
                )}
              </label>
            );
          })}
          <button className="btn-primary" onClick={check}>
            Davom etish
          </button>
        </>
      )}
      {s.phase !== "goal" && (
        <button
          className="btn-secondary"
          onClick={() => patch({ phase: "goal", known: [], answers: [], basic: false })}
        >
          Boshiga qaytish
        </button>
      )}
    </section>
  );
}
