"""IDROK. Run one long-polling worker with a persistent SQLite volume."""
import datetime as dt
import json
import os
import re
import sqlite3
import time
import urllib.request
from urllib.error import HTTPError
from zoneinfo import ZoneInfo

ZONE = ZoneInfo("Asia/Tashkent")
SITE = "https://ielts-platformm.vercel.app/study"

def api(method, **data):
    url = "https://api.telegram.org/bot" + os.environ["TELEGRAM_BOT_TOKEN"] + "/" + method
    request = urllib.request.Request(url, json.dumps(data).encode(), {"Content-Type":"application/json"})
    with urllib.request.urlopen(request, timeout=40) as response:
        return json.load(response)["result"]

def init(db):
    db.executescript("""
    CREATE TABLE IF NOT EXISTS subscriptions(
      chat INTEGER PRIMARY KEY, clock TEXT NOT NULL, active INTEGER NOT NULL, sent TEXT);
    CREATE TABLE IF NOT EXISTS cursor_id(id INTEGER PRIMARY KEY, next_id INTEGER);
    INSERT OR IGNORE INTO cursor_id VALUES (1,0);
    """)

def command(db, message):
    chat = message.get("chat", {})
    if chat.get("type") != "private" or message.get("from",{}).get("id") != chat.get("id"):
        return
    cid = chat["id"]
    text = message.get("text","").strip()
    match = re.fullmatch(r"(?:/start study_|/time )([01]\d|2[0-3]):?([0-5]\d)", text)
    if text=="/stop":
        db.execute("UPDATE subscriptions SET active=0 WHERE chat=?", (cid,))
        reply="Eslatmalar to‘xtatildi."
    elif match or text == "/start":
        clock = ":".join(match.groups()) if match else "18:00"
        db.execute("""INSERT INTO subscriptions(chat, clock, active) VALUES(?,?,1)
          ON CONFLICT(chat) DO UPDATE SET active=1,clock=excluded.clock""", (cid,clock))
        reply=f"Har kuni Toshkent vaqti bilan {clock} da eslataman. Vaqtni o‘zgartirish uchun /time 19:30, to‘xtatish uchun /stop."
    else:
        reply="Kunlik IELTS eslatmasi uchun /start, vaqt uchun /time 18:00, to‘xtatish uchun /stop."
    return cid,reply

def tick(db, now, send):
    date=now.date().isoformat()
    for cid,clock in db.execute("SELECT chat, clock FROM subscriptions WHERE active=1 AND sent IS NOT ?", (date,)).fetchall():
        elapsed=now.hour*60+now.minute-int(clock[:2])*60-int(clock[3:])
        if not 0<=elapsed<10:
            continue
        try:
            send(cid, "Assalomu alaykum! Bugungi IELTS mashg‘ulotingiz vaqti keldi. Avval kechagi xatoni eslang, so‘ng rejani oching. "+SITE)
        except HTTPError as error:
            if error.code==403:
                db.execute("UPDATE subscriptions SET active=0 WHERE chat=?", (cid,))
                db.commit()
            continue
        db.execute("UPDATE subscriptions SET sent=? WHERE chat=?", (date,cid))
        db.commit()
        time.sleep(.05)

def send(cid,text):
    api("sendMessage",chat_id=cid,text=text)

if __name__=="__main__":
    if not os.getenv("TELEGRAM_BOT_TOKEN"):
        raise SystemExit("TELEGRAM_BOT_TOKEN sozlanmagan")
    os.umask(0o077)
    db=sqlite3.connect(os.getenv("BOT_DB","reminders.sqlite3"))
    init(db)
    while True:
        try:
            offset=db.execute("SELECT next_id FROM cursor_id WHERE id=1").fetchone()[0]
            for update in api("getUpdates",timeout=20,offset=offset,allowed_updates=["message"]):
                with db:
                    reply=command(db,update.get("message",{}))
                    db.execute("UPDATE cursor_id SET next_id=? WHERE id=1",(update["update_id"]+1,))
                if reply:
                    send(*reply)
            tick(db,dt.datetime.now(ZONE),send)
        except (OSError,ValueError,KeyError,sqlite3.Error) as error:
            print("Telegram worker:",type(error).__name__,flush=True)
            time.sleep(10)
