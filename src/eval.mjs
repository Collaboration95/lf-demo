// Does the watcher make the right call, and does a better record help?
// Langfuse keeps the checkpoints as a dataset and every version as an experiment, so versions sit side by side.
//
//   npm run eval                  all versions, five tries each, then the second judge and the slides' data
//   npm run eval -- scores 1      one version, one try, saved to its own file
//   npm run eval -- saved         no model calls: puts the saved answers back into Langfuse, after a reset
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { startActiveObservation } from "@langfuse/tracing";
import { root, at, api } from "./env.mjs";
import { read, alarms, ALARM_AT } from "./score.mjs";
import { watch } from "./watch.mjs";
import { ask, MODEL } from "./llm.mjs";
import { tracing } from "./tracer.mjs";
import { checkpoints, REPEATS, HUMAN } from "./checkpoints.mjs";
import { VERSIONS, WATCHER, JUDGE, JUDGE_SCHEMA } from "./prompts.mjs";

const args = process.argv.slice(2), saved = args[0] === "saved" && JSON.parse(readFileSync(path.join(root, "data/eval/results.json"), "utf8"));
const [only, tries = REPEATS] = saved ? [] : args;
const versions = only ? only.split(",") : Object.keys(VERSIONS);
const { langfuse, flush } = tracing("eval");
const DATASET = "robot-day-checkpoints";

await api("/v2/datasets", { method: "POST", body: { name: DATASET, description: "Eighteen moments from one hackathon day. Who should be flying?" } });
await Promise.all(checkpoints.map((c) => api("/dataset-items", { method: "POST", body: { datasetName: DATASET, id: `${DATASET}-${c.at}`, input: { at: c.at }, expectedOutput: { call: c.right }, metadata: { flying: c.flying } } })));

/** Save a prompt in Langfuse only when its text changed. */
async function prompt(name, text) {
  const now = await api(`/v2/prompts/${name}`).then(() => langfuse.prompt.get(name, { cacheTtlSeconds: 0 }), () => null);
  return now?.prompt === text ? now : langfuse.prompt.create({ name, prompt: text, type: "text", labels: ["production"] });
}
const watcherPrompt = await prompt("watcher", WATCHER), judgePrompt = await prompt("judge", JUDGE);

const day = await read({ from: at("10:50"), to: at("16:00") });
const retry = async (f) => f().catch(() => f());

async function call(moment, version) {
  return startActiveObservation("watcher", async (span) => {
    const r = await retry(() => watch(moment, { version, rows: day }));
    span.update({ model: r.model, input: r.prompt, output: r.answer, usageDetails: r.usage, prompt: watcherPrompt, metadata: { version, evidence: r.proof?.url } });
    return r;
  }, { asType: "generation" });
}
async function sort(answer) {
  if (answer.verdict === "keep going") return "continue";
  return startActiveObservation("judge", async (span) => {
    const input = `1. ${answer.finding} ${answer.next_step}`;
    const r = await retry(() => ask({ system: JUDGE, prompt: input, schema: JUDGE_SCHEMA }));
    span.update({ model: r.model, input, output: r.answer, usageDetails: r.usage, prompt: judgePrompt });
    return r.answer.sorted[0].bucket;
  }, { asType: "evaluator" });
}

/** The same answer again, without asking a model. Its real time is in the metadata, because this one took no time at all. */
const replayed = ({ at: moment, version, try: n, right, flying, ...answer }) => startActiveObservation("watcher", async (span) => {
  span.update({ input: `It is ${moment}. Saved answer from ${saved.ran.slice(0, 10)}. No model was called.`, output: answer, metadata: { version, evidence: answer.proof?.url, seconds: answer.ms / 1000 } });
  return answer;
}, { asType: "span" });

const dataset = await langfuse.dataset.get(DATASET), results = [];
const stamp = saved ? "saved" : new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
const run = (version, n) => dataset.runExperiment({
  name: `watcher: ${VERSIONS[version].label}`, runName: `${Object.keys(VERSIONS).indexOf(version) + 1}. ${VERSIONS[version].short} · try ${n} · ${stamp}`, description: VERSIONS[version].what, metadata: { version, model: MODEL }, maxConcurrency: 9,
  task: async ({ input }) => {
    if (saved) return replayed(saved.results.find((r) => r.at === input.at && r.version === version && r.try === n));
    const r = await call(input.at, version);
    return { ...r.answer, bucket: await sort(r.answer), proof: r.proof, ms: r.ms };
  },
  evaluators: [async ({ input, output, expectedOutput }) => {
    const right = output.bucket === expectedOutput.call;
    results.push({ at: input.at, version, try: n, flying: checkpoints.find((c) => c.at === input.at).flying, right, ...output });
    return { name: "right_call", value: right ? 1 : 0, dataType: "BOOLEAN", comment: `${output.bucket}: ${output.next_step}` };
  }],
  runEvaluators: [async ({ itemResults }) => {
    const share = itemResults.filter((i) => i.evaluations[0]?.value === 1).length / itemResults.length;
    return { name: "right_calls", value: Math.round(share * 100) / 100 };
  }],
});
// Two runs at a time, so the latency Langfuse shows is the model's and not our own queue.
const queue = Array.from({ length: Number(tries) }, (_, i) => versions.map((version) => [version, i + 1])).flat();
const worker = async () => { for (let next; (next = queue.shift()); ) await run(...next); };
await Promise.all([worker(), worker()]);
await flush();
await langfuse.flush?.();
if (saved) {
  console.log(`${results.length} saved answers from ${saved.ran.slice(0, 10)} are back in Langfuse, and ${results.filter((r) => r.flying === "script" && r.right).length} right calls. Nothing in data/ changed.`);
  process.exit(0);
}

const table = versions.map((version) => {
  const mine = results.filter((r) => r.version === version), scripted = mine.filter((r) => r.flying === "script"), flown = mine.filter((r) => r.flying === "model");
  // "First called" needs most of the tries to agree, so one lucky answer does not count.
  const first = checkpoints.find((c) => c.flying === "script" && scripted.filter((r) => r.at === c.at && r.right).length > Number(tries) / 2)?.at ?? null;
  return { version, label: VERSIONS[version].label, right: scripted.filter((r) => r.right).length, of: scripted.length, false_alarms: flown.filter((r) => !r.right).length, of_flown: flown.length, first_called: first };
});
console.table(table);
const rang = alarms(day);
const counter = { limit: ALARM_AT, first: rang[0]?.time, alarms: rang.length, false_alarms: rang.filter((a) => a.flown_by === "model").length, moves_flown_by_model: day.filter((o) => o.kind === "move" && o.metadata.flown_by === "model").length };
console.log(`A plain counter at ${ALARM_AT} moves without a look: first rings ${counter.first}, ${counter.false_alarms} false alarms in ${counter.moves_flown_by_model} moves flown by the model.`);
console.log(`The builder worked it out at ${HUMAN}.`);
mkdirSync(path.join(root, "data/eval"), { recursive: true });
writeFileSync(path.join(root, `data/eval/${only ? versions.join("-") : "results"}.json`), JSON.stringify({ model: MODEL, tries: Number(tries), ran: new Date().toISOString(), human: HUMAN, counter, table, results: results.sort((a, b) => a.version.localeCompare(b.version) || a.at.localeCompare(b.at) || a.try - b.try) }, null, 1));
if (!only) {
  await import("./second-judge.mjs");
  await import("./story.mjs");
}
