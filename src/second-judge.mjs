// Is the judge any good? A second model from a different company sorts the same advice, told no more than the first.
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { root } from "./env.mjs";
import { ask } from "./llm.mjs";
import { JUDGE, JUDGE_SCHEMA } from "./prompts.mjs";

const file = path.join(root, "data/eval/results.json"), data = JSON.parse(readFileSync(file, "utf8"));
const model = "gpt-6.2-sol";
const list = data.results.filter((r) => r.verdict !== "keep going").map((r, i) => ({ r, key: (i * 7919) % 100003 })).sort((a, b) => a.key - b.key).map((x) => x.r); // shuffled, so versions are mixed
const size = 45, parts = Array.from({ length: Math.ceil(list.length / size) }, (_, i) => list.slice(i * size, (i + 1) * size));
const sorted = (await Promise.all(parts.map(async (part) => {
  const { answer } = await ask({ system: JUDGE, prompt: part.map((r, i) => `${i + 1}. ${r.finding} ${r.next_step}`).join("\n"), schema: JUDGE_SCHEMA, model, timeout: 300_000 });
  return part.map((r, i) => [r, answer.sorted.find((s) => s.id === i + 1)?.bucket]);
}))).flat().filter(([, b]) => b);
const fly = (b) => b === "fly", same = sorted.filter(([r, b]) => fly(r.bucket) === fly(b)).length;
const byVersion = Object.fromEntries(data.table.map((t) => [t.version, sorted.filter(([r, b]) => r.version === t.version && r.flying === "script" && fly(b)).length]));
data.second_judge = { model, sorted: sorted.length, agrees_on_fly_or_not: same, right_by_version: byVersion };
writeFileSync(file, JSON.stringify(data, null, 1));
console.log(`${model} agrees with the first judge on ${same} of ${sorted.length}.`, byVersion);
