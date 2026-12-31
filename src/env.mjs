// Settings for everything. Reads .env, which `npm run up` writes for you.
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
if (existsSync(path.join(root, ".env"))) process.loadEnvFile(path.join(root, ".env"));

export const PROJECT = "robot-day";
export const BASE = process.env.LANGFUSE_BASE_URL ?? "http://localhost:3100";
export const KEYS = { publicKey: process.env.LANGFUSE_PUBLIC_KEY, secretKey: process.env.LANGFUSE_SECRET_KEY, baseUrl: BASE };
const auth = "Basic " + Buffer.from(`${KEYS.publicKey}:${KEYS.secretKey}`).toString("base64");

/** Call Langfuse's public API. */
export async function api(route, { method = "GET", query, body } = {}) {
  if (!KEYS.secretKey) throw new Error("No Langfuse keys yet. Run: npm run up");
  const url = new URL("/api/public" + route, BASE);
  for (const [k, v] of Object.entries(query ?? {})) if (v !== undefined) url.searchParams.set(k, String(v));
  const res = await fetch(url, { method, headers: { authorization: auth, "content-type": "application/json" }, body: body && JSON.stringify(body) });
  if (!res.ok) throw new Error(`${method} ${url.pathname} ${res.status}: ${(await res.text()).slice(0, 300)}`);
  return res.status === 204 ? null : res.json();
}

/** Read every page of a cursor-paged route. */
export async function all(route, query) {
  const rows = [];
  for (let cursor; ; ) {
    const page = await api(route, { query: { limit: 1000, ...query, cursor } });
    rows.push(...page.data);
    cursor = page.meta?.cursor ?? page.meta?.nextCursor;
    if (!cursor) return rows;
  }
}

// The day happened in Singapore. "12:28" always means 12:28 there, on 20 Dec 2026.
const DAY = "2026-12-20", OFFSET = "+08:00";
export const at = (hhmm) => Date.parse(`${DAY}T${hhmm.length === 5 ? hhmm + ":00" : hhmm}${OFFSET}`);
export const clock = (ms, seconds = false) =>
  new Date(ms).toLocaleTimeString("en-GB", { timeZone: "Asia/Singapore", hour: "2-digit", minute: "2-digit", ...(seconds && { second: "2-digit" }) });
