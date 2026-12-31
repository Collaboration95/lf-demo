// Plays three real minutes of the robot day through loop.mjs, as if it had been there from the start.
//   npm run hour-one
import "../src/env.mjs";
import { events } from "../src/day.mjs";
import { at, clock, BASE, PROJECT } from "../src/env.mjs";
const { loop } = await import("./loop.mjs");

let now;
const run = loop("robot arm, 12:26 to 12:29", { onAlarm: (n, what) => console.log(`${clock(now, true)}  RING  ${n} moves without a look, starting at "${what}"`) });
for (const e of events) {
  if (e.run !== "opus-scripts" || e.end < at("12:26") || e.end > at("12:29")) continue;
  now = e.end;
  if (e.type === "look") run.look("camera", { output: `${e.images_seen} picture` });
  if (e.type === "move") run.act(e.purpose, { input: e.target, output: e.state });
}
const { worst, traceId } = await run.end();
console.log(`Worst stretch: ${worst} moves. ${BASE}/project/${PROJECT}/traces/${traceId}`);
