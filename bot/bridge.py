import datetime as dt
import hmac
import json
import os
import secrets
import sqlite3
import threading
from http.server import BaseHTTPRequestHandler, HTTPServer
from zoneinfo import ZoneInfo

ZONE = ZoneInfo("Asia/Tashkent")

def init_bridge(db):
    db.executescript("""
    CREATE TABLE IF NOT EXISTS plans(
      uid TEXT PRIMARY KEY, code TEXT UNIQUE, expires INTEGER, chat INTEGER UNIQUE,
      clock TEXT, lesson TEXT, visited TEXT, done TEXT, days INTEGER DEFAULT 0,
      event TEXT, news TEXT, returned INTEGER DEFAULT 0);
    CREATE TABLE IF NOT EXISTS milestones(
      uid TEXT PRIMARY KEY, level TEXT, run INTEGER);
    CREATE TABLE IF NOT EXISTS delivery(
      chat INTEGER, day TEXT, slot TEXT, PRIMARY KEY(chat,day,slot));
    """)

def update(db, data, now):
    uid = data["uid"]
    if data["action"] == "news":
        db.execute("UPDATE plans SET news=? WHERE chat IS NOT NULL", (data["news"],))
        return {"queued": True}
    day = now.date().isoformat()
    db.execute("INSERT OR IGNORE INTO plans(uid) VALUES(?)", (uid,))
    db.execute("""UPDATE plans SET lesson=?,visited=?,returned=0,
      done=CASE WHEN ? THEN ? ELSE done END,
      event=CASE WHEN ?>days AND ?%7=0 THEN 'Haftalik rejangiz bajarildi!' ELSE event END,
      days=? WHERE uid=?""", (data["lesson"],day,data["finished"],day,
      data["days"],data["days"],data["days"],uid))
    level,run=data.get("levels"),data.get("run",0)
    if level:
        prev=db.execute("SELECT level,run FROM milestones WHERE uid=?",(uid,)).fetchone()
        event=None
        if prev and any(a>b for a,b in zip(level.split("-"),prev[0].split("-"))):
            event="Yangi daraja ochildi!"
        elif prev and run in (5,10,30) and run!=prev[1]:
            event=f"{run} kun ketma-ket o‘qidingiz!"
        if event:
            db.execute("UPDATE plans SET event=? WHERE uid=?",(event,uid))
        db.execute("INSERT INTO milestones VALUES(?,?,?) ON CONFLICT(uid) DO UPDATE SET level=excluded.level,run=excluded.run",(uid,level,run))
    if data["action"] == "link":
        code = secrets.token_urlsafe(24)
        db.execute("UPDATE plans SET code=?,expires=?,clock=? WHERE uid=?",
                   (code,int(now.timestamp())+900,data["clock"],uid))
        return {"code": code}
    linked = db.execute("""SELECT 1 FROM plans JOIN subscriptions USING(chat)
                           WHERE uid=? AND active=1""",(uid,)).fetchone()
    return {"linked": bool(linked)}

def bind(db,cid,code,now):
    if not db.in_transaction:
        db.execute("BEGIN IMMEDIATE")
    row = db.execute("SELECT uid,clock,chat FROM plans WHERE code=? AND expires>?",
                     (code,int(now.timestamp()))).fetchone()
    if not row or db.execute("SELECT 1 FROM plans WHERE chat=? AND uid<>?",(cid,row[0])).fetchone():
        return "Kod muddati tugagan yoki hisob band. Saytdan yangi kod oling."
    uid,clock,old = row
    if old and old!=cid:
        db.execute("UPDATE subscriptions SET active=0 WHERE chat=?",(old,))
    db.execute("UPDATE plans SET chat=?,code=NULL WHERE uid=?",(cid,uid))
    db.execute("""INSERT INTO subscriptions(chat,clock,active) VALUES(?,?,1)
      ON CONFLICT(chat) DO UPDATE SET clock=excluded.clock,active=1""",(cid,clock))
    return "Ulandi ✓ Eslatma vaqti "+clock+". To‘xtatish uchun /stop."

def select_message(db,cid,clock,now):
    day=now.date().isoformat()
    slots={s for s, in db.execute("SELECT slot FROM delivery WHERE chat=? AND day=?",(cid,day))}
    if len(slots)>=2:
        return
    row=db.execute("SELECT lesson,visited,done,event,news,returned FROM plans WHERE chat=?",(cid,)).fetchone()
    if not row:
        if not db.execute("SELECT 1 FROM delivery WHERE chat=? AND slot='invite'",(cid,)).fetchone():
            return "invite","IDROK saytida Telegramni ulang va dars jadvalini tanlang.","dashboard"
        return
    lesson,visited,done,event,news,returned=row
    if (now.date()-dt.date.fromisoformat(visited)).days>=3:
        if not returned:
            return "return","Darsingiz kutmoqda. 10 daqiqalik takrorlashdan boshlaymizmi?","study"
        return
    if event and "event" not in slots:
        return "event","Tabriklaymiz! "+event,"progress"
    if news and "news" not in slots:
        return "news",news,"videos"
    if done==day:
        return
    minute=now.hour*60+now.minute
    if "daily" not in slots and 0<=minute-int(clock[:2])*60-int(clock[3:])<10:
        return "daily","Bugungi vazifa · "+lesson,"dashboard"
    if "evening" not in slots and "event" not in slots and 1230<=minute<1240 and clock<"20:21":
        return "evening","Bugungi darsni davom ettiring · "+lesson,"dashboard"

def serve(path):
    secret=os.environ["REMINDER_WORKER_SECRET"]
    if len(secret)<32:
        raise ValueError("REMINDER_WORKER_SECRET juda qisqa")
    class Handler(BaseHTTPRequestHandler):
        def do_POST(self):
            if not hmac.compare_digest(self.headers.get("Authorization",""),"Bearer "+secret):
                return self.send_error(403)
            n=int(self.headers.get("Content-Length",0))
            if not 0<n<=4096:
                return self.send_error(400)
            db=sqlite3.connect(path)
            try:
                with db:
                    result=update(db,json.loads(self.rfile.read(n)),dt.datetime.now(ZONE))
                self.send_response(200)
                self.send_header("Content-Type","application/json")
                self.end_headers()
                self.wfile.write(json.dumps(result).encode())
            finally:
                db.close()
    server=HTTPServer(("127.0.0.1",int(os.getenv("REMINDER_PORT","8765"))),Handler)
    threading.Thread(target=server.serve_forever,daemon=True).start()
