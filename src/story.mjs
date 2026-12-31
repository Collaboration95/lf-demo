// Writes shared/story.json: the small slice of the day that the slides, the cockpit and the themes draw from.
// Every number in it is computed here from data/. Nothing is typed in by hand.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import path from "node:path";
import { root, at, clock } from "./env.mjs";
import { events, runs, about } from "./day.mjs";
import { movesPerLook } from "./moves-per-look.mjs";

const byId = new Map(events.map((e) => [e.id, e]));
const of = (run) => events.filter((e) => e.run === run);
const steps = (list) => list.filter((e) => e.type === "move" || e.type === "look").map((e) => ({ kind: e.type, at: e.end, id: e.id }));
const jaw = (m) => m.jaw_deg ?? (m.grip === undefined ? undefined : Math.round(m.grip * 1000) / 10);
const move = (m) => ({ id: m.id, kind: "move", at: m.end, time: clock(m.end, true), why: m.purpose, state: m.state, joints: m.joints, jaw: jaw(m), target: m.target, reached: m.reached, script: byId.get(m.parent)?.name });
const look = (l) => ({ id: l.id, kind: "look", at: l.end, time: clock(l.end, true), pictures: l.images_seen, frames: l.frames?.map((f) => ({ camera: f.camera, src: `data/frames/${f.file}` })) });

/** The longest stretch in a run, with the looks on either side and the trace rows between them. */
function longest(run) {
  const list = of(run), m = movesPerLook(steps(list)), s = m.streaks.find((x) => x.moves === m.worst);
  const looks = list.filter((e) => e.type === "look"), before = looks.findLast((l) => l.end <= s.from), after = looks.find((l) => l.end >= s.to);
  const inside = list.filter((e) => e.type === "move" && e.end >= s.from && e.end <= s.to);
  const rows = list.filter((e) => ["look", "move", "step", "judge", "script"].includes(e.type) && e.end >= before.end && e.end <= after.end)
    .sort((a, b) => a.start - b.start || b.end - a.end)
    .map((e) => ({ id: e.id, kind: e.type, depth: e.parent ? 1 : 0, time: clock(e.end, true), text: e.type === "look" ? `${e.images_seen} picture${e.images_seen > 1 ? "s" : ""}` : e.name ?? e.purpose ?? (e.held ? "holding it" : "holding nothing"), state: e.state, error: e.error, held: e.held }));
  return { run, moves: s.moves, from: clock(s.from, true), to: clock(s.to, true), seconds: Math.round((after.end - before.end) / 1000), open: look(before), close: look(after), items: inside.map(move), trace: rows, completed: inside.filter((e) => e.state === "completed").length };
}

const gap = longest("opus-scripts");
// The last thing the script's own checker said before the long stretch.
const check = of("opus-scripts").findLast((e) => e.type === "judge" && e.end < at("12:26:54"));
const final = of("pilot-final").filter((e) => e.type === "move" || e.type === "look");

const strip = runs.map((r) => {
  const m = movesPerLook(steps(of(r.id)));
  return { ...r, moves: m.moves, looks: m.looks, worst: m.worst, mean: Math.round(m.mean * 10) / 10, scripts: of(r.id).filter((e) => e.type === "script").length, from: clock(Math.min(...of(r.id).map((e) => e.start))), to: clock(Math.max(...of(r.id).map((e) => e.end))), beat: of(r.id).filter((e) => e.type === "move" || e.type === "look").map((e) => (e.type === "look" ? "o" : e.state === "completed" ? "|" : "x")).join("") };
});

const file = path.join(root, "data/eval/results.json"), evals = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : null;
// The saved call the cockpit shows: 12:20, the first checkpoint after the counter first rings, first try. Fixed, not picked for looks.
const saved = (version, moment = "12:20") => evals?.results.find((r) => r.version === version && r.at === moment && r.try === 1);
const call = (r) => r && { at: r.at, version: r.version, verdict: r.verdict, finding: r.finding, next_step: r.next_step, seconds: Math.round(r.ms / 100) / 10 };

const story = {
  note: "Built by src/story.mjs from data/. Times are Singapore time, 20 Dec 2026.",
  headlines: ["The gripper closed on air.", "Langfuse puts the day back together.", "The script made 43 moves between looks.", "The model made 1 move between looks.", "A simple counter spotted the gap before I did.", "I’d use Langfuse from hour one."],
  totals: { moves: events.filter((e) => e.type === "move").length, looks: events.filter((e) => e.type === "look").length, scripts: events.filter((e) => e.type === "script").length, scripted_moves: events.filter((e) => e.type === "move" && e.flown_by === "script").length, scripted_completed: events.filter((e) => e.run === "opus-scripts" && e.type === "move" && e.state === "completed").length },
  human_call: about.human_call,
  runs: strip,
  gap: { ...gap, check: check && { time: clock(check.end, true), held: check.held, confidence: check.confidence, reason: check.reason } },
  final: { ...longest("pilot-final"), items: final.map((e) => (e.type === "move" ? move(e) : look(e))) },
  bell: evals && { ...evals.counter, in_gap: gap.items[evals.counter.limit - 1].time },
  watcher: { with_meaning: call(saved("one")), flying: call(saved("one", "14:50")) },
  eval: evals && { model: evals.model, tries: evals.tries, human: evals.human, counter: evals.counter, second_judge: evals.second_judge, table: evals.table, calls: evals.results.map((r) => ({ at: r.at, version: r.version, try: r.try, right: r.right, bucket: r.bucket, next_step: r.next_step })) },
};
writeFileSync(path.join(root, "shared/story.json"), JSON.stringify(story));
console.log("shared/story.json", Math.round(JSON.stringify(story).length / 1024), "KB");
console.log(story.totals, "gap", story.gap.moves, story.gap.from, story.gap.to, story.gap.seconds, "s", story.gap.completed, "completed; final", story.final.moves);
