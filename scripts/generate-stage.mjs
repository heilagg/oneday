/**
 * Draws the pixel-art characters and places of the animated simulator once
 * and saves them to public/stage as static files. The site never calls the image API.
 * Existing files are skipped: delete a file and run the script again to redraw it.
 *
 * Usage: OPENAI_API_KEY=... node scripts/generate-stage.mjs [careerId]
 */
import { access, mkdir, readFile } from "node:fs/promises";
import sharp from "sharp"; // installed together with Next.js

const MODEL = "gpt-image-2.6-flare";
// USD per 1M tokens, https://developers.openai.com/api/docs/pricing
const PRICE = { input: 5, output: 30 };

const PIXEL_ART = `Cute chibi pixel art for a cozy life-simulation game, 16-bit era look: big visible square pixels on one consistent grid, limited bright palette, dark navy one-pixel outlines, flat shading with two tones, no anti-aliasing, no gradients, no blur. No text, letters, numbers, logos or watermarks.`;

const sheet = (character, side, bottomRow) => `${PIXEL_ART}
A sprite sheet on a transparent background with no shadows, no grid lines and no floor. Exactly 8 separate sprites in 2 rows of 4, evenly spaced with wide empty gaps, all at exactly the same scale, the feet of each row on one common line.
Chibi proportions: the head is half of the total height, huge sparkling eyes, tiny body, small blush.
Character: ${character}. The same character with the same clothes in every sprite.
Top row: four different frames of a walking cycle, strict side view facing ${side}:
1 wide step, the near leg forward and the near arm back; 2 standing on the near leg, the far knee lifted and the far foot off the ground; 3 wide step, the far leg forward and the near arm forward; 4 standing on the far leg, the near knee lifted and the near foot off the ground.
Bottom row: ${bottomRow}`;

const hero = (character) =>
  sheet(
    character,
    "right",
    `1 standing, front view, happy, waving one hand with nothing in it; 2 sitting on a small navy office chair on wheels, strict side view facing right, both hands typing on a thin open navy laptop that floats in front at the height of the hands, no desk; 3 the same sitting pose with the same chair and the same laptop, open talking mouth, one hand raised, explaining; 4 standing, strict side view facing right, open talking mouth, one arm stretched forward, explaining.`,
  );

const visitor = (character) =>
  sheet(
    character,
    "left",
    `1 standing, strict side view facing left, open talking mouth, one hand raised; 2 sitting on a small wooden chair, strict side view facing left, listening with closed mouth; 3 the same sitting pose on the same chair, open talking mouth and one hand raised; 4 the same sitting pose on the same chair, happy with closed smiling eyes.`,
  );

const place = (description) => `${PIXEL_ART}
An empty place for a side-view game, seen straight from the side like a dollhouse, no perspective distortion. The back wall fills the upper 75 percent of the picture, below it is a plain flat floor strip over the full width where characters will walk. Everything stands against the wall with its bottom exactly on the line between wall and floor. No people, no animals, no desk, no chairs, no wall clock. Uncluttered, large calm areas, warm friendly light, palette of cream, sky blue, warm yellow and soft coral with navy outlines. Indoors there is a closed door at the far left edge and a closed door at the far right edge.
Place: ${description}.`;

const key = process.env.OPENAI_API_KEY;
if (!key) throw new Error("Set OPENAI_API_KEY first");

// Size of one sprite in the saved sheet. Keep in sync with src/lib/stage-engine.ts.
const CELL = { width: 448, height: 480, foot: 476 };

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

const careers = JSON.parse(await readFile(new URL("./stage-prompts.json", import.meta.url), "utf8"));
let total = 0;

for (const [career, { heroes, visitors, places }] of Object.entries(careers)) {
  if (process.argv[2] && career !== process.argv[2]) continue;
  const folder = new URL(`../public/stage/${career}/`, import.meta.url);
  await mkdir(folder, { recursive: true });
  const jobs = [
    ...Object.entries(heroes).map(([id, text]) => ({ id, prompt: hero(text), isSheet: true })),
    ...Object.entries(visitors).map(([id, text]) => ({ id, prompt: visitor(text), isSheet: true })),
    ...Object.entries(places).map(([id, text]) => ({ id, prompt: place(text), isSheet: false })),
  ];

  await Promise.all(
    jobs.map(async ({ id, prompt, isSheet }) => {
      const file = new URL(`${id}.webp`, folder).pathname;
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
