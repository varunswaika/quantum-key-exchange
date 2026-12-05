// The demo page's JavaScript: the committed qkx.wasm, called the way the page
// calls it with the page's opening settings; and the page opens on the
// finished run, not an empty state. Run with `make test-web` (Node only).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { simulate } from "../../web/qkx.js";

const web = new URL("../../web/", import.meta.url);
const { instance } = await WebAssembly.instantiate(readFileSync(new URL("qkx.wasm", web)));
// The page's opening settings (state in app.js).
const opening = { photons: 20000, seed: 1, fraction: 100, noise: 1, enforce: true, shown: 24 };
const run = (eve) => simulate(instance.exports, { ...opening, eve });

test("with no eavesdropper the opening run agrees a key", () => {
  const r = run(0);
  assert.equal(r.verdict, "key");
  assert.equal(r.records.length, 24);
  assert.equal(r.intercepted, 0);
  assert.ok(r.qber < 0.02, `error rate ${r.qber}`);
  assert.ok(r.finalLen > 0 && r.key.length > 0);
});

test("Eve on every photon pushes the error rate near 25% and stops the run", () => {
  const r = run(1);
  assert.equal(r.verdict, "errors");
  assert.ok(Math.abs(r.qber - 0.25) < 0.02, `error rate ${r.qber}`);
  assert.equal(r.finalLen, 0);
});

test("the same seed gives the same run", () => {
  assert.deepEqual(run(1), run(1));
});

test("the page opens on the finished run", () => {
  const app = readFileSync(new URL("app.js", web), "utf8");
  const recompute = app.slice(app.indexOf("function recompute("), app.indexOf("function wire()"));
  assert.match(recompute, /revealed = run\.records\.length/);
  assert.match(app, /const state = \{ eve: 0, fraction: 100, noise: 1, photons: 20000, seed: 1 \}/);
});
