"use client";
import { useEffect, useState } from "react";
import { useUser, supabase } from "@/lib/account";
export function CalendarSubscription({ minutes }: { minutes: number }) {
  const [url, setUrl] = useState(""),
    [busy, setBusy] = useState(false),
    [message, show] = useState("");
  const uid = useUser()?.id;
  const [owner, setOwner] = useState("");
  useEffect(() => {
    if (!uid || busy) return;
    let current = true;
    void supabase()
      .rpc("idrok_calendar_link", { action: "status" })
      .then(({ data, error }) => {
        if (current && !error) {
          setOwner(uid);
          setUrl(
            typeof data === "string" && data
              ? location.origin +
                  "/api/study-calendar?link=" +
                  encodeURIComponent(data)
              : "",
          );
        }
      });
    return () => {
      current = false;
    };
  }, [uid, busy]);
  async function change(enable: boolean) {
    setBusy(true);
    show("");
    try {
      const { data, error } = await supabase().rpc("idrok_calendar_link", {
        action: enable ? "enable" : "disable",
        minutes,
      });
      if (error) throw error;
      if (!enable) {
        setUrl("");
        show(
          "Eski havola bekor qilindi. Google Calendar’da avval yuklangan jadvalni alohida olib tashlashingiz mumkin.",
        );
        return;
      }
      if (!data) throw Error();
      const feed = new URL("/api/study-calendar", location.origin);
      feed.searchParams.set("link", data);
      const check = await fetch(feed, { cache: "no-store" });
      if (!check.ok || !(await check.text()).startsWith("BEGIN:VCALENDAR"))
        throw Error();
      setOwner(uid ?? "");
      setUrl(feed.href);
    } catch {
      show("Taqvim xizmatiga ulanib bo‘lmadi. Qayta urinib ko‘ring.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="my-3 space-y-3">
      <p>
        Shaxsiy havola orqali IDROK dars vaqti va mavzularini Google Calendar’ga
        yuboradi. Google jadvalni vaqti-vaqti bilan yangilaydi. Google’dagi
        o‘zgarishlar IDROK’ga qaytmaydi.
      </p>
      {!url || owner !== uid ? (
        <button
          className="btn-primary"
          disabled={busy}
          onClick={() => change(true)}
        >
          {busy ? "Tekshirilmoqda…" : "Google Calendar’ga ulash"}
        </button>
      ) : (
        <>
          <p>
            Google Calendar’da «Qo‘shish»ni tasdiqlang. Havolani boshqalarga
            yubormang.
          </p>
          <a
            className="btn-primary"
            target="_blank"
            rel="noreferrer"
            href={
              "https://calendar.google.com/calendar/render?cid=" +
              encodeURIComponent(url.replace(/^https?:/, "webcal:"))
            }
          >
            Google Calendar’da ochish ↗
          </a>
          <p>
            Agar obuna oynasi ochilmasa, kompyuterda{" "}
            <a
              className="underline"
              href="https://calendar.google.com/calendar/u/0/r/settings/addbyurl"
              target="_blank"
              rel="noreferrer"
            >
              URL orqali qo‘shish
            </a>{" "}
            bo‘limiga havolani kiriting.
          </p>
          <button
            className="btn-secondary"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(url);
                show("Havola nusxalandi.");
              } catch {
                window.prompt("Shaxsiy obuna havolasi", url);
              }
            }}
          >
            Havolani nusxalash
          </button>
          <button
            className="btn-ghost"
            disabled={busy}
            onClick={() => change(false)}
          >
            Obunani uzish
          </button>
        </>
      )}
      {message && <p role="status">{message}</p>}
    </div>
  );
}
