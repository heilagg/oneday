import { getCareer } from "@/lib/data";
import { getLLM } from "@/lib/llm";
import { dayPrompt, systemPrompt, verdictPrompt } from "@/lib/prompts";
import { isRateLimited } from "@/lib/rate-limit";
import { daySchema, getLevel, requestSchema, verdictSchema, type Day, type SimulatorError } from "@/lib/simulator";

export const maxDuration = 60;

const fail = (error: SimulatorError, status: number) => Response.json({ error }, { status });

/** The model tends to put the best option first, so mix the options up. */
function shuffleOptions(day: Day): Day {
  return {
    scenes: day.scenes.map((scene) => ({
      ...scene,
      options: scene.options
        .map((option) => ({ option, order: Math.random() }))
        .sort((a, b) => a.order - b.order)
        .map(({ option }) => option),
    })),
  };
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
      const day = await llm.generateJson({
        system,
        prompt: dayPrompt(career),
        schemaName: "working_day",
        schema: daySchema,
      });
      return Response.json(shuffleOptions(day));
    }

    const verdict = await llm.generateJson({
      system,
      prompt: verdictPrompt(career, getLevel(body.choices), body.choices),
      schemaName: "verdict",
      schema: verdictSchema,
    });
    return Response.json(verdict);
  } catch (error) {
    console.error("Simulator request failed:", error);
    return fail("failed", 502);
  }
}
