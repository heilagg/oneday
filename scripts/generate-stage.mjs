/**
 * Draws the pixel-art characters and places of the animated simulator once
 * and saves them to public/stage as static files. The site never calls the image API.
 * Existing files are skipped: delete a file and run the script again to redraw it.
 *
 * To draw the pictures by hand in another tool, see scripts/art-inbox.mjs.
 *
 * Usage: OPENAI_API_KEY=... node scripts/generate-stage.mjs [careerId]
 */
import { access, mkdir } from "node:fs/promises";
import { dirname } from "node:path";
import sharp from "sharp"; // installed together with Next.js
import { careers, CELL, getJobs, getStageFile } from "./stage-art.mjs";

const MODEL = "gpt-image-2.6-flare";
// USD per 1M tokens, https://developers.openai.com/api/docs/pricing
const PRICE = { input: 5, output: 30 };

const key = process.env.OPENAI_API_KEY;
if (!key) throw new Error("Set OPENAI_API_KEY first");

/**
 * Pixel art needs hard edges, so every pixel becomes either solid or fully transparent.
 * The model also places the sprites a little unevenly: put all feet on one line
 * and all heads above one point, otherwise the characters would jitter when they walk.
 */
async function cleanSheet(image) {
  const { data, info } = await sharp(image).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const width = info.width / 4;
  const height = info.height / 2;
  const out = Buffer.alloc(CELL.width * 4 * CELL.height * 2 * 4);

  for (let cell = 0; cell < 8; cell++) {
    const [column, row] = [cell % 4, Math.floor(cell / 4)];
    const solid = [];
    for (let y = 0; y < height; y++)
      for (let x = 0; x < width; x++) {
        const at = ((row * height + y) * info.width + column * width + x) * 4;
        if (data[at + 3] >= 128) solid.push({ x, y, at });
      }
    const top = solid[0].y;
    const bottom = solid.at(-1).y;
    const head = solid.filter(({ y }) => y < top + (bottom - top) * 0.3).map(({ x }) => x);
    const dx = Math.round(CELL.width / 2 - (Math.min(...head) + Math.max(...head)) / 2);
    const dy = CELL.foot - bottom;

    for (const { x, y, at } of solid) {
      if (x + dx < 0 || x + dx >= CELL.width || y + dy < 0) continue;
      const to = ((row * CELL.height + y + dy) * CELL.width * 4 + column * CELL.width + x + dx) * 4;
      data.copy(out, to, at, at + 3);
      out[to + 3] = 255;
    }
  }
  return sharp(out, { raw: { width: CELL.width * 4, height: CELL.height * 2, channels: 4 } }).webp({
    quality: 88,
    alphaQuality: 100,
  });
}

async function draw(prompt, isSheet) {
  const response = await fetch("https://api.openai.com/v1/images/generations", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: MODEL,
      prompt,
      size: "1536x1024",
      quality: "medium",
      output_format: "png",
      background: isSheet ? "transparent" : "opaque",
    }),
  });
  const body = await response.json();
  if (!response.ok) throw new Error(body.error?.message ?? response.status);
  const image = Buffer.from(body.data[0].b64_json, "base64");
  const cost = (body.usage.input_tokens * PRICE.input + body.usage.output_tokens * PRICE.output) / 1e6;
  return { cost, output: isSheet ? await cleanSheet(image) : sharp(image).webp({ quality: 85 }) };
}

let total = 0;

for (const [career, descriptions] of Object.entries(careers)) {
  if (process.argv[2] && career !== process.argv[2]) continue;
  await mkdir(dirname(getStageFile(career, "hero")), { recursive: true });
  await Promise.all(
    getJobs(descriptions).map(async ({ id, prompt, isSheet }) => {
      const file = getStageFile(career, id);
      if (await access(file).then(() => true, () => false)) return;
      try {
        const { cost, output } = await draw(prompt, isSheet);
        await output.toFile(file);
        total += cost;
        console.log(`${career}/${id}: $${cost.toFixed(4)}`);
      } catch (error) {
        console.error(`${career}/${id}: ${error.message}`);
      }
    }),
  );
}
console.log(`Total: $${total.toFixed(2)}`);
