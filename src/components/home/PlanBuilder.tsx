"use client";
import { useState } from "react";
import { Placement } from "./Placement";
import { aiFetch } from "@/lib/account";
import { areas, basicPhases, type Personal } from "@/lib/personal";
import { DAY, dateKey } from "@/lib/schedule";
import { useProfile, useStore } from "@/lib/storage";
import { fromBand } from "@/lib/learning";
import type { Start } from "./Placement";
const days = ["Yak", "Du", "Se", "Cho", "Pay", "Ju", "Sha"];
export function PlanBuilder({
  today,
  previous,
  save,
  close,
  min,
}: {
  today: number;
  previous: Personal | null;
  save: (p: Personal) => void;
  close: () => void;
  min: number;
}) {
  const [profile, update] = useProfile(),
    [, place] = useStore<Start | null>("placement", null);
  const [step, go] = useState(0),
    [bands, set] = useState(previous?.bands ?? [-1, -1, -1, -1]),
    [target, aim] = useState(previous?.target ?? profile.target),
    [exam, date] = useState(
      profile.examDate > dateKey(today) ? profile.examDate : "",
    ),
    [minutes, budget] = useState(previous?.minutes ?? 60),
    [weekdays, select] = useState(previous?.weekdays ?? [1, 2, 3, 4, 5, 6, 0]),
    [clock, time] = useStore("study-clock", "18:00"),
    [hour, hours] = useState(clock),
    [busy, wait] = useState(false),
    [error, fail] = useState(""),
    [tested, test] = useState(false);
  const end = Date.parse(exam) / DAY,
    count = end - today;
  const sessions =
    count > 0 && count <= 3653
      ? Array.from({ length: count }, (_, i) =>
          new Date((today + i) * DAY).getUTCDay(),
        ).filter((d) => weekdays.includes(d)).length
      : 0;
  function score(
    label: string,
    value: number,
    change: (n: number) => void,
    lowest = 0,
  ) {
    return (
      <label className="block text-sm font-semibold">
        {label}
        <select
          className="input mt-1 w-full"
          value={value}
          onChange={(e) => change(Number(e.target.value))}
        >
          <option value={-1} disabled>
            Ballni tanlang
          </option>
          {Array.from({ length: 19 }, (_, i) => i / 2)
            .filter((n) => n >= lowest)
            .map((n) => (
              <option key={n} value={n}>
                {n.toFixed(1)}
              </option>
            ))}
        </select>
      </label>
    );
  }
  async function create(local = false) {
    if (!sessions || !hour || busy) return;
    wait(true);
    try {
      let phases = basicPhases(bands, target);
      if (!local) {
        const res = await aiFetch(
          "/api/ai/planner",
          { bands, target, minutes, days: count, sessions },
          AbortSignal.timeout(60000),
        );
        const data = await res.json();
        if (!res.ok || data.phases?.length !== 3)
          throw Error(data.error || "AI reja tuza olmadi.");
        phases = data.phases;
      }
      update({ ...profile, target, examDate: exam });
      time(hour);
      place({
        reading: fromBand(bands[0]),
        listening: fromBand(bands[1]),
        method: tested ? "quick" : "manual",
        at: Date.now(),
        basic: bands[0] < 4,
        minutes,
      });
      save({
        start: today,
        end,
        minutes,
        target,
        bands,
        weekdays,
        phases,
        source: local ? "local" : "ai",
      });
      close();
    } catch (e) {
      fail(
        e instanceof Error && e.name === "Error"
          ? e.message
          : "AI bilan aloqa uzildi. Qayta urinib ko‘ring.",
      );
    } finally {
      wait(false);
    }
  }
  return (
    <section className="study-box mx-auto max-w-2xl space-y-5 rounded-3xl p-5 sm:p-8">
      <div className="flex items-center justify-between">
        <span className="eyebrow">
          IELTS Academic · {step === 0 ? 1 : step === 3 ? 3 : 2} / 3
        </span>
        <button disabled={busy} onClick={close}>
          Yopish
        </button>
      </div>
      {step === 0 ? (
        <>
          <h2 className="text-2xl font-bold">
            Hozirgi darajangizni qanday aniqlaymiz?
          </h2>
          <button className="btn-primary w-full" onClick={() => go(1)}>
            Diagnostik test
          </button>
          <p>
            Lug‘at, Reading va Listening bo‘yicha taxminan 10 daqiqa. Writing va
            Speaking ballarini o‘zingiz belgilaysiz.
          </p>
          <button
            className="btn-secondary w-full"
            onClick={() => {
              test(false);
              go(2);
            }}
          >
            Ballarni qo‘lda kiritish
          </button>
        </>
      ) : step === 1 ? (
        <Placement
          diagnostic
          min={min}
          finish={(r) => {
            set(
              [0, 1]
                .map((i) => [0, 4.5, 6, 7][i ? r.listening : r.reading])
                .concat(bands.slice(2)),
            );
            test(true);
            go(2);
          }}
        />
      ) : step === 2 ? (
        <>
          <h2 className="text-2xl font-bold">
            {tested ? "Diagnostika natijasi" : "Hozirgi IELTS ballaringiz"}
          </h2>
          {tested && (
            <p>
              Reading va Listening uchun qisqa testdan taxminiy ball qo‘ydik. Bu
              rasmiy IELTS bahosi emas. Kerak bo‘lsa tuzating va qolgan ikki
              ballni kiriting.
            </p>
          )}
          <div className="grid grid-cols-2 gap-4">
            {areas.map((a, i) => (
              <div key={a}>
                {score(a, bands[i], (v) =>
                  set(bands.map((b, j) => (j === i ? v : b))),
                )}
              </div>
            ))}
          </div>
          <button
            className="btn-primary"
            disabled={bands.some((b) => b < 0)}
            onClick={() => go(3)}
          >
            Davom etish
          </button>
        </>
      ) : (
        <fieldset disabled={busy} className="space-y-4">
          <h2 className="text-2xl font-bold">Imtihongacha qancha vaqt bor?</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-sm font-semibold">
              Imtihon sanasi
              <input
                className="input mt-1 w-full"
                type="date"
                min={dateKey(today + 1)}
                max={dateKey(today + 3653)}
                value={exam}
                onChange={(e) => date(e.target.value)}
              />
            </label>
            {score("Maqsadli ball", target, aim, 1)}
          </div>
          <p>O‘qish kunlari</p>
          <div className="flex flex-wrap gap-1">
            {[1, 2, 3, 4, 5, 6, 0].map((d) => (
              <button
                key={d}
                aria-pressed={weekdays.includes(d)}
                className="rounded-xl border px-3 py-2 aria-pressed:bg-sky-800 aria-pressed:text-white"
                onClick={() =>
                  select(
                    weekdays.includes(d)
                      ? weekdays.filter((x) => x !== d)
                      : [...weekdays, d],
                  )
                }
              >
                {days[d]}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-4">
            <label>
              Toshkent vaqti
              <input
                className="input"
                type="time"
                step={900}
                value={hour}
                onChange={(e) => hours(e.target.value)}
              />
            </label>
            <label>
              Dars davomiyligi
              <select
                className="input"
                value={minutes}
                onChange={(e) => budget(+e.target.value)}
              >
                {[30, 60, 120].map((m) => (
                  <option key={m} value={m}>
                    {m} daqiqa
                  </option>
                ))}
              </select>
            </label>
          </div>
          <p>
            {sessions
              ? count +
                " kun ichida " +
                sessions +
                " ta dars · jami " +
                (sessions * minutes) / 60 +
                " soat"
              : "Kelajakdagi sana va kamida bitta mos o‘qish kunini tanlang."}
          </p>
          <button
            disabled={!sessions || !hour}
            className="btn-primary w-full"
            onClick={() => create()}
          >
            {busy ? "Reja tuzilmoqda…" : "AI bilan reja tuzish"}
          </button>
          {error && (
            <>
              <p role="alert">{error}</p>
              <button
                disabled={!sessions || !hour}
                className="btn-secondary"
                onClick={() => create(true)}
              >
                AI’siz namunaviy reja tuzish
              </button>
            </>
          )}
        </fieldset>
      )}
      {step > 0 && (
        <button
          className="btn-ghost"
          disabled={busy}
          onClick={() => go(step === 3 ? 2 : 0)}
        >
          Orqaga
        </button>
      )}
    </section>
  );
}
