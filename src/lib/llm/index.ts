import "server-only";
import { openai } from "./openai";
import type { LLMProvider } from "./types";

// To switch provider: implement LLMProvider, register it here, set LLM_PROVIDER.
const providers: Record<string, LLMProvider> = { openai };

export function getLLM(): LLMProvider {
  const id = process.env.LLM_PROVIDER || "openai";
  const provider = providers[id];
  if (!provider) throw new Error(`Unknown LLM_PROVIDER: ${id}`);
  return provider;
}
