// Run this in the room, ten minutes before going on. It checks everything the talk touches.
//
//   npm run preflight             check
//   npm run preflight -- open     check, then open every tab in the order the talk uses them
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import { root, api, all, at, clock, BASE, PROJECT } from "./env.mjs";
import { events } from "./day.mjs";
import { read, scorecard, alarms } from "./score.mjs";
import { watch } from "./watch.mjs";

const LOCAL = `http://localhost:${process.env.PORT ?? 4300}`, project = `${BASE}/project/${PROJECT}`;
let failed = 0;
async function check(what, run, fix) {
  try { console.log(`  ok    ${what}: ${await run()}`); }
  catch (e) { failed++; console.log(`  FIX   ${what}: ${e.message.split("\n")[0]}\n        ${fix}`); }
}
const need = (ok, message) => { if (!ok) throw new Error(message); };
const page = async (url) => { const r = await fetch(url); need(r.ok, `${url} answered ${r.status}`); return r; };

console.log();
let rows = [];
await check("Langfuse", async () => { await page(`${BASE}/api/public/health`); return BASE; }, "Open Docker, then: npm run up");
await check("The day", async () => {
  rows = await read();
  const expected = events.filter((e) => e.type !== "ask" && e.type !== "note").length, here = rows.filter((o) => o.kind !== "turn").length;
  need(here === expected, `${here} of ${expected} steps are in Langfuse`);
  return `${here} steps`;
}, "npm run replay && npm run score");
const worst = (run) => scorecard(rows.filter((o) => o.sessionId === run)).worst_moves_per_look;
await check("Moves per look", async () => { need(worst("opus-scripts") === 43 && worst("pilot-final") === 1, `${worst("opus-scripts")} and ${worst("pilot-final")}, expected 43 and 1`); return "43 with scripts, 1 in the final run"; }, "npm run replay && npm run score");
await check("The bell", async () => { const rang = alarms(rows); need(rang.length, "never rang"); return `first rings at ${rang[0].time}`; }, "npm run replay && npm run score");
// The watcher's answers, oldest first. The links open on the first "one number" answer at a given moment.
let answers = [];
await check("Experiments", async () => {
  answers = (await all("/v2/observations", { name: "watcher", fromStartTime: new Date(Date.now() - 60 * 864e5).toISOString(), toStartTime: new Date().toISOString(), fields: "core,basic,time,io,metadata" })).filter((o) => o.metadata?.version).sort((a, b) => a.startTime.localeCompare(b.startTime));
  need(answers.length >= 540, `${answers.length} of 540 watcher answers from the last 60 days`);
  return `${answers.length} watcher answers`;
}, "npm run eval -- saved");
await check("Slides and cockpit", async () => { for (const p of ["/v2/red-strip/", "/cockpit/", "/api/live"]) await page(LOCAL + p); return LOCAL; }, "In a second terminal: npm run show");
await check("Backup pictures", async () => { const lost = ["sessions", "gap", "check", "tower", "experiments"].filter((n) => !existsSync(path.join(root, `docs/langfuse/${n}.png`))); need(!lost.length, `missing ${lost.join(", ")}`); return "docs/langfuse/"; }, "git checkout docs/langfuse");
await check("Live watcher (needs internet)", async () => { const r = await watch("12:20", { rows }); return `answered in ${(r.ms / 1000).toFixed(1)} s. "${r.answer.next_step}"`; }, "Skip the live call and use the saved run. The talk does not depend on it.");

const link = (o) => o && `${project}/traces/${o.traceId}?observation=${o.id}`;
const opus = rows.filter((o) => o.sessionId === "opus-scripts"), gap = scorecard(opus).streaks.find((s) => s.moves === 43);
const tower = rows.filter((o) => o.sessionId === "pilot-final" && o.kind === "look" && String(o.output).includes("langfuseMedia") && o.end < at("15:03:15")).at(-1);
const watcher = (hhmm) => { const o = answers.find((x) => x.metadata.version === "one" && String(x.input).includes(`It is ${hhmm}.`)); return o && link({ ...o, id: o.parentObservationId ?? o.id }); };
const tabs = [
  ["Slides", `${LOCAL}/v2/red-strip/`],
  ["Cockpit", `${LOCAL}/cockpit/`],
  ["The 43 moves", link(opus.find((o) => o.id === gap?.first))],
  ["The clue", link(opus.findLast((o) => o.kind === "judge" && o.end < gap?.from))],
  ["The tower", link(tower)],
  ["Experiments, first tries", `${project}/experiments?filter=${encodeURIComponent("name;string;;contains;try 1")}`],
  ["The watcher at 12:30", watcher("12:30")],
  ["Right calls out of 60", `${LOCAL}/art/eval.png`],
  ["Spare: watcher at 12:20", watcher("12:20")],
  ["Spare: all eight runs", `${project}/sessions?dateRange=${at("10:00")}-${at("17:00")}&orderBy=column-createdAt_order-ASC`],
];
const lost = tabs.filter(([, url]) => !url).length;
failed += lost;
console.log(`\n${tabs.map(([name, url]) => `  ${name.padEnd(26)}${url || "FIX: not found in Langfuse"}`).join("\n")}\n`);
console.log(failed ? `${failed} thing${failed > 1 ? "s" : ""} to fix.` : `Ready. ${clock(Date.now())}`);
if (process.argv[2] === "open") for (const [, url] of tabs.filter(([, url]) => url)) { spawn(process.platform === "darwin" ? "open" : "xdg-open", [url], { stdio: "ignore" }); await new Promise((r) => setTimeout(r, 400)); }
process.exitCode = failed ? 1 : 0;
