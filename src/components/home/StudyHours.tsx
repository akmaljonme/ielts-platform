"use client";
import { useState, useRef } from "react";
import { Clock3, X } from "lucide-react";
import { useStore } from "@/lib/storage";
import { nextLesson, type Personal } from "@/lib/personal";
const names = ["Yak", "Du", "Se", "Cho", "Pay", "Ju", "Sha"];
const clock = (m: number) =>
  String(Math.floor(m / 60)).padStart(2, "0") +
  ":" +
  String(m % 60).padStart(2, "0");
export function StudyHours({
  p,
  today,
  save,
}: {
  p: Personal;
  today: number;
  save: (p: Personal) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [time, write] = useStore("study-clock", "18:00");
  const [at, set] = useState(time),
    [minutes, budget] = useState(p.minutes),
    [days, choose] = useState(p.weekdays);
  const [h, m] = at.split(":").map(Number);
  const start = h * 60 + m;
  const valid =
    !!at &&
    start + minutes <= 1440 &&
    nextLesson({ ...p, weekdays: days }, today) !== null;
  return (
    <>
      <button
        className="btn-secondary"
        onClick={() => {
          set(time);
          budget(p.minutes);
          choose(p.weekdays);
          dialog.current?.showModal();
        }}
      >
        <Clock3 size={16} />
        Dars vaqti
      </button>
      <dialog
        ref={dialog}
        aria-label="Dars vaqti"
        className="study-box paper-solid fixed inset-0 m-auto w-[min(94vw,760px)] max-h-[88dvh] overflow-auto rounded-3xl p-5 shadow-xl backdrop:bg-[rgba(0,0,0,0.5)]"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">Dars vaqti</h2>
          <button aria-label="Yopish" onClick={() => dialog.current?.close()}>
            <X />
          </button>
        </div>
        <p className="my-3 text-sm">
          Hafta kunlarini tanlang. Boshlanish vaqti barcha tanlangan kunlarga
          qo‘llanadi.
        </p>
        <div className="flex flex-wrap items-center gap-4 text-sm">
          <label>
            Toshkent vaqti{" "}
            <select
              className="rounded-lg border bg-transparent p-2"
              value={at}
              onChange={(e) => set(e.target.value)}
            >
              {[
                ...new Set([
                  time,
                  ...Array.from({ length: 96 }, (_, i) => clock(i * 15)),
                ]),
              ]
                .sort()
                .map((v) => (
                  <option key={v}>{v}</option>
                ))}
            </select>
          </label>
          <label>
            Davomiyligi{" "}
            <select
              className="rounded-lg border bg-transparent p-2"
              value={minutes}
              onChange={(e) => budget(+e.target.value)}
            >
              {[30, 60, 120].map((v) => (
                <option key={v} value={v}>
                  {v} daqiqa
                </option>
              ))}
            </select>
          </label>
          <b>Haftasiga {(minutes * days.length) / 60} soat</b>
        </div>
        <div className="my-6 grid grid-cols-7 gap-1 text-center text-xs">
          {[1, 2, 3, 4, 5, 6, 0].map((d) => (
            <button
              key={d}
              aria-pressed={days.includes(d)}
              onClick={() =>
                choose(
                  days.includes(d) ? days.filter((v) => v !== d) : [...days, d],
                )
              }
              className="rounded-lg border border-ink-900/10 py-3"
            >
              <b>{names[d]}</b>
              <div className="mt-3 flex h-24 flex-col justify-center border-y border-current/10">
                {days.includes(d) ? (
                  <>
                    {at}
                    <br />–<br />
                    {clock(start + minutes)}
                  </>
                ) : (
                  "—"
                )}
              </div>
            </button>
          ))}
        </div>
        {!valid && (
          <p role="alert">
            Imtihongacha kamida bitta dars kuni tanlang. Dars yarim tungacha
            tugashi kerak.
          </p>
        )}
        <div className="flex flex-wrap justify-end gap-2">
          <button className="btn-ghost" onClick={() => dialog.current?.close()}>
            Bekor qilish
          </button>
          <button
            className="focus-start disabled:opacity-40"
            disabled={!valid}
            onClick={() => {
              save({ ...p, minutes, weekdays: days });
              write(at);
              dialog.current?.close();
            }}
          >
            Vaqtni saqlash
          </button>
        </div>
      </dialog>
    </>
  );
}
