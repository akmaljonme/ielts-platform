"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/account";
const bot = process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME;
async function request(body: object) {
  const { data } = await supabase().auth.getSession();
  const r = await fetch("/api/reminder", {
    method: "POST",
    headers: {
      Authorization: "Bearer " + data.session?.access_token,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  if (!r.ok) throw Error();
  return r.json();
}
export function Reminder({
  lesson,
  finished,
  days,
  run = 0,
  levels = "",
}: {
  lesson: string;
  finished: boolean;
  days: number;
  run?: number;
  levels?: string;
}) {
  const [clock, time] = useState("08:00"),
    [code, set] = useState(""),
    [linked, link] = useState(false),
    [failed, error] = useState(false);
  useEffect(() => {
    if (!bot) return;
    let live = true;
    function sync() {
      void request({
        action: "sync",
        lesson: lesson.slice(0, 140),
        finished,
        days,
        run,
        levels,
      })
        .then((v) => {
          if (live) {
            link(v.linked);
            error(false);
          }
        })
        .catch(() => {
          if (live) error(true);
        });
    }
    sync();
    window.addEventListener("focus", sync);
    const timer = code && !linked ? setInterval(sync, 10000) : undefined;
    return () => {
      live = false;
      window.removeEventListener("focus", sync);
      clearInterval(timer);
    };
  }, [lesson, finished, days, run, levels, code, linked]);
  if (!bot) return null;
  return (
    <div className="card my-3 flex flex-wrap items-center gap-3 p-4">
      {linked ? (
        <strong>
          Telegram ulandi ✓ · Vaqtni botda /time 08:00 bilan o‘zgartiring.
        </strong>
      ) : code ? (
        <a
          className="btn-primary"
          href={`https://t.me/${bot}?start=${code}`}
          target="_blank"
          rel="noreferrer"
        >
          Botni oching va Start bosing · 15 daqiqa
        </a>
      ) : (
        <>
          <label>
            Eslatma vaqti{" "}
            <input
              type="time"
              value={clock}
              onChange={(e) => time(e.target.value)}
            />
          </label>
          <button
            className="btn-secondary"
            disabled={!clock}
            onClick={() =>
              request({
                action: "link",
                clock,
                lesson: lesson.slice(0, 140),
                finished,
                days,
                run,
                levels,
              })
                .then((v) => set(v.code))
                .catch(() => error(true))
            }
          >
            Telegramni ulash
          </button>
        </>
      )}
      {code && !linked && (
        <button onClick={() => set("")}>Yangi kod olish</button>
      )}
      {failed && <span role="status">Eslatma serveriga ulanib bo‘lmadi.</span>}
    </div>
  );
}
export function News() {
  const [news, set] = useState(""),
    [status, show] = useState("");
  if (!bot) return null;
  return (
    <details className="card p-4">
      <summary>Telegram · video yangiligi</summary>
      <textarea
        className="input"
        maxLength={350}
        value={news}
        onChange={(e) => set(e.target.value)}
      />
      <button
        className="btn-secondary"
        disabled={!news.trim()}
        onClick={() => {
          if (
            confirm(
              "Obunachilarga shu xabarni yuborishni tasdiqlaysizmi?\n" + news,
            )
          )
            void request({ action: "news", news, confirmed: true })
              .then(() => {
                set("");
                show("Navbatga qo‘shildi");
              })
              .catch(() => show("Yuborilmadi"));
        }}
      >
        Tasdiqlash va yuborish
      </button>
      {status}
    </details>
  );
}
