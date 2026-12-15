/**
 * Brings pictures drawn by hand in any image tool into the game.
 *
 * 1. node scripts/art-inbox.mjs prepare programmer
 *    writes one ready message with the descriptions of all missing pictures and samples of the style to art-inbox/programmer.
 * 2. Draw the pictures and save them to the same folder as tester.png, cafe.png.
 * 3. node scripts/art-inbox.mjs import programmer
 *    cuts out the background, puts all poses on one line at one scale, saves the result to public/stage
 *    and draws preview.png, where every pose can be checked by eye.
 */
import { existsSync } from "node:fs";
import { mkdir, readdir, writeFile } from "node:fs/promises";
import { join, parse } from "node:path";
import sharp from "sharp"; // installed together with Next.js
import { careers, CELL, getJobs, getStageFile } from "./stage-art.mjs";

const [command, career, ...ids] = process.argv.slice(2);
if (!["prepare", "import"].includes(command) || !careers[career]) {
  throw new Error("Usage: node scripts/art-inbox.mjs prepare|import <careerId> [picture ids]");
}

const inbox = new URL(`../art-inbox/${career}/`, import.meta.url).pathname;
// No character wears this colour, so it can be cut out safely.
const jobs = getJobs(careers[career], "a perfectly flat, solid magenta background (#FF00FF)");

const SHEET = { columns: 4, rows: 2 };
/** The height of a standing character in the finished sheet. */
const STANDING = 444;
const PLACE = { width: 1536, height: 1024 };

const CHARACTER_INTRO =
  "Landscape format 3:2. The attached sample with 8 poses shows the art style and the layout: keep the same pixel size, proportions, outlines and the same 8 poses in the same order. Draw a NEW character, do not copy the clothes or the face from the sample.";
const PLACE_INTRO =
  "Landscape format 3:2. The attached sample with an empty place shows the art style: keep the same pixel size, outlines, colours and the same height of the floor line. Draw a NEW place, do not copy the furniture from the sample.";

/** A room is a good sample for a room, and a street for a street. The pictures of the same career come first. */
function findPlaceSample(id) {
  const isOutdoor = (text) => text.includes("outdoor");
  const wanted = isOutdoor(careers[career].places[id]);
  const all = [career, ...Object.keys(careers)].flatMap((from) =>
    Object.entries(careers[from].places).map(([placeId, text]) => ({ text, file: getStageFile(from, placeId) })),
  );
  return all.find(({ text, file }) => isOutdoor(text) === wanted && existsSync(file)).file;
}

async function prepare() {
  await mkdir(inbox, { recursive: true });
  const isMissing = ({ id }) => !existsSync(getStageFile(career, id));
  const wanted = jobs.filter(ids.length > 0 ? ({ id }) => ids.includes(id) : isMissing);
  if (wanted.length === 0) return console.log(`${career}: all pictures are ready`);

  const character = getStageFile(career, Object.keys(careers[career].visitors)[0]);
  await sharp(character).flatten({ background: "#ff00ff" }).png().toFile(join(inbox, "sample-character.png"));
  const place = wanted.find(({ isSheet }) => !isSheet);
  if (place) await sharp(findPlaceSample(place.id)).png().toFile(join(inbox, "sample-place.png"));

  // One message for the whole set: the common rules are written once, then comes the list of pictures.
  const isSubject = (line) => /^(Character|Place): /.test(line);
  const rules = [true, false].flatMap((isSheet) => {
    const job = wanted.find((each) => each.isSheet === isSheet);
    if (!job) return [];
    const common = job.prompt.split("\n").filter((line) => !isSubject(line));
    return [[isSheet ? "RULES FOR CHARACTERS" : "RULES FOR PLACES", isSheet ? CHARACTER_INTRO : PLACE_INTRO, ...common].join("\n")];
  });
  const list = wanted.map(({ prompt }, i) => `PICTURE ${i + 1}. ${prompt.split("\n").find(isSubject)}`);
  const message = [
    `I need ${wanted.length} separate pictures for one game. Draw them one at a time: every picture is its own image file, never put two of them into one image. Draw PICTURE 1 now. When I write "next", draw the following one by the same rules, looking at the attached samples again.`,
    ...rules,
    ...list,
  ];
  await writeFile(join(inbox, "all.txt"), `${message.join("\n\n")}\n`);
  console.log(`all.txt: ${wanted.map(({ id }) => id).join(", ")}`);
}

/** Reads a picture and decides for every pixel whether it belongs to a character. */
async function readSolid(file) {
  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width, height } = info;
  const colour = (x, y) => data.subarray((y * width + x) * 4, (y * width + x) * 4 + 4);
  const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  const solid = new Uint8Array(width * height);

  const border = [];
  for (let x = 0; x < width; x += 8) border.push(colour(x, 2), colour(x, height - 3));
  const isTransparent = border.every((pixel) => pixel[3] < 128);
  const background = border[Math.floor(border.length / 2)];
  if (!isTransparent && border.filter((pixel) => distance(pixel, background) > 40).length > border.length * 0.05) {
    throw new Error("the background is not one flat colour, please draw it again");
  }
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const pixel = colour(x, y);
      solid[y * width + x] = isTransparent ? Number(pixel[3] >= 128) : Number(distance(pixel, background) > 150);
    }
  if (!isTransparent) removeFringe(data, solid, width, height);
  return { data, solid, width, height };
}

const OUTLINE = [23, 32, 61];

/** Pixels on the edge are a mix of the dark outline and the magenta background. They become pure outline. */
function removeFringe(data, solid, width, height) {
  const isEdge = (x, y) => {
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (!solid[(y + dy) * width + x + dx]) return true;
    return false;
  };
  for (let y = 2; y < height - 2; y++)
    for (let x = 2; x < width - 2; x++) {
      const at = (y * width + x) * 4;
      const isPinkish = Math.min(data[at], data[at + 2]) - data[at + 1] > 45;
      if (solid[y * width + x] && isPinkish && isEdge(x, y)) data.set(OUTLINE, at);
    }
}

/** Finds `count` separate parts in a row of filled or empty lines, ignoring the gaps inside them. */
function split(filled, count) {
  const parts = [];
  for (let i = 0; i < filled.length; i++) {
    if (!filled[i]) continue;
    const last = parts.at(-1);
    if (last && last.end === i - 1) last.end = i;
    else parts.push({ start: i, end: i });
  }
  // Something small that does not touch the body, for example a raised hand, joins the nearest part.
  while (parts.length > count) {
    let nearest = 1;
    for (let i = 2; i < parts.length; i++) {
      if (parts[i].start - parts[i - 1].end < parts[nearest].start - parts[nearest - 1].end) nearest = i;
    }
    parts[nearest - 1].end = parts[nearest].end;
    parts.splice(nearest, 1);
  }
  if (parts.length < count) throw new Error(`found ${parts.length} of ${count} separate poses in a row, please draw it again`);
  return parts;
}

async function importSheet(file) {
  const { data, solid, width, height } = await readSolid(file);
  const rows = split(
    Array.from({ length: height }, (_, y) => solid.subarray(y * width, (y + 1) * width).reduce((a, b) => a + b, 0) > 2),
    SHEET.rows,
  );
  const sprites = rows.flatMap(({ start, end }) => {
    const filled = Array.from({ length: width }, (_, x) => {
      let count = 0;
      for (let y = start; y <= end; y++) count += solid[y * width + x];
      return count > 2;
    });
    return split(filled, SHEET.columns).map((part) => {
      const rowsOfSprite = [];
      for (let y = start; y <= end; y++) {
        if (solid.subarray(y * width + part.start, y * width + part.end + 1).includes(1)) rowsOfSprite.push(y);
      }
      return { left: part.start, right: part.end, top: rowsOfSprite[0], bottom: rowsOfSprite.at(-1) };
    });
  });

  // One scale for all poses, taken from the walking ones: the sitting poses are lower.
  const heights = sprites.slice(0, SHEET.columns).map(({ top, bottom }) => bottom - top + 1);
  const scale = STANDING / Math.max(...heights);
  const warnings = [];
  if (Math.min(...heights) < Math.max(...heights) * 0.93) warnings.push("walking poses have different heights");

  const out = Buffer.alloc(CELL.width * SHEET.columns * CELL.height * SHEET.rows * 4);
  sprites.forEach((sprite, cell) => {
    // All heads are above one point, otherwise the character would jitter while walking.
    const head = [];
    for (let y = sprite.top; y < sprite.top + (sprite.bottom - sprite.top) * 0.3; y++)
      for (let x = sprite.left; x <= sprite.right; x++) if (solid[y * width + x]) head.push(x);
    const middle = (head.reduce((a, b) => Math.min(a, b)) + head.reduce((a, b) => Math.max(a, b))) / 2;
    const [column, row] = [cell % SHEET.columns, Math.floor(cell / SHEET.columns)];
    if ((middle - sprite.left) * scale > CELL.width / 2 || (sprite.right - middle) * scale > CELL.width / 2) {
      warnings.push(`pose ${cell + 1} is too wide and was cut`);
    }
    if ((sprite.bottom - sprite.top) * scale > CELL.foot) warnings.push(`pose ${cell + 1} is too tall and was cut`);

    for (let y = 0; y < CELL.height; y++)
      for (let x = 0; x < CELL.width; x++) {
        const fromX = Math.round(middle + (x - CELL.width / 2) / scale);
        const fromY = Math.round(sprite.bottom - (CELL.foot - y) / scale);
        if (fromX < sprite.left || fromX > sprite.right || fromY < sprite.top || fromY > sprite.bottom) continue;
        const from = fromY * width + fromX;
        if (!solid[from]) continue;
        const to = ((row * CELL.height + y) * CELL.width * SHEET.columns + column * CELL.width + x) * 4;
        data.copy(out, to, from * 4, from * 4 + 3);
        out[to + 3] = 255;
      }
  });
  const size = { width: CELL.width * SHEET.columns, height: CELL.height * SHEET.rows };
  return { warnings, picture: sharp(out, { raw: { ...size, channels: 4 } }).webp({ quality: 88, alphaQuality: 100 }) };
}

/**
 * Places often come out too smooth, so they are rebuilt from big square pixels like the rest of the game.
 * A pixel is either a part of a dark line or a part of a surface, never a mix: this keeps the lines sharp.
 */
async function pixelate(image) {
  const size = 4;
  const { width, height } = PLACE;
  const { data } = await image.removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const out = Buffer.alloc((width / size) * (height / size) * 3);
  for (let i = 0; i < out.length; i += 3) {
    const [left, top] = [((i / 3) % (width / size)) * size, Math.floor(i / 3 / (width / size)) * size];
    const block = Array.from({ length: size * size }, (_, j) => {
      const at = ((top + Math.floor(j / size)) * width + left + (j % size)) * 3;
      return data.subarray(at, at + 3);
    });
    const isDark = (pixel) => pixel[0] + pixel[1] + pixel[2] < 270;
    const dark = block.filter(isDark);
    const main = dark.length >= block.length * 0.45 ? dark : block.filter((pixel) => !isDark(pixel));
    for (let c = 0; c < 3; c++) out[i + c] = main.reduce((sum, pixel) => sum + pixel[c], 0) / main.length;
  }
  return sharp(out, { raw: { width: width / size, height: height / size, channels: 3 } }).resize(width, height, { kernel: "nearest" });
}

async function importPlace(file) {
  const { width, height } = await sharp(file).metadata();
  const warnings = [];
  if (Math.abs(width / height - PLACE.width / PLACE.height) > 0.1) warnings.push("not 3:2, the edges were cut");
  if (width < 1200) warnings.push("small picture, it may look blurred");
  return { warnings, picture: (await pixelate(sharp(file).flatten().resize(PLACE.width, PLACE.height))).webp({ quality: 85 }) };
}

async function importAll() {
  const drawings = (await readdir(inbox)).filter((name) => /\.(png|webp|jpe?g)$/i.test(name));
  const previews = [];
  for (const name of drawings) {
    const job = jobs.find(({ id }) => id === parse(name).name);
    if (!job || (ids.length > 0 && !ids.includes(job.id))) continue;
    try {
      const { warnings, picture } = await (job.isSheet ? importSheet : importPlace)(join(inbox, name));
      const saved = getStageFile(career, job.id);
      await picture.toFile(saved);
      previews.push(await sharp(saved).resize(900, 600, { fit: "contain", background: "#dfe8ff" }).flatten({ background: "#dfe8ff" }).png().toBuffer());
      console.log(`${job.id}: saved${warnings.length > 0 ? `, but ${warnings.join("; ")}` : ""}`);
    } catch (error) {
      console.error(`${job.id}: ${error.message}`);
    }
  }
  if (previews.length === 0) return console.log(`No new pictures in ${inbox}`);
  await sharp({ create: { width: 900, height: 600 * previews.length, channels: 3, background: "#ffffff" } })
    .composite(previews.map((input, i) => ({ input, left: 0, top: 600 * i })))
    .png()
    .toFile(join(inbox, "preview.png"));
}

await (command === "prepare" ? prepare() : importAll());
