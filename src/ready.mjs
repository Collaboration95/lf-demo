// Waits until Langfuse answers, then says how to sign in.
import { BASE } from "./env.mjs";

for (let i = 0; i < 180; i++) {
  const ok = await fetch(BASE + "/api/public/health").then((r) => r.ok, () => false);
  if (ok) {
    console.log(`Langfuse is up: ${BASE}\nSign in as demo@example.com. The password is LANGFUSE_LOGIN_PASSWORD in .env.`);
    process.exit(0);
  }
  await new Promise((r) => setTimeout(r, 1000));
}
console.error("Langfuse did not come up in 3 minutes. Try: docker compose --env-file .env -f langfuse/compose.yml logs web");
process.exit(1);
