import unittest
import datetime as dt
import sqlite3
from reminder import command, init, tick, ZONE
from bridge import update

class TestReminder(unittest.TestCase):
    def test_opt_in(self):
        db=sqlite3.connect(":memory:")
        init(db)
        messages=[]
        def simulate(text,kind="private"):
            return command(db,{"chat":{"id":3,"type":kind},"from":{"id":3},"text":text})
        def run(day,minute=0):
            tick(db,dt.datetime(2027,1,day,19,minute,tzinfo=ZONE),lambda *args:messages.append(args))
        self.assertIsNone(simulate("/start","group"))
        run(1)
        self.assertEqual(len(messages),0)
        now=dt.datetime.now(ZONE)
        data=dict(uid="test",action="link",clock="19:00",lesson="Reading",finished=False,days=0)
        code=update(db,data,now)["code"]
        self.assertIn("Ulandi",simulate("/start "+code)[1])
        self.assertNotIn("Ulandi",simulate("/start "+code)[1])
        update(db,dict(data,action="sync"),dt.datetime(2027,1,1,tzinfo=ZONE))
        run(1);run(1);run(2,4)
        self.assertEqual(len(messages),2)
        simulate("/stop")
        run(3)
        self.assertEqual(len(messages),2)
        db.close()

    def test_expiry_and_limit(self):
        from bridge import bind
        db=sqlite3.connect(":memory:")
        init(db)
        now=dt.datetime(2027,1,1,8,tzinfo=ZONE)
        data=dict(uid="test",action="link",clock="08:00",lesson="Reading",finished=False,days=0)
        code=update(db,data,now)["code"]
        self.assertNotIn("Ulandi",bind(db,3,code,now+dt.timedelta(minutes=15)))
        code=update(db,data,now)["code"]
        bind(db,3,code,now)
        out=[]
        def run(t):
            tick(db,t,lambda *args:out.append(args))
        run(now)
        update(db,dict(data,action="sync",days=7,finished=True),now)
        run(now)
        run(now.replace(hour=20,minute=30))
        self.assertEqual(len(out),2)
        run(now+dt.timedelta(days=3))
        run(now+dt.timedelta(days=4))
        self.assertEqual(len(out),3)
        db.close()
