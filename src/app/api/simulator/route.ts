import { getCareer, type Career } from "@/lib/data";
import { getLLM } from "@/lib/llm";
import type { LLMProvider } from "@/lib/llm/types";
import { outlinePrompt, scenePrompt, systemPrompt, verdictPrompt } from "@/lib/prompts";
import { isRateLimited } from "@/lib/rate-limit";
import {
  getLevel,
  outlineSchema,
  requestSchema,
  sceneDetailsSchema,
  verdictSchema,
  type Day,
  type SimulatorError,
} from "@/lib/simulator";

export const maxDuration = 60;

const fail = (error: SimulatorError, status: number) => Response.json({ error }, { status });

/** The model tends to put the best option first, so mix the options up. */
function shuffle<T>(items: T[]): T[] {
  return items
    .map((item) => ({ item, order: Math.random() }))
    .sort((a, b) => a.order - b.order)
    .map(({ item }) => item);
}

/** Writes a short plot first, then all scenes in parallel: much faster than one long answer. */
async function createDay(llm: LLMProvider, system: string, career: Career): Promise<Day> {
  const outline = await llm.generateJson({
    system,
    prompt: outlinePrompt(career),
    schemaName: "day_outline",
    schema: outlineSchema,
  });

  const scenes = await Promise.all(
    outline.scenes.map(async ({ title }, index) => {
      const scene = await llm.generateJson({
        system,
        prompt: scenePrompt(career, outline, index),
        schemaName: "scene",
        schema: sceneDetailsSchema,
      });
      // The interface shows the time itself, so drop it if the model adds it anyway.
      const cleanTitle = title.replace(/^\d{1,2}:\d{2}[\s.,:–-]*/, "");
      return { title: cleanTitle, situation: scene.situation, options: shuffle(scene.options) };
    }),
  );
  return { scenes };
}

export async function POST(request: Request) {
  const parsed = requestSchema.safeParse(await request.json().catch(() => null));
  const career = parsed.success ? getCareer(parsed.data.careerId) : undefined;
  if (!parsed.success || !career) return fail("failed", 400);

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  if (isRateLimited(ip)) return fail("rate_limited", 429);

  try {
    const llm = getLLM();
    if (!llm.isConfigured()) return fail("not_configured", 503);

    const body = parsed.data;
    const system = systemPrompt(body.lang);

    if (body.action === "day") {
      return Response.json(await createDay(llm, system, career));
    }

    const verdict = await llm.generateJson({
      system,
      prompt: verdictPrompt(career, getLevel(body.choices), body.choices, body.lang),
      schemaName: "verdict",
      schema: verdictSchema,
    });
    return Response.json(verdict);
  } catch (error) {
    console.error("Simulator request failed:", error);
    return fail("failed", 502);
  }
}
