// Replays the day into Langfuse with its original timestamps.
//
//   run  -> session        "Opus writes scripts"
//   turn -> trace          from one message by the builder to the next
//   model call, script, robot move, camera look, grasp check -> observations
//
// Safe to run twice: every id comes from the event it describes, so it can see the day is already there and leaves it alone.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import { context } from "@opentelemetry/api";
import { AsyncLocalStorageContextManager } from "@opentelemetry/context-async-hooks";
import { NodeTracerProvider } from "@opentelemetry/sdk-trace-node";
import { LangfuseSpanProcessor } from "@langfuse/otel";
import { LangfuseMedia } from "@langfuse/core";
import { setLangfuseTracerProvider, startObservation, propagateAttributes } from "@langfuse/tracing";
import { KEYS, PROJECT, BASE, root, clock } from "./env.mjs";
import { runs, turns } from "./day.mjs";
import { read } from "./score.mjs";

const hex = (text, n) => createHash("sha256").update("lf-demo/" + text).digest("hex").slice(0, n);
export const traceId = (turn) => hex(`${turn.run}/turn-${turn.n}`, 32);
export const spanId = (eventId) => hex(eventId, 16);

let nextTrace, nextSpan; // OpenTelemetry asks for ids; we hand it ours.
const processor = new LangfuseSpanProcessor({ ...KEYS, flushAt: 200, timeout: 30, shouldExportSpan: () => true, additionalHeaders: { "x-langfuse-ingestion-version": "4" } });
const provider = new NodeTracerProvider({ idGenerator: { generateTraceId: () => nextTrace, generateSpanId: () => nextSpan }, spanProcessors: [processor] });
context.setGlobalContextManager(new AsyncLocalStorageContextManager().enable());
setLangfuseTracerProvider(provider);

const frame = (f) => new LangfuseMedia({ source: "bytes", contentType: "image/jpeg", contentBytes: readFileSync(path.join(root, "data/frames", f.file)) });
const mm = (p) => p && { x: p[0], y: p[1], z: p[2] };
const say = (list) => (list.length > 3 ? list.slice(0, 3).concat(`and ${list.length - 3} more`) : list).join(", ");

/** What one event looks like in Langfuse: [name, type, attributes]. */
function describe(e, turn) {
  switch (e.type) {
    case "model": {
      const u = e.usage;
      const said = turn.events.filter((n) => n.type === "note" && n.end > e.start - 1 && n.end <= e.end + 1500).map((n) => n.text);
      return [e.model, "generation", {
        model: e.model, input: "The prompt is not published.", output: said.at(-1) ?? { next: "calls a tool" },
        usageDetails: { input: u.input, input_cached_tokens: u.cached, output: u.output, ...(u.reasoning && { output_reasoning_tokens: u.reasoning }) },
      }];
    }
    case "look":
      return [`look · ${e.images_seen} picture${e.images_seen > 1 ? "s" : ""}`, "span", {
        input: e.frames ? { cameras: e.frames.map((f) => f.camera) } : { pictures: e.images_seen },
        output: e.frames ? Object.fromEntries(e.frames.map((f) => [f.camera, frame(f)])) : "Picture not published.",
        metadata: { kind: "look", pictures: e.images_seen },
      }];
    case "move":
      return [`move · ${e.purpose || "no reason given"}`, "tool", {
        input: { target_mm: mm(e.target) }, output: { robot_says: e.state, reached_mm: mm(e.reached), miss_mm: e.miss_mm },
        level: e.state === "completed" ? "DEFAULT" : "WARNING",
        metadata: { kind: "move", flown_by: e.flown_by, state: e.state, joints: e.joints, ...(e.time_is_approximate && { time_is_approximate: true }) },
      }];
    case "script":
      return [`new script · ${e.name}`, "event", { input: `written by ${turn.agent}`, output: { file: e.name, lines: e.lines }, metadata: { kind: "script", lines: e.lines } }];
    case "judge":
      return [`grasp check · ${e.held ? "holding it" : "holding nothing"}`, "evaluator", {
        model: e.model, input: "Is the gripper holding something?", output: { held: e.held, confidence: e.confidence, reason: e.reason }, level: e.held ? "DEFAULT" : "WARNING", metadata: { kind: "judge", held: e.held },
      }];
    case "step":
      return [e.script ? `script flies the arm · ${e.name}` : e.name, "tool", {
        input: e.runs ? { runs: e.runs } : { does: e.name }, output: e.error ? { error: e.error } : "done", level: e.error ? "ERROR" : "DEFAULT", statusMessage: e.error,
        metadata: { kind: "step", script: Boolean(e.script) },
      }];
  }
}

const sent = new Set(), ids = runs.flatMap((run) => turns(run.id).flatMap((t) => t.events)).filter((e) => e.type !== "ask" && e.type !== "note").map((e) => spanId(e.id));
const missingFrom = async (list) => { const here = new Set((await read()).map((o) => o.id)); return list.filter((id) => !here.has(id)).length; };
// Sending the day again would show every step twice until Langfuse tidies up.
if (!(await missingFrom(ids))) {
  console.log(`The day is already in Langfuse, all ${ids.length} steps: ${BASE}/project/${PROJECT}/traces`);
  process.exit(0);
}
for (const run of runs) {
  for (const turn of turns(run.id)) {
    turn.agent = run.agent;
    const body = turn.events.filter((e) => e.type !== "ask" && e.type !== "note");
    if (!body.length) continue;
    const start = Math.min(...turn.events.map((e) => e.start)), end = Math.max(...turn.events.map((e) => e.end));
    const tags = [run.pilot === "script" ? "script flies" : "model flies", run.agent];
    propagateAttributes({ sessionId: run.id, tags, traceName: `${run.label} · ${clock(start)}`, metadata: { run: run.id, pilot: run.pilot }, version: "20-dec-2026" }, () => {
      nextTrace = traceId(turn);
      nextSpan = spanId(`${turn.run}/turn-${turn.n}`);
      const last = turn.events.findLast((e) => e.type === "note");
      const root = startObservation(`${run.agent} at work`, { input: turn.ask, output: last?.text, metadata: { kind: "turn", moves: body.filter((e) => e.type === "move").length } }, { asType: "agent", startTime: new Date(start) });
      const open = new Map();
      for (const e of body.sort((a, b) => a.start - b.start || b.end - a.end)) {
        const [name, asType, attributes] = describe(e, turn);
        nextSpan = spanId(e.id);
        const parent = open.get(e.parent) ?? root;
        const o = startObservation(name, attributes, { asType, startTime: new Date(e.start), parentSpanContext: parent.otelSpan.spanContext() });
        if (asType !== "event") o.end(new Date(Math.max(e.end, e.start + 1)));
        open.set(e.id, o);
        sent.add(spanId(e.id));
      }
      root.end(new Date(end));
    });
  }
  await processor.forceFlush();
  console.log(`${run.label.padEnd(28)} sent`);
}
await provider.shutdown();

// Langfuse takes a few seconds to file everything. Score too early and the numbers are wrong, so wait for every last one.
let missing = sent.size;
for (let i = 0; missing && i < 90; i++) {
  missing = await missingFrom([...sent]);
  if (missing) await new Promise((r) => setTimeout(r, 1000));
}
if (missing) {
  console.error(`\n${missing} of ${sent.size} observations have not arrived in Langfuse. Run it again: npm run replay`);
  process.exit(1);
}
console.log(`\nAll ${sent.size} observations are in Langfuse: ${BASE}/project/${PROJECT}/traces`);
