"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DAY } from "@/lib/schedule";
import { useStore } from "@/lib/storage";
import type { Exercise } from "@/lib/learning";
import { StudyCat } from "./StudyCat";

const steps = [
  [
    "O‘quv rejangizga xush kelibsiz!",
    "IELTS mashqlaringiz endi bitta taqvimda.",
  ],
  [
    "Haftangizni ko‘rib chiqing",
    "Ko‘k kartalar Reading, binafsha kartalar Listening mashqlarini bildiradi.",
  ],
  [
    "Dars vaqtini belgilang",
    "Taqvim ostida Toshkent vaqti bilan boshlanish soatini tanlang.",
  ],
  [
    "Bugungi darsdan boshlang",
    "Kun ustiga bosing va mashqlarni ketma-ket bajaring.",
  ],
];
export function PlannerWelcome({ finished }: { finished: boolean }) {
  const [seen, save] = useStore("planner-intro-v1", false);
  const [step, change] = useState(0);
  return (
    <header className="plan-welcome">
      {!seen && (
        <div className="flex justify-center gap-2">
          {steps.map(([title], i) => (
            <button
              key={title}
              aria-label={title}
              aria-current={step === i ? "step" : undefined}
              onClick={() => change(i)}
              className="py-2"
            >
              <span
                className={
                  "block h-2 rounded-full " +
                  (i === step ? "w-7 bg-sky-500" : "w-2 bg-sky-600/30")
                }
              />
            </button>
          ))}
        </div>
      )}
      <h1>{seen ? "O‘quv rejangiz" : steps[step][0]}</h1>
      {!seen && <p>{steps[step][1]}</p>}
      {!seen && step < 3 ? (
        <button className="plan-next" onClick={() => change(step + 1)}>
          Keyingi <ArrowRight size={17} />
        </button>
      ) : (
        <Link className="plan-next" href="/study" onClick={() => save(true)}>
          {finished ? "Yakuniy tahlil" : "Bugungi dars"}{" "}
          <ArrowRight size={17} />
        </Link>
      )}
      {!seen && (
        <button
          className="ml-3 text-sm font-semibold"
          onClick={() => save(true)}
        >
          O‘tkazib yuborish
        </button>
      )}
      <div className="plan-cat" aria-hidden>
        <StudyCat thinking={false} />
      </div>
    </header>
  );
}
const clock = (m: number) =>
  String(Math.floor(m / 60) % 24).padStart(2, "0") +
  ":" +
  String(m % 60).padStart(2, "0");
const days = ["Yak", "Du", "Se", "Cho", "Pay", "Ju", "Sha"];
import { lessonBlocks as planSlots, type Personal } from "@/lib/personal";
export function WeekGrid({
  personal,
  start,
  today,
  last,
  time,
  minutes,
  queue,
  index,
  recorded,
  focus,
  select,
}: {
  personal?: Personal | null;
  start: number;
  today: number;
  last: number;
  time: string;
  minutes: number;
  queue: Exercise[];
  index: number;
  recorded: Set<number>;
  focus: (n: number) => string;
  select: (n: number) => void;
}) {
  const [h, m] = time.split(":").map(Number),
    from = h * 60 + m;
  const base = Math.max(0, from - 30),
    slots = Math.max(4, Math.ceil((from + minutes - base) / 30) + 1);
  const tick = Math.max(
    106,
    Math.ceil((94 * 30 * (personal ? 2 : queue.length)) / minutes),
  );
  const dates = Array.from({ length: 7 }, (_, i) => start + i);
  return (
    <div
      className="plan-scroll"
      role="region"
      aria-label="Haftalik dars jadvali"
      tabIndex={0}
    >
      <div className="plan-grid">
        <div className="plan-axis">
          <div className="plan-date">UTC+5</div>
          <div className="plan-all">Kun bo‘yi</div>
          {Array.from({ length: slots }, (_, i) => (
            <div className="plan-tick" style={{ height: tick }} key={i}>
              {clock(base + i * 30)}
            </div>
          ))}
        </div>
        {dates.map((n) => {
          const date = new Date(n * DAY),
            done = recorded.has(n),
            current = n === today;
          const blocks = personal ? planSlots(personal, n) : [];
          const titles = personal
            ? blocks.map((x) => x.area)
            : current
              ? queue.map((q) => (q.mock ? q.skill + " mock" : q.skill))
              : focus(n).split(" + ");

          const span = minutes / Math.max(1, titles.length);
          return (
            <div className="plan-column" key={n}>
              <button
                onClick={() => select(n)}
                className="plan-date"
                aria-current={current ? "date" : undefined}
              >
                {days[date.getUTCDay()]} <b>{date.getUTCDate()}</b>
              </button>
              <div className="plan-all">
                {done || n === last + 1 || current ? (
                  <button onClick={() => select(n)}>
                    {done
                      ? "Bajarildi ✓"
                      : n === last + 1
                        ? "Imtihon"
                        : "Bugun"}
                  </button>
                ) : null}
              </div>
              <div
                className="plan-hours"
                style={{
                  height: slots * tick,
                  backgroundSize: "100% " + tick + "px",
                }}
              >
                {(personal || n >= today) &&
                  n <= last &&
                  !done &&
                  titles.map((title, i) => {
                    const begin =
                      from +
                      (personal
                        ? blocks
                            .slice(0, i)
                            .reduce((sum, b) => sum + b.minutes, 0)
                        : i * span);
                    const duration = blocks[i]?.minutes ?? span;

                    return (
                      <button
                        key={i}
                        className="plan-event"
                        data-kind={title.toLowerCase().split(" ")[0]}
                        style={{
                          top: ((begin - base) * tick) / 30,
                          height: (duration * tick) / 30 - 4,
                        }}
                        onClick={() => select(n)}
                      >
                        <strong>{title}</strong>
                        <span>
                          {clock(begin)}–{clock(begin + duration)}
                        </span>
                        {personal && (
                          <span>
                            {blocks[i].count} vazifa · {duration} daq
                          </span>
                        )}
                        {!personal && current && (
                          <span>
                            {i < index
                              ? "Bajarildi ✓"
                              : i === index
                                ? "0/1 · Boshlash"
                                : "0/1 · Rejada"}
                          </span>
                        )}
                      </button>
                    );
                  })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
