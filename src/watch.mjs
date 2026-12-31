// The watcher. Reads Langfuse up to a moment in the day and says the one thing to do next.
//
//   npm run watch -- 12:28            what would it have said at 12:28?
//   npm run watch -- 12:28 trace      the same, without the scorecard
//
// It is traced too, so you can open the watcher's own reasoning in Langfuse.
import { pathToFileURL } from "node:url";
import { createHash } from "node:crypto";
import { at, clock, BASE, PROJECT } from "./env.mjs";
import { read, scorecard } from "./score.mjs";
import { ask } from "./llm.mjs";
import { GOAL, MEANING, WATCHER, WATCHER_SCHEMA, VERSIONS } from "./prompts.mjs";

const WINDOW = 20 * 60_000; // it reads the last 20 minutes, like someone walking up to the desk
const short = (id) => createHash("sha1").update(id).digest("hex").slice(0, 4);
const text = (v) => (typeof v === "string" ? v : JSON.stringify(v ?? ""));
const parse = (v) => { try { return typeof v === "string" ? JSON.parse(v) : v; } catch { return v; } };

/** The record as plain lines. `chat` sees less, on purpose: it is what the builder had on the day. */
export function record(rows, version) {
  const lines = [], ids = new Map();
  const line = (o, body, deep) => { const id = short(o.id); ids.set(id, o); lines.push([deep ? o.start : o.end, `${clock(o.end, true)} [${id}] ${deep ? "    " : ""}${body}`]); };
  for (const o of rows) {
    const out = parse(o.output), inside = version !== "chat" && o.metadata?.flown_by === "script";
    if (o.kind === "turn" && o.input) lines.push([o.start, `${clock(o.start, true)} BUILDER: ${text(o.input)}`]);
    else if (o.type === "GENERATION" && typeof out === "string") line(o, `AGENT: ${out}`);
    else if (o.kind === "move") line(o, `robot ${o.name}: ${o.metadata.state}`, inside);
    else if (version === "chat") continue;
    else if (o.kind === "look") line(o, `agent is shown ${o.metadata.pictures} picture(s)`);
    else if (o.kind === "script") line(o, `agent wrote ${out.file} (${out.lines} lines)`);
    else if (o.kind === "judge") line(o, `${o.name} (${out.confidence}): ${out.reason}`);
    else if (o.kind === "step") line(o, `agent runs: ${o.name.replace("script flies the arm · ", "")}${o.statusMessage ? ` -> CRASHED ${o.statusMessage}` : ""}`);
  }
  return { body: lines.sort((a, b) => a[0] - b[0]).map((l) => l[1]).join("\n"), ids };
}

/** The scorecard as text. It leaves out who was flying, because that would hand the watcher the answer. */
const card = (rows) => {
  const { streaks, moves_flown_by_a_script, ...c } = scorecard(rows);
  const worst = [...streaks].sort((a, b) => b.moves - a.moves).slice(0, 3).filter((s) => s.moves > 3).map((s) => `${s.moves} moves from ${clock(s.from, true)} to ${clock(s.to, true)}`);
  return Object.entries({ ...c, longest_stretches_without_a_look: worst.join("; ") || "none" }).map(([k, v]) => `${k.replaceAll("_", " ")}: ${v}`).join("\n");
};

/** Ask the watcher about one moment. `rows` can be passed in to save a read. */
export async function watch(hhmm, { version = "one", rows, model } = {}) {
  const to = at(hhmm), seen = (rows ?? (await read({ from: to - WINDOW, to }))).filter((o) => (o.kind === "turn" ? o.start : o.end) <= to && o.end > to - WINDOW);
  const { body, ids } = record(seen, version);
  const parts = [`${GOAL}\nIt is ${hhmm}. This is the record of the last 20 minutes.`];
  if (version === "scores" || version === "meaning") parts.push(`SCORECARD\n${card(seen)}`);
  if (version === "one") {
    const worst = scorecard(seen).streaks.reduce((a, b) => (b.moves > (a?.moves ?? 0) ? b : a), null);
    parts.push(`MOVES PER LOOK: ${worst ? `${worst.moves} at worst, from ${clock(worst.from, true)} to ${clock(worst.to, true)}` : "no moves yet"}`);
  }
  if (["meaning", "one", "definition"].includes(version)) parts.push(MEANING);
  const prompt = [...parts, `RECORD\n${body || "Nothing happened."}`].join("\n\n");
  const r = await ask({ system: WATCHER, prompt, schema: WATCHER_SCHEMA, model });
  const proof = ids.get(r.answer.evidence.replace(/[[\]]/g, ""));
  return { ...r, at: hhmm, version, prompt, scorecard: (({ streaks, ...c }) => c)(scorecard(seen)), proof: proof && { id: proof.id, name: proof.name, url: `${BASE}/project/${PROJECT}/traces/${proof.traceId}?observation=${proof.id}` } };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const [hhmm = "12:28", version = "one"] = process.argv.slice(2);
  if (!VERSIONS[version]) throw new Error(`Pick one of: ${Object.keys(VERSIONS).join(", ")}`);
  const r = await watch(hhmm, { version });
  console.log(`\n${hhmm}  ${VERSIONS[version].label}\n\n  ${r.answer.verdict.toUpperCase()}\n  ${r.answer.finding}\n  -> ${r.answer.next_step}\n`);
  if (r.proof) console.log(`  See it: ${r.proof.url}`);
  console.log(`  ${r.model}, ${(r.ms / 1000).toFixed(1)} s\n`);
}
