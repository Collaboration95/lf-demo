// Asks a model one question and gets JSON back. No API key: it uses the Claude Code or Codex login already on this laptop.
// The model gets no tools, no files and no memory. It sees the prompt and nothing else.
import { spawn } from "node:child_process";
import { mkdtempSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const cwd = mkdtempSync(path.join(tmpdir(), "lf-demo-")); // an empty folder, so no project notes leak in

function run(cmd, args, input, timeout) {
  return new Promise((resolve, reject) => {
    const p = spawn(cmd, args, { cwd, stdio: ["pipe", "pipe", "pipe"], timeout });
    let out = "", err = "";
    p.stdout.on("data", (d) => (out += d));
    p.stderr.on("data", (d) => (err += d));
    p.on("error", reject);
    p.on("close", (code) => (code === 0 ? resolve(out) : reject(new Error(`${cmd} stopped (${code}): ${(err || out).slice(-300)}`))));
    p.stdin.end(input);
  });
}

export const MODEL = process.env.WATCHER_MODEL ?? "claude-sonnet-5-6";

// At most this many questions at once, however many callers there are.
const LIMIT = Number(process.env.WATCHER_PARALLEL ?? 18), waiting = [];
let busy = 0;
export async function ask(question) {
  if (busy >= LIMIT) await new Promise((go) => waiting.push(go));
  else busy++;
  try { return await askNow(question); }
  finally { waiting.length ? waiting.shift()() : busy--; }
}

async function askNow({ system, prompt, schema, model = MODEL, timeout = 120_000 }) {
  const t0 = Date.now();
  if (model.startsWith("claude")) {
    const raw = JSON.parse(await run("claude", ["-p", "--model", model, "--output-format", "json", "--system-prompt", system, "--json-schema", JSON.stringify(schema), "--effort", "low", "--tools", "", "--strict-mcp-config", "--setting-sources", "", "--disable-slash-commands", "--no-session-persistence"], prompt, timeout));
    if (raw.is_error) throw new Error(String(raw.result).slice(0, 300));
    const u = raw.usage ?? {};
    return { answer: raw.structured_output ?? JSON.parse(raw.result), model, ms: Date.now() - t0, usage: { input: (u.input_tokens ?? 0) + (u.cache_creation_input_tokens ?? 0), input_cached_tokens: u.cache_read_input_tokens ?? 0, output: u.output_tokens ?? 0 } };
  }
  const id = Math.random().toString(36).slice(2), sf = path.join(cwd, id + ".schema.json"), of = path.join(cwd, id + ".json");
  writeFileSync(sf, JSON.stringify(schema));
  await run("codex", ["exec", "--skip-git-repo-check", "--ephemeral", "-s", "read-only", "-m", model, "-c", 'model_reasoning_effort="low"', "--output-schema", sf, "-o", of, "-"], system + "\n\n" + prompt, timeout);
  return { answer: JSON.parse(readFileSync(of, "utf8")), model, ms: Date.now() - t0, usage: undefined };
}
