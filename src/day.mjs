// The day itself: 2,842 sanitised events from eight agent runs.
import { readFileSync } from "node:fs";
import path from "node:path";
import { root } from "./env.mjs";

export const about = JSON.parse(readFileSync(path.join(root, "data/runs.json"), "utf8"));
export const runs = about.runs;
export const events = readFileSync(path.join(root, "data/day.jsonl"), "utf8").trim().split("\n").map((l) => JSON.parse(l));

/** Split a run into turns. A turn starts when the builder says something. */
export function turns(runId) {
  const out = [];
  for (const e of events) {
    if (e.run !== runId) continue;
    if (e.type === "ask" || !out.length) out.push({ run: runId, n: out.length + 1, ask: e.type === "ask" ? e.text : null, events: [] });
    out.at(-1).events.push(e);
  }
  // A builder who sends two messages in a row is still one turn.
  return out.reduce((kept, t) => {
    const last = kept.at(-1);
    if (last && !last.events.some((e) => e.type !== "ask" && e.type !== "model")) {
      last.events.push(...t.events);
      last.ask = [last.ask, t.ask].filter(Boolean).join(" ");
    } else kept.push({ ...t, n: kept.length + 1 });
    return kept;
  }, []);
}
