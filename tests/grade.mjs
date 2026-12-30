import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import vm from "node:vm";
test("Server dalilni faqat tahlildan keyin ochadi", async () => {
  let handle;
  const calls = [];
  const keys = { a: "TRUE", ex: "izoh", ev: "dalil", t: "tfng" };
  const db = {
    auth: { getUser: () => ({ data: { user: { id: "test" } } }) },
    from: () => ({
      select() {
        return this;
      },
      eq() {
        return this;
      },
      in: () => ({
        data: [{ ref: "b:test", items: { a: keys, b: keys, c: keys, d: keys, _script: { lines: ["matn"] } } }],
      }),
      insert: () => ({}),
    }),
    rpc: (name) => {
      calls.push(name);
      return { data: "id" };
    },
  };
  const code = readFileSync("supabase/functions/grade/index.ts", "utf8").replace(/^import .*$/gm, "");
  vm.runInNewContext(stripTypeScriptTypes(code), {
    Response,
    Deno: {
      env: { get: () => "test" },
      serve: (f) => {
        handle = f;
      },
    },
    createClient: () => db,
  });
  const items = ["FALSE", "FALSE", "TRUE", ""].map((v, i) => ({ ref: "b:test", k: "abcd"[i], v, s: i === 1 }));
  const send = async (notes, rows = items) =>
    handle(
      new Request("http://localhost", {
        method: "POST",
        headers: { Authorization: "Bearer test" },
        body: JSON.stringify({ items: rows, skill: "reading", notes }),
      }),
    );
  assert.equal((await send(null, [{ ...items[0], s: null }])).status, 400);
  const r = await (await send()).json();
  assert.deepEqual(
    r.pending.map((x) => x.i),
    [1, 0, 2],
  );
  assert.deepEqual(Object.keys(r).sort(), ["pending", "score"]);
  const note = { thought: "shunday o‘yladim", cause: "trap", rule: "diqqat bilan tekshiraman" };
  assert.ok((await (await send([note, note, { ...note, thought: "x" }])).json()).pending);
  const result = await (await send([note, note, note])).json();
  assert.equal(result.results[0].ev, "dalil");
  assert.equal(result.scripts["b:test"][0], "matn");
  assert.equal(calls.filter((x) => x === "save_mistake_review").length, 3);
});
