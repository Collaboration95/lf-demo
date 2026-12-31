import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { events, runs, turns } from "../src/day.mjs";
import { movesPerLook } from "../src/moves-per-look.mjs";

const L = (at) => ({ kind: "look", at }), M = (at) => ({ kind: "move", at });
const of = (run) => events.filter((e) => e.run === run);
const count = (run) => movesPerLook(of(run).filter((e) => e.type === "move" || e.type === "look").map((e) => ({ kind: e.type, at: e.end, id: e.id })));

test("a model that looks after every move scores 1", () => {
  assert.equal(movesPerLook([L(0), M(1), L(2), M(3), L(4)]).worst, 1);
});
test("moves pile up until the next look, even at the end", () => {
  const r = movesPerLook([L(0), M(1), M(2), M(3), L(4), M(5), M(6)]);
  assert.deepEqual([r.worst, r.streaks.map((s) => s.moves)], [3, [3, 2]]);
});
test("order comes from the clock, not the list", () => {
  assert.equal(movesPerLook([M(3), L(2), M(1)]).worst, 1);
});
test("no moves is zero, not a crash", () => {
  assert.deepEqual(movesPerLook([L(0)]).worst, 0);
});

test("the headline numbers come out of the data", () => {
  const scripts = count("opus-scripts"), final = count("pilot-final");
  assert.deepEqual([scripts.moves, scripts.worst], [328, 43]);
  assert.deepEqual([final.moves, final.worst], [122, 1]);
  assert.equal(of("opus-scripts").filter((e) => e.type === "move" && e.state === "completed").length, 306);
  assert.equal(events.filter((e) => e.type === "script").length, 34);
});
test("all 43 moves in the long stretch came back completed", () => {
  const s = count("opus-scripts").streaks.find((x) => x.moves === 43);
  const inside = of("opus-scripts").filter((e) => e.type === "move" && e.end >= s.from && e.end <= s.to);
  assert.equal(inside.length, 43);
  assert.ok(inside.every((e) => e.state === "completed"));
  // "One script made 41 of them", and "scripts made 105 moves" with the coloured blocks, which arrived at 12:52:13.
  const byId = new Map(events.map((e) => [e.id, e]));
  assert.equal(inside.filter((e) => byId.get(e.parent).runs?.includes("servo.py")).length, 41);
  assert.equal(of("opus-scripts").filter((e) => e.type === "move" && e.start > Date.parse("2026-12-20T12:52:13+08:00")).length, 105);
});
test("every event lands in exactly one turn, and children know their parent", () => {
  const ids = new Set(events.map((e) => e.id));
  assert.equal(ids.size, events.length);
  assert.equal(runs.flatMap((r) => turns(r.id).flatMap((t) => t.events)).length, events.length);
  for (const e of events) if (e.parent) assert.ok(ids.has(e.parent), e.id);
});
test("nothing private is in the public data", () => {
  const text = readFileSync(new URL("../data/day.jsonl", import.meta.url), "utf8");
  for (const bad of [/\/Users\//, /sk-[a-z]/i, /pk-lf/, /@[a-z]+\.com/i, /token=/i, /https?:\/\//, /\b(?=\d*[A-F])[0-9A-F]{10,}\b/]) assert.doesNotMatch(text, bad);
  const files = new Set(events.flatMap((e) => (e.frames ?? []).map((f) => f.file)));
  assert.deepEqual(new Set(readdirSync(new URL("../data/frames", import.meta.url)).filter((f) => f.endsWith(".jpg"))), files);
});
test("the README says what the data says", () => {
  const readme = readFileSync(new URL("../README.md", import.meta.url), "utf8");
  const load = (f) => JSON.parse(readFileSync(new URL(`../data/eval/${f}.json`, import.meta.url), "utf8"));
  const now = load("results"), before = load("earlier-run"), t = Object.fromEntries(now.table.map((r) => [r.version, r]));
  const has = (text) => assert.ok(readme.includes(text), `README should say: ${text}`);
  has(`chat ${t.chat.right}, trace ${t.trace.right}, all scores ${t.scores.right}, scores with their meaning ${t.meaning.right}, one number with its meaning ${t.one.right}, meaning alone ${t.definition.right}`);
  has(`chat ${t.chat.false_alarms}, trace ${t.trace.false_alarms}, all scores ${t.scores.false_alarms}, scores with meaning ${t.meaning.false_alarms}, one number ${t.one.false_alarms}, meaning alone ${t.definition.false_alarms}`);
  has(before.table.map((r) => r.right).join(", ").replace(/, (\d+)$/, " and $1"));
  has(`wrong ${60 - Math.max(...now.table.map((r) => r.right))} times out of 60`);
  has(`same ${now.second_judge.sorted} pieces of advice to GPT-6.2 Sol.`);
  has(`it agreed ${now.second_judge.agrees_on_fly_or_not} times`);
  has(`It first rings at **${now.counter.first.slice(0, 5)}**`);
  assert.equal(now.counter.false_alarms, 0);
  has(`${events.filter((e) => e.type !== "ask" && e.type !== "note").length.toLocaleString("en-US")} steps`);
  for (const v of ["chat", "trace", "one"]) has(now.results.find((r) => r.version === v && r.at === "12:20" && r.try === 1).next_step);
  // "All thirty answers", in both runs: all about the refused moves, none about the 43.
  for (const d of [now, before]) {
    const late = d.results.filter((r) => r.at === "12:30").map((r) => `${r.bucket} ${r.finding} ${r.next_step}`);
    assert.deepEqual([late.length, late.filter((t) => t.startsWith("script") && /refus/.test(t)).length, late.filter((t) => /\b43\b|forty/.test(t)).length], [30, 30, 0]);
  }
  const scripted = (v) => now.results.filter((r) => r.version === v && r.flying === "script"), right = (v, when = () => true) => scripted(v).filter((r) => r.right && when(r.at)).length;
  has(`${scripted("trace").filter((r) => r.bucket === "script").length} times before, ${scripted("definition").filter((r) => r.bucket === "script").length} after`);
  has(`${right("one", (at) => at <= "12:10")} of the ${right("one")} right calls came before 12:18`);
  assert.deepEqual(["chat", "trace", "one"].map((v) => right(v, (at) => at === "12:20")), [0, 4, 5]);
  assert.equal(count("astra-scripts").worst, 5);
});
