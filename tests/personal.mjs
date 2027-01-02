import test from "node:test";
import assert from "node:assert/strict";
import { basicPhases, slots, areas } from "../src/lib/personal.ts";
import { DAY, dateKey, liveCalendar } from "../src/lib/schedule.ts";
const start = Date.parse("2027-01-04") / DAY;
const plan = {
  start,
  end: start + 21,
  weekdays: [1, 2, 3, 4, 5],
  phases: basicPhases([7, 6, 4, 5], 7),
  minutes: 60,
};
test("Eng past ballga ustuvorlik, bosqichlar va dam olish kunlari", () => {
  assert.equal(slots(plan, start)[0].area, "Listening");
  assert.equal(slots(plan, start + 7)[0].phase, plan.phases[1].title);
  assert.equal(slots(plan, start + 18)[0].phase, plan.phases[2].title);
  for (const d of [-1, 5, 6, 21]) assert.deepEqual(slots(plan, start + d), []);
  const short = { ...plan, minutes: 30, weekdays: [0, 1, 2, 3, 4, 5, 6] };
  assert.deepEqual(
    new Set(
      Array.from({ length: 7 }, (_, i) => slots(short, start + i)[0].area),
    ),
    new Set(areas),
  );
});
test("Taqvim faqat rejalashtirilgan darslarni chiqaradi", () => {
  const ics = liveCalendar(
    { minutes: 60, exam: dateKey(plan.end), clock: "16:30" },
    "test",
    start * DAY,
    (d) =>
      slots(plan, d)
        .map((x) => x.area)
        .join(" + "),
  );
  assert.equal(ics.match(/BEGIN:VEVENT/g).length, 15);
  assert.match(ics, /SUMMARY:IELTS - Listening \+ Reading/);
  assert.match(ics, /DTSTART:20270104T113000Z/);
  assert.doesNotMatch(ics, /DTSTART:20270109/);
});

test("Eski to‘rt ko‘nikmali rejada faqat ochiq mashqlar bor", () => {
  const old = {
    ...plan,
    phases: plan.phases.map((p) => ({
      ...p,
      priority: ["Speaking", "Writing", "Reading", "Listening"],
    })),
  };
  assert.deepEqual(
    slots(old, start).map((x) => x.area),
    ["Reading", "Listening"],
  );
});
import { lessonBlocks, nextLesson, blockDone } from "../src/lib/personal.ts";
import { lessonChoices } from "../src/lib/lesson-choice.ts";
test("4.5 va 5.0 uchun 120 daqiqa, tanlangan kun va eski belgi", () => {
  const p = {
    ...plan,
    minutes: 120,
    target: 8.5,
    bands: [4.5, 5],
    phases: basicPhases([4.5, 5], 8.5),
    end: start + 273,
  };
  const blocks = lessonBlocks(p, start);
  assert.deepEqual(
    blocks.map((x) => [x.area, x.minutes, x.count]),
    [
      ["Reading", 65, 2],
      ["Listening", 55, 2],
    ],
  );
  assert.equal(nextLesson(p, start + 5), start + 7);
  assert.equal(nextLesson(p, p.end), null);
  assert.ok(blockDone(blocks[0], [blocks[0].key]));
  assert.ok(!blockDone(blocks[0], [blocks[0].key + ":0"]));
  for (const minutes of [30, 60, 120])
    for (let d = start; d < p.end; d++) {
      const b = lessonBlocks({ ...p, minutes }, d);
      if (b.length)
        assert.equal(
          b.reduce((n, x) => n + x.minutes, 0),
          minutes,
        );
    }
});
test("Daraja, xato va bo‘sh javoblarni ajratish", () => {
  const params = {
    area: "Reading",
    band: 4.5,
    target: 8.5,
    day: 0,
    minutes: 65,
    remaining: 273,
  };
  const list = ["tfng", "mcq", "matching-headings"].map((type, id) => ({
    skill: "reading",
    type,
    id: String(id),
    count: 7,
  }));
  list.push({ ...list[0], id: "hard", level: 3 });
  const answers = Array.from({ length: 20 }, () => ({
    type: "mcq",
    given: "",
    correct: false,
  }));
  const run = () =>
    lessonChoices(params, list, [{ kind: "reading-drill", answers }]);
  assert.equal(run().exercises[0].id, "0");
  assert.equal(run().total, 0);
  answers.forEach((a) => (a.given = "A"));
  assert.equal(run().exercises[0].id, "1");
  assert.equal(run().level, 1);
  answers.forEach((a) => (a.correct = true));
  assert.equal(run().level, 2);
});
