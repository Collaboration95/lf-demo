// Serves the slides, the cockpit and the themes, and answers two questions live from your local Langfuse.
//
//   GET /api/live                          what Langfuse says about the day right now, with deep links
//   GET /api/watch?at=12:28&version=one    run the watcher at that moment (a few seconds)
//
// Without Langfuse everything still works from the saved day. The cockpit says which one it is using.
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { root, BASE, PROJECT, at } from "./env.mjs";
import { runs } from "./day.mjs";
import { read, scorecard, alarms } from "./score.mjs";
import { watch } from "./watch.mjs";
import { VERSIONS } from "./prompts.mjs";

const PORT = Number(process.env.PORT ?? 4300), project = `${BASE}/project/${PROJECT}`;
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".jsonl": "text/plain; charset=utf-8", ".md": "text/plain; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".gif": "image/gif", ".webp": "image/webp", ".woff2": "font/woff2", ".pdf": "application/pdf", ".txt": "text/plain; charset=utf-8", ".bin": "application/octet-stream" };
const open = (o) => `${project}/traces/${o.traceId}?observation=${o.id}`;
const range = `dateRange=${at("10:00")}-${at("17:00")}`;

let rows, readAt = 0;
async function day() {
  if (!rows || Date.now() - readAt > 60_000) { rows = await read(); readAt = Date.now(); }
  return rows;
}

const answer = {
  async "/api/live"() {
    const all = await day(), byId = new Map(all.map((o) => [o.id, o]));
    const stretch = (run) => {
      const { streaks, ...card } = scorecard(all.filter((o) => o.sessionId === run)), worst = streaks.reduce((a, b) => (b.moves > (a?.moves ?? 0) ? b : a), null);
      return { ...card, longest: worst && { moves: worst.moves, from: worst.from, to: worst.to, url: open(byId.get(worst.first)) } };
    };
    const first = alarms(all)[0];
    return {
      source: "Local Langfuse", observations: all.length,
      runs: Object.fromEntries(runs.map((r) => [r.id, stretch(r.id)])),
      alarm: first && { time: first.time, url: open(byId.get(first.move)) },
      links: { sessions: `${project}/sessions?${range}&orderBy=column-createdAt_order-ASC`, traces: `${project}/traces?${range}`, experiments: `${project}/experiments`, prompt: `${project}/prompts/watcher` },
    };
  },
  async "/api/watch"(q) {
    const moment = /^\d\d:\d\d$/.test(q.get("at") ?? "") ? q.get("at") : "12:28", version = VERSIONS[q.get("version")] ? q.get("version") : "one";
    const r = await watch(moment, { version, rows: await day() });
    return { at: moment, version, ...r.answer, seconds: Math.round(r.ms / 100) / 10, url: r.proof?.url };
  },
};

createServer(async (req, res) => {
  const url = new URL(req.url, "http://x"), send = (code, body, type) => res.writeHead(code, { "content-type": type, "cache-control": "no-store" }).end(body);
  if (answer[url.pathname]) {
    try { return send(200, JSON.stringify(await answer[url.pathname](url.searchParams)), types[".json"]); }
    catch (e) { return send(503, JSON.stringify({ error: e.message.split("\n")[0] }), types[".json"]); }
  }
  // Static files. Nothing hidden, nothing outside the repo.
  let file;
  try { file = path.join(root, path.normalize(decodeURIComponent(url.pathname))); } catch { return send(400, "Bad address", types[".txt"]); }
  const rel = path.relative(root, file);
  if (rel.startsWith("..") || rel.split(path.sep).some((p) => p.startsWith(".") || p === "node_modules")) return send(404, "Not found", types[".txt"]);
  try {
    if ((await stat(file)).isDirectory()) {
      if (!url.pathname.endsWith("/")) return res.writeHead(302, { location: url.pathname + "/" }).end();
      file = path.join(file, "index.html");
    }
    send(200, await readFile(file), types[path.extname(file)] ?? types[".bin"]);
  } catch { send(404, "Not found", types[".txt"]); }
}).listen(PORT, "127.0.0.1", () => console.log(`Slides   http://localhost:${PORT}/deck/\nCockpit  http://localhost:${PORT}/cockpit/\nThemes   http://localhost:${PORT}/themes/`));
