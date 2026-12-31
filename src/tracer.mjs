// Live tracing for the watcher and the eval, so our own agent is as visible as the one it watches.
import { context } from "@opentelemetry/api";
import { AsyncLocalStorageContextManager } from "@opentelemetry/context-async-hooks";
import { NodeTracerProvider } from "@opentelemetry/sdk-trace-node";
import { LangfuseSpanProcessor } from "@langfuse/otel";
import { LangfuseClient } from "@langfuse/client";
import { setLangfuseTracerProvider } from "@langfuse/tracing";
import { KEYS } from "./env.mjs";

export function tracing(environment) {
  const processor = new LangfuseSpanProcessor({ ...KEYS, environment, additionalHeaders: { "x-langfuse-ingestion-version": "4" } });
  const provider = new NodeTracerProvider({ spanProcessors: [processor] });
  provider.register({ contextManager: new AsyncLocalStorageContextManager().enable() });
  setLangfuseTracerProvider(provider);
  return { langfuse: new LangfuseClient(KEYS), flush: () => processor.forceFlush() };
}
