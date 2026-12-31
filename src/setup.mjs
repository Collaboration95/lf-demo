// Writes .env with fresh random secrets, once. Nothing here leaves your laptop.
import { existsSync, writeFileSync } from "node:fs";
import { randomBytes, randomUUID } from "node:crypto";
import path from "node:path";
import { root } from "./env.mjs";

const file = path.join(root, ".env");
if (existsSync(file)) {
  console.log(".env is already there, keeping it.");
} else {
  const secret = (n = 24) => randomBytes(n).toString("hex");
  writeFileSync(file, `LANGFUSE_BASE_URL=http://localhost:3100
LANGFUSE_PORT=3100
MINIO_PORT=3190
LANGFUSE_PUBLIC_KEY=pk-lf-${randomUUID()}
LANGFUSE_SECRET_KEY=sk-lf-${randomUUID()}
LANGFUSE_LOGIN_PASSWORD=${secret(9)}
POSTGRES_PASSWORD=${secret()}
CLICKHOUSE_PASSWORD=${secret()}
MINIO_PASSWORD=${secret()}
REDIS_PASSWORD=${secret()}
SALT=${secret()}
NEXTAUTH_SECRET=${secret()}
ENCRYPTION_KEY=${secret(32)}
`, { mode: 0o600 });
  console.log("Wrote .env with fresh local secrets.");
}
