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
