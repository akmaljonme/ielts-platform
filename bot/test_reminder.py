import unittest
import datetime as dt
import sqlite3
from reminder import command, init, tick, ZONE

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
        simulate("/start study_1900")
        run(1);run(1);run(2,4)
        self.assertEqual(len(messages),2)
        simulate("/stop")
        run(3)
        self.assertEqual(len(messages),2)
        db.close()
