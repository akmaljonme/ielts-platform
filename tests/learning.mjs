import assert from "node:assert/strict";
import { test } from "node:test";
import {
  fromBand,
  placement,
  progress,
  plan,
  types,
  dayMs,
} from "../src/lib/learning.ts";
import { bandFromRaw, thresholds } from "../src/lib/scoring.ts";
test("Daraja alohida va lug‘at chegarasi", () => {
  assert.deepEqual([5, 5.5, 6.5, 7].map(fromBand), [1, 2, 2, 3]);
  assert.deepEqual(
    [
      placement(1, 3, 80),
      placement(2, 1, 80),
      placement(4, 4, 49),
      placement(3, 3, 50),
    ],
    [1, 2, 2, 3],
  );
});
const catalog = ["reading", "listening"].flatMap((skill) =>
  [1, 2, 3].map((i) => ({
    skill,
    type: "tfng",
    count: skill === "reading" ? 7 : 10,
    id: skill + i,
    section: skill === "listening" ? 1 : undefined,
  })),
);
test("Kun tartibi", () => {
  const levels = { reading: 1, listening: 1 };
  for (const [min, count] of [
    [30, 1],
    [60, 2],
    [120, 4],
  ]) {
    const q = plan(min, 1, levels, catalog, []);
    assert.equal(q.length, count);
    assert.equal(new Set(q.map((c) => c.id)).size, count);
  }
  assert.equal(plan(30, 2, levels, catalog, [])[0].skill, "listening");
});
const mock = (score, at, refId = "a") => ({
  kind: "reading-mock",
  score,
  total: 40,
  at,
  refId,
  mode: "exam",
});
const practice = types.map((t, i) => ({
  kind: "reading-drill",
  at: i,
  score: 14,
  total: 20,
  byType: { [t]: { total: 20, correct: 14 } },
  responses: { [t]: Array.from({ length: 20 }, (_, n) => n < 14) },
}));
test("Chegara, qayta urinish, turli mocklar", () => {
  const read = (...a) =>
    progress("reading", 1, [...practice, ...a].reverse(), catalog);
  assert.equal(read().ready, true);
  assert.equal(read(mock(17, 10)).level, 1);
  assert.equal(read(mock(18, 10)).level, 2);
  assert.equal(read(mock(17, 10), mock(18, 11)).level, 1);
  assert.equal(read(mock(17, 10), mock(18, 10 + dayMs * 7)).level, 2);
  assert.equal(read(mock(18, 10), mock(30, 11), mock(33, 12)).level, 2);
  assert.equal(
    read(mock(18, 10), mock(30, 11), mock(30, 12, "b"), mock(0, 13)).level,
    3,
  );
});
test("Listening 3/4 va bo‘sh javoblar", () => {
  const run = (scores) =>
    progress(
      "listening",
      1,
      scores.map((score) => ({
        kind: "listening-section",
        refId: "listening1",
        score,
        total: 10,
        byType: score ? { x: { total: 10, correct: score } } : {},
      })),
      catalog,
    );
  assert.equal(run([8, 7, 8, 8]).ready, true);
  assert.equal(run([8, 7, 8, 7]).ready, false);
  assert.equal(run([0, 0, 8, 7, 8, 8]).ready, true);
});
test("Ikkala mock band jadvali", () => {
  for (const skill of ["reading", "listening"])
    thresholds.forEach((n, i) =>
      assert.equal(bandFromRaw(skill, n, 40), 4 + i / 2),
    );
  assert.equal(bandFromRaw("reading", 10, 40), 4);
});
test("1-daraja aralash yoki takroriy testni bermaydi", () => {
  const levels = { reading: 1, listening: 1 };
  const a = { skill: "reading", type: "tfng", id: "a", count: 7 };
  const b = { ...a, id: "b", type: "sentence-completion" };
  const pool = [
    { ...a, id: "too-long", count: 13 },
    { ...a, id: "mix", type: "Aralash" },
    b,
    a,
  ];
  assert.equal(plan(30, 1, levels, pool, [])[0].id, "a");
  assert.equal(plan(30, 5, levels, pool, [])[0].seconds, 720);
  assert.equal(plan(30, 1, levels, pool, [], 1)[0].id, "b");
  assert.deepEqual(
    plan(30, 1, levels, pool, [{ kind: "reading-drill", refId: "a" }]),
    [],
  );
});
test("Birinchi hafta tuzatishi bir martalik", () => {
  const rows = Array.from({ length: 6 }, (_, i) => ({
    ...practice[0],
    score: i < 3 ? 17 : 0,
    at: i,
  })).reverse();
  assert.equal(progress("reading", 1, rows, []).level, 2);
  assert.equal(progress("reading", 2, rows.slice(0, 3), []).level, 1);
  assert.equal(
    progress("reading", 2, rows.slice(0, 3), [], undefined, 2).level,
    2,
  );
});
test("30 daqiqalik yuqori daraja bitta mockni uchga bo‘ladi", () => {
  const levels = { reading: 3, listening: 3 },
    parts = ["x", "y", "z"];
  const pool = [
    { skill: "reading", mock: true, parts, id: "m" },
    ...parts.map((id) => ({ id, skill: "reading" })),
  ];
  const attempts = [];
  for (let i = 0; i < 3; i++) {
    const q = plan(30, i * 2 + 1, levels, pool, attempts)[0];
    assert.equal(q.id, parts[i]);
    assert.equal(q.seconds, 1200);
    attempts.push({ refId: q.id, kind: "reading-passage" });
  }
});

test("Savol kodlari to‘liq nom bilan ko‘rsatiladi",async()=>{
 const {label,QUESTION_TYPE_LABELS}=await import("../src/lib/learning.ts");
 for(const key of Object.keys(QUESTION_TYPE_LABELS))assert.notEqual(label(key),key);
 for(const code of ["ynng","YNNG","Y/N/NG"])assert.match(label(code),/^Yes \/ No \/ Not Given/);
 assert.match(label("Reading · TFNG"),/True \/ False \/ Not Given/);
 assert.match(label("mcq"),/Variantlardan/);
 assert.equal(label("Reading · 2-bo‘lim"),"Reading · 2-bo‘lim");
});

test("Listening 1-bo‘limi 60 daqiqalik eski rejani to‘ldiradi", async()=>{
 const {hasFirstSection,firstSection,completeQueue}=await import("../src/lib/learning.ts");
 const groups=Array.from({length:4},(_,i)=>({instructions:"Section "+(i+1)+" Questions",questions:Array(10).fill({})}));
 assert.ok(hasFirstSection(groups,"audio.mp3"));
 assert.equal(hasFirstSection(groups,""),false);
 assert.equal(hasFirstSection(groups.slice(1), "audio.mp3"),false);
 assert.equal(hasFirstSection(groups.toReversed(),"audio.mp3"),false);
 const listening=firstSection("a","Listening");
 const reading={skill:"reading",id:"old",type:"ynng"};
 const fresh=plan(60,1,{reading:1,listening:1},[listening],[]);
 const old=[reading];
 const updated=completeQueue(old,fresh,60,1);
 assert.deepEqual(updated,[reading,listening]);
 assert.equal(updated[1].count,10);
 assert.deepEqual(completeQueue(updated,fresh,60,1),updated);
 assert.deepEqual(completeQueue(old,fresh,30,1),old);
 assert.deepEqual(completeQueue(old,fresh,60,7),old);
});
