// The consolidation step. Reads raw observations back out of Langfuse, works out who was flying,
// and writes the answer next to the evidence as Langfuse scores.
import { pathToFileURL } from "node:url";
import { all, api, at, clock } from "./env.mjs";
import { runs } from "./day.mjs";
import { movesPerLook } from "./moves-per-look.mjs";

const iso = (ms) => new Date(ms).toISOString();

/** Everything Langfuse knows between two times, oldest first. Nothing after `to` is ever read. */
export async function read({ from = at("11:00"), to = at("16:00"), sessionId } = {}) {
  const rows = await all("/v2/observations", { fromStartTime: iso(from), toStartTime: iso(to), sessionId, fields: "core,basic,time,io,metadata,model,usage,trace_context" });
  // One row per step, the newest copy, in case the day was ever sent twice.
  const newest = new Map();
  for (const o of rows) if (!(newest.get(o.id)?.updatedAt > o.updatedAt)) newest.set(o.id, o);
  return [...newest.values()]
    .map((o) => ({ ...o, start: Date.parse(o.startTime), end: Date.parse(o.endTime ?? o.startTime), kind: o.metadata?.kind }))
    .filter((o) => o.end <= to || o.kind === "turn")
    .sort((a, b) => a.end - b.end || a.start - b.start);
}

/** The scorecard: one small object that says who is flying and what it got us. */
export function scorecard(rows) {
  const flight = movesPerLook(rows.filter((o) => o.kind === "move" || o.kind === "look").map((o) => ({ kind: o.kind, at: o.end, id: o.id })));
  const moves = rows.filter((o) => o.kind === "move"), checks = rows.filter((o) => o.kind === "judge");
  return {
    moves: flight.moves, looks: flight.looks,
    worst_moves_per_look: flight.worst, mean_moves_per_look: Math.round(flight.mean * 10) / 10,
    moves_flown_by_a_script: moves.filter((o) => o.metadata.flown_by === "script").length,
    new_scripts: rows.filter((o) => o.kind === "script").length,
    moves_the_robot_called_completed: moves.filter((o) => o.metadata.state === "completed").length,
    grasp_checks_holding_nothing: checks.filter((o) => o.metadata.held === false).length,
    grasp_checks: checks.length,
    crashed_steps: rows.filter((o) => o.kind === "step" && o.level === "ERROR").length,
    streaks: flight.streaks,
  };
}

/** No model needed. Ring once per blind stretch, at the moment the count reaches the limit. */
export const ALARM_AT = 10;
export function alarms(rows, limit = ALARM_AT) {
  const out = [];
  for (const run of Map.groupBy(rows.filter((o) => o.kind === "move" || o.kind === "look"), (o) => o.sessionId).values()) {
    let n = 0;
    for (const o of run) {
      n = o.kind === "look" ? 0 : n + 1;
      if (n === limit) out.push({ at: o.end, time: clock(o.end, true), run: o.sessionId, move: o.id, trace: o.traceId, flown_by: o.metadata.flown_by });
    }
  }
  return out.sort((a, b) => a.at - b.at);
}

async function main() {
  const rows = await read();
  const byTrace = Map.groupBy(rows, (o) => o.traceId), bySession = Map.groupBy(rows, (o) => o.sessionId);
  const scores = [];
  const put = (id, target, name, value, dataType, comment) => scores.push({ id, ...target, name, value, dataType, comment });

  for (const [traceId, list] of byTrace) {
    const c = scorecard(list);
    if (!c.moves) continue;
    put(`${traceId}-worst`, { traceId }, "moves_per_look", c.worst_moves_per_look, "NUMERIC", `${c.moves} moves, ${c.looks} looks. This is the longest run of moves without a picture reaching the model.`);
    put(`${traceId}-pilot`, { traceId }, "who_is_flying", c.moves_flown_by_a_script > c.moves / 2 ? "a script" : "the model", "CATEGORICAL");
    // Pin the long blind stretches to the exact move where they began.
    for (const s of c.streaks) if (s.moves >= 10) put(`${s.first}-blind`, { traceId, observationId: s.first }, "blind_streak", s.moves, "NUMERIC", `${s.moves} moves without a look, ${clock(s.from, true)} to ${clock(s.to, true)}.`);
  }
  for (const run of runs) {
    const c = scorecard(bySession.get(run.id) ?? []);
    const sessionId = run.id;
    if (c.moves) put(`${run.id}-worst`, { sessionId }, "moves_per_look", c.worst_moves_per_look, "NUMERIC");
    put(`${run.id}-scripts`, { sessionId }, "new_scripts", c.new_scripts, "NUMERIC");
    put(`${run.id}-blocks`, { sessionId }, "blocks_placed", run.blocks_placed, "NUMERIC", "Counted by a person from the camera.");
    console.log(run.label.padEnd(26), String(c.moves).padStart(4), "moves", String(c.looks).padStart(4), "looks   worst", String(c.worst_moves_per_look).padStart(2), "  blocks", run.blocks_placed);
  }
  for (let i = 0; i < scores.length; i += 20) await Promise.all(scores.slice(i, i + 20).map((body) => api("/scores", { method: "POST", body })));
  console.log(`\n${scores.length} scores written.`);
  const rang = alarms(rows), wrong = rang.filter((a) => a.flown_by === "model").length;
  console.log(`An alarm at ${ALARM_AT} moves without a look rings first at ${rang[0]?.time}. False alarms while the model was flying: ${wrong}.`);
}
if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) await main();
