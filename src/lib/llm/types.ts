import type { z } from "zod";

export type JsonRequest<T> = {
  system: string;
  prompt: string;
  /** Short name of the expected object, required by some providers. */
  schemaName: string;
  schema: z.ZodType<T>;
};

/** Implement this interface to plug in another LLM provider. */
export interface LLMProvider {
  isConfigured(): boolean;
  generateJson<T>(request: JsonRequest<T>): Promise<T>;
}
