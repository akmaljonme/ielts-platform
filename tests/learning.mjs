import assert from "node:assert/strict";
import { test } from "node:test";
import { fromBand, placement, progress, plan, types, dayMs } from "../src/lib/learning.ts";
import { bandFromRaw, thresholds } from "../src/lib/scoring.ts";
test("Daraja alohida va lug‘at chegarasi", () => {
  assert.deepEqual([5, 5.5, 6.5, 7].map(fromBand), [1, 2, 2, 3]);
  assert.deepEqual([placement(2, 4, 80), placement(3, 2, 80), placement(4, 4, 49), placement(3, 3, 50)], [1, 2, 2, 3]);
});
const catalog = ["reading", "listening"].flatMap((skill) =>
  [1, 2, 3].map((i) => ({ skill, type: "t" + i, id: skill + i, section: skill === "listening" ? 1 : undefined })),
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
const mock = (score, at, refId = "a") => ({ kind: "reading-mock", score, total: 40, at, refId, mode: "exam" });
const practice = types.map((t, i) => ({
  kind: "reading-drill",
  at: i,
  score: 14,
  total: 20,
  byType: { [t]: { total: 20, correct: 14 } },
  responses: { [t]: Array.from({ length: 20 }, (_, n) => n < 14) },
}));
test("Chegara, qayta urinish, turli mocklar", () => {
  const read = (...a) => progress("reading", 1, [...practice, ...a].reverse(), catalog);
  assert.equal(read().ready, true);
  assert.equal(read(mock(17, 10)).level, 1);
  assert.equal(read(mock(18, 10)).level, 2);
  assert.equal(read(mock(17, 10), mock(18, 11)).level, 1);
  assert.equal(read(mock(17, 10), mock(18, 10 + dayMs * 7)).level, 2);
  assert.equal(read(mock(18, 10), mock(30, 11), mock(33, 12)).level, 2);
  assert.equal(read(mock(18, 10), mock(30, 11), mock(30, 12, "b"), mock(0, 13)).level, 3);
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
    thresholds.forEach((n, i) => assert.equal(bandFromRaw(skill, n, 40), 4 + i / 2));
  assert.equal(bandFromRaw("reading", 10, 40), 4);
});
