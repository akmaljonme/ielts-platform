import assert from "node:assert/strict";
import test from "node:test";
import { inlinePrompts } from "../src/lib/inline-prompts.ts";
test("Raqamlar va matn saqlanadi, har satrga o‘z maydoni tushadi", () => {
  const lines =
    "Write ONE WORD\nWeight: [1] ____\nMemory: [2] ____ GB\nContact details:\nName: David [3] ____";
  const p = ["1. ____", "2. ____", "3. ____"];
  assert.deepEqual(inlinePrompts(lines, p), {
    instructions: "Write ONE WORD",
    prompts: [
      "Weight: ____",
      "Memory: ____ GB",
      "Contact details:\nName: David ____",
    ],
  });
  assert.equal(inlinePrompts(lines.replace("[2]", "[1]"), p), null);
  assert.equal(inlinePrompts(lines, p.slice(1)), null);
  assert.equal(inlinePrompts("Read the questions.", p), null);
});
