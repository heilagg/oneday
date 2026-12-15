/** What the pictures of the simulator look like: descriptions for the image model and the sizes the game expects. */
import { readFile } from "node:fs/promises";

export const careers = JSON.parse(await readFile(new URL("./stage-prompts.json", import.meta.url), "utf8"));

/** Size of one sprite in the saved sheet. Keep in sync with src/lib/stage-engine.ts. */
export const CELL = { width: 448, height: 480, foot: 476 };

export const getStageFile = (career, id) => new URL(`../public/stage/${career}/${id}.webp`, import.meta.url).pathname;

const PIXEL_ART = `Cute chibi pixel art for a cozy life-simulation game, 16-bit era look: big visible square pixels on one consistent grid, limited bright palette, dark navy one-pixel outlines, flat shading with two tones, no anti-aliasing, no gradients, no blur. No text, letters, numbers, logos or watermarks.`;

/** Image models differ: some can draw on a transparent background, others need a colour that is cut out later. */
const sheet = (character, side, bottomRow, background) => `${PIXEL_ART}
A sprite sheet on ${background} with no shadows, no grid lines and no floor. Exactly 8 separate sprites in 2 rows of 4, evenly spaced with wide empty gaps, all at exactly the same scale, the feet of each row on one common line.
Chibi proportions: the head is half of the total height, huge sparkling eyes, tiny body, small blush.
Character: ${character}. The same character with the same clothes in every sprite.
Top row: four different frames of a walking cycle, strict side view facing ${side}:
1 wide step, the near leg forward and the near arm back; 2 standing on the near leg, the far knee lifted and the far foot off the ground; 3 wide step, the far leg forward and the near arm forward; 4 standing on the far leg, the near knee lifted and the near foot off the ground.
Bottom row: ${bottomRow}`;

const hero = (character, background) =>
  sheet(
    character,
    "right",
    `1 standing, front view, happy, waving one hand with nothing in it; 2 sitting on a small navy office chair on wheels, strict side view facing right, both hands typing on a thin open navy laptop that floats in front at the height of the hands, no desk; 3 the same sitting pose with the same chair and the same laptop, open talking mouth, one hand raised, explaining; 4 standing, strict side view facing right, open talking mouth, one arm stretched forward, explaining.`,
    background,
  );

const visitor = (character, background) =>
  sheet(
    character,
    "left",
    `1 standing, strict side view facing left, open talking mouth, one hand raised; 2 sitting on a small wooden chair, strict side view facing left, listening with closed mouth; 3 the same sitting pose on the same chair, open talking mouth and one hand raised; 4 the same sitting pose on the same chair, happy with closed smiling eyes.`,
    background,
  );

const place = (description) => `${PIXEL_ART}
An empty place for a side-view game, seen straight from the side like a dollhouse, no perspective distortion. The back wall fills the upper 75 percent of the picture, below it is a plain flat floor strip over the full width where characters will walk. Everything stands against the wall with its bottom exactly on the line between wall and floor. No people, no animals, no desk, no chairs, no wall clock. Uncluttered, large calm areas, warm friendly light, palette of cream, sky blue, warm yellow and soft coral with navy outlines. Indoors there is a closed door at the far left edge and a closed door at the far right edge.
Place: ${description}.`;

/** Everything that has to be drawn for one career. */
export const getJobs = ({ heroes, visitors, places }, background = "a transparent background") => [
  ...Object.entries(heroes).map(([id, text]) => ({ id, prompt: hero(text, background), isSheet: true })),
  ...Object.entries(visitors).map(([id, text]) => ({ id, prompt: visitor(text, background), isSheet: true })),
  ...Object.entries(places).map(([id, text]) => ({ id, prompt: place(text), isSheet: false })),
];
