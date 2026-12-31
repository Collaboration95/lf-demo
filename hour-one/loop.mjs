// The file I would paste into every project in the first hour.
//
//   npm install @langfuse/tracing @langfuse/otel @langfuse/client @opentelemetry/sdk-trace-node
//   Set LANGFUSE_PUBLIC_KEY, LANGFUSE_SECRET_KEY and LANGFUSE_BASE_URL before this file is imported.
//
//   const run = loop("my agent");
//   try {
//     run.look("camera", { output: "a red block, left of the gripper" });   // fresh evidence reached the model
//     run.act("move", { input: { x: 200 }, output: "completed" });          // the agent changed something
//   } finally { await run.end(); }                                          // even when the agent crashes
//
// Every call becomes an observation in Langfuse. When the agent acts ten times without looking,
// it rings once, and pins the count to the exact action where the blind stretch began. It sends that
// straight away, so a crash in the middle of a long stretch still leaves the evidence behind.
// "Look" and "act" are yours to define: a test run and a file edit, a page load and a click.
import { NodeTracerProvider } from "@opentelemetry/sdk-trace-node";
import { LangfuseSpanProcessor } from "@langfuse/otel";
import { LangfuseClient } from "@langfuse/client";
import { setLangfuseTracerProvider, startObservation } from "@langfuse/tracing";

const processor = new LangfuseSpanProcessor(); // reads LANGFUSE_PUBLIC_KEY, LANGFUSE_SECRET_KEY, LANGFUSE_BASE_URL
setLangfuseTracerProvider(new NodeTracerProvider({ spanProcessors: [processor] }));

export function loop(name, { alarmAt = 10, onAlarm = (n, what) => console.warn(`${n} actions without a look, starting at "${what}".`) } = {}) {
  const langfuse = new LangfuseClient(), root = startObservation(name, {}, { asType: "agent" });
  let blind = [], worst = 0;
  // One score per stretch: the id stays the same, so a later, higher count replaces the first.
  const pin = () => {
    if (blind.length < alarmAt) return;
    const { otelSpan } = blind[0];
    langfuse.score.observation({ otelSpan }, { id: `acts-per-look-${otelSpan.spanContext().spanId}`, name: "acts_per_look", value: blind.length });
  };
  const send = () => Promise.all([processor.forceFlush(), langfuse.flush()]);
  const add = (what, asType, data) => root.startObservation(what, data, { asType }).end();
  return {
    act(what, data = {}) {
      const o = root.startObservation(what, data, { asType: "tool" });
      o.end();
      blind.push({ otelSpan: o.otelSpan, what });
      worst = Math.max(worst, blind.length);
      if (blind.length === alarmAt) { onAlarm(alarmAt, blind[0].what); pin(); send().catch(() => {}); }
    },
    look(what, data = {}) { pin(); blind = []; add(what, "span", data); },
    async end(output) {
      pin();
      root.update({ output }).end();
      langfuse.score.trace({ otelSpan: root.otelSpan }, { name: "acts_per_look", value: worst });
      await send();
      return { worst, traceId: root.traceId };
    },
  };
}
