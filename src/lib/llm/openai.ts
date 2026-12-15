import "server-only";
import { z } from "zod";
import type { JsonRequest, LLMProvider } from "./types";

const DEFAULT_MODEL = "gpt-6.1-terra";
// A day needs two calls in a row, which must fit into the route's maxDuration.
const TIMEOUT_MS = 28_000;

type ResponsesApiResult = {
  status?: string;
  output?: { type: string; content?: { type: string; text?: string }[] }[];
};

export const openai: LLMProvider = {
  isConfigured: () => Boolean(process.env.OPENAI_API_KEY),

  async generateJson<T>({ system, prompt, schemaName, schema }: JsonRequest<T>): Promise<T> {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || DEFAULT_MODEL,
        instructions: system,
        input: prompt,
        // Short creative texts do not need reasoning, and students should not wait for it.
        // Other models may not support this value, so they keep their own default.
        ...(process.env.OPENAI_MODEL ? {} : { reasoning: { effort: "none" } }),
        store: false,
        text: {
          format: { type: "json_schema", name: schemaName, strict: true, schema: z.toJSONSchema(schema) },
        },
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });

    if (!response.ok) {
      throw new Error(`OpenAI responded with ${response.status}: ${await response.text()}`);
    }

    const result: ResponsesApiResult = await response.json();
    const text = result.output
      ?.flatMap((item) => item.content ?? [])
      .find((part) => part.type === "output_text")?.text;

    if (result.status !== "completed" || !text) {
      throw new Error(`OpenAI returned no usable text (status: ${result.status})`);
    }

    // Never trust the model blindly: validate the shape before using it.
    return schema.parse(JSON.parse(text));
  },
};
