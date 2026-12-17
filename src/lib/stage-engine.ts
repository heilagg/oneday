/**
 * A tiny side-view engine for the animated day: pixel-art characters walk into a place,
 * sit down, work and talk. It only draws; the game itself never waits for it.
 *
 * Every sheet has 2 rows of 4 sprites of the same size (see scripts/generate-stage.mjs).
 */
import { basePath } from "./site";

const CELL = { width: 448, height: 480, foot: 476 };
const WORLD = { width: 1536, height: 1024 };
/** The line where feet stand. */
const FLOOR = 890;
/** The lowest visible line. On wide screens the text panel covers the floor, so more of it is shown. */
const BOTTOM = { tall: 950, wide: 1010 };

const DOOR = { left: 95, right: 1440 };
const SPOT = { hero: 545, visitor: 1030 };
const DESK_TOP = FLOOR - 140;

const INK = "#17203d";

const HERO = { wave: 4, type: 5, sitTalk: 6, standTalk: 7 };
const VISITOR = { standTalk: 4, sit: 5, sitTalk: 6, sitHappy: 7 };

type Actor = { sheet: HTMLImageElement | null; x: number; pose: number; flip: boolean; walking: boolean; alpha: number };
type Who = "hero" | "visitor";

export type StageScene = {
  career: string;
  place: { id: string; desk?: boolean; outdoors?: boolean };
  visitor: string | null;
  /** Minutes since midnight. */
  time: number;
};

/** Where the picture is on the screen, so that speech bubbles and buttons can follow it. */
export type Camera = {
  left: number;
  top: number;
  /** Screen pixels in one unit of the picture. */
  zoom: number;
  hero: number;
  visitor: number;
};

export type StageView = {
  onTime: (minutes: number) => void;
  onCamera: (camera: Camera) => void;
  onFail: () => void;
};

const images = new Map<string, Promise<HTMLImageElement>>();

function loadImage(career: string, id: string): Promise<HTMLImageElement> {
  const src = `${basePath}/stage/${career}/${id}.webp`;
  let image = images.get(src);
  if (!image) {
    image = new Promise((resolve, reject) => {
      const element = new Image();
      element.onload = () => resolve(element);
      element.onerror = () => {
        images.delete(src);
        reject(new Error(`Cannot load ${src}`));
      };
      element.src = src;
    });
    images.set(src, image);
  }
  return image;
}

const newActor = (): Actor => ({ sheet: null, x: 0, pose: 0, flip: false, walking: false, alpha: 0 });

export class StageEngine {
  private readonly context: CanvasRenderingContext2D;
  private frameId = 0;
  private now = 0;
  private tweens = new Set<(now: number) => void>();

  private background: HTMLImageElement | null = null;
  private scene: StageScene | null = null;
  /** The scene where everybody has already come in, so the next one can continue from there. */
  private settled: StageScene | null = null;
  private hero = newActor();
  private visitor = newActor();
  private talking: Who | null = null;
  private working = false;
  private curtain = 1;
  private time = 0;
  private camera = WORLD.width / 2;
  private focus = WORLD.width / 2;
  /** Where the player looks instead of following the characters: -1 is left, 1 is right. */
  private side = 0;
  private hurrying = false;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly reducedMotion: boolean,
    private readonly view: StageView,
  ) {
    this.context = canvas.getContext("2d")!;
    const loop = (now: number) => {
      this.now = now;
      for (const tween of [...this.tweens]) tween(now);
      this.draw();
      this.frameId = requestAnimationFrame(loop);
    };
    this.frameId = requestAnimationFrame(loop);
  }

  destroy() {
    cancelAnimationFrame(this.frameId);
    this.tweens.clear();
  }

  /** The hero greets the player before the day starts. */
  async greet(scene: StageScene) {
    if (!(await this.open(scene))) return;
    this.placeHero(WORLD.width / 2, HERO.wave);
    await this.tween(400, (p) => (this.curtain = 1 - p));
  }

  async play(scene: StageScene) {
    const firstScene = this.scene?.time === scene.time;
    const { settled } = this;
    const stays = settled?.career === scene.career && settled.place.id === scene.place.id;
    const visitorStays = stays && scene.visitor !== null && settled.visitor === scene.visitor;
    if (!(await this.open(scene, stays, visitorStays))) return;
    const { desk, outdoors } = scene.place;
    const edge = outdoors ? { left: -220, right: WORLD.width + 220 } : DOOR;

    if (!visitorStays) this.visitor.x = edge.right;
    if (!stays) {
      this.hero.x = edge.left;
      this.hero.pose = HERO.wave;
      this.camera = this.focus = this.hero.x;
      await this.tween(firstScene ? 250 : 400, (p) => (this.curtain = 1 - p));
      await this.tween(250, (p) => (this.hero.alpha = p));
    }
    const spot = scene.visitor || desk ? SPOT.hero : WORLD.width / 2;
    if (this.hero.x !== spot) await this.walk(this.hero, spot);
    this.hero.pose = desk ? HERO.type : HERO.wave;
    this.working = Boolean(desk) && !visitorStays;
    if (visitorStays) {
      this.settled = scene;
      return;
    }
    if (!scene.visitor) {
      this.focus = this.hero.x + (desk ? 120 : 0);
      this.settled = scene;
      return;
    }

    await this.wait(desk ? 1200 : 200);
    this.focus = (SPOT.hero + SPOT.visitor) / 2;
    this.visitor.pose = VISITOR.standTalk;
    await this.tween(250, (p) => (this.visitor.alpha = p));
    await this.walk(this.visitor, SPOT.visitor);
    this.visitor.pose = desk ? VISITOR.sit : VISITOR.standTalk;
    this.working = false;
    this.settled = scene;
  }

  /** Lets the player look around on narrow screens. */
  look(side: number) {
    this.side = side;
  }

  /** Everybody comes in at once, because the player is already reading their words. */
  hurry() {
    this.hurrying = true;
  }

  /** Shows who is speaking right now. */
  talk(who: Who | null) {
    this.talking = who;
    if (who === "hero") this.working = false;
  }

  /** The visitor likes what the player decided. */
  cheer() {
    if (this.visitor.pose === VISITOR.sit) this.visitor.pose = VISITOR.sitHappy;
  }

  private reset() {
    this.tweens.clear(); // stops the previous script: its promises never resolve
    this.talking = null;
    this.working = false;
    this.hero.walking = this.visitor.walking = false;
  }

  /** Loads the pictures and closes the curtain, unless somebody stays in the same place. */
  private async open(scene: StageScene, stays = false, visitorStays = false): Promise<boolean> {
    const previousTime = this.scene?.time ?? scene.time;
    const previousCurtain = this.curtain;
    this.tweens.clear();
    this.scene = scene;
    this.settled = null;
    this.hurrying = false;
    this.side = 0;
    const visitorAlpha = this.visitor.alpha;
    let leaving: Promise<void> | null = null;
    if (stays && !visitorStays) leaving = this.tween(250, (p) => (this.visitor.alpha = visitorAlpha * (1 - p)));
    else if (!stays && previousCurtain < 1) {
      leaving = this.tween(450, (p) => (this.curtain = Math.max(previousCurtain, p)));
    }
    this.tween(900, (p) => {
      this.time = previousTime + (scene.time - previousTime) * p;
      this.view.onTime(Math.round(this.time));
    });
    try {
      const [background, hero, visitor] = await Promise.all([
        loadImage(scene.career, scene.place.id),
        loadImage(scene.career, "hero"),
        scene.visitor ? loadImage(scene.career, scene.visitor) : null,
        leaving,
      ]);
      if (this.scene !== scene) return false; // a newer scene has started meanwhile
      const clock = [...this.tweens];
      this.reset();
      clock.forEach((tween) => this.tweens.add(tween));
      this.background = background;
      this.hero.sheet = hero;
      this.visitor.sheet = visitor;
      if (!stays) this.hero.alpha = 0;
      if (!visitorStays) this.visitor.alpha = 0;
      else if (this.visitor.pose === VISITOR.sitHappy) this.visitor.pose = VISITOR.sit;
      return true;
    } catch {
      this.view.onFail();
      return false;
    }
  }

  private placeHero(x: number, pose: number) {
    Object.assign(this.hero, { x, pose, alpha: 1, flip: false });
    this.camera = this.focus = x;
  }

  private tween(duration: number, update: (progress: number) => void): Promise<void> {
    if (this.reducedMotion) {
      update(1);
      return Promise.resolve();
    }
    return new Promise((resolve) => {
      let start: number | null = null;
      const step = (now: number) => {
        start ??= now;
        const progress = Math.min(1, (now - start) / (this.hurrying ? Math.min(duration, 200) : duration));
        update(progress);
        if (progress === 1) {
          this.tweens.delete(step);
          resolve();
        }
      };
      this.tweens.add(step);
    });
  }

  private wait(duration: number) {
    return this.tween(duration, () => {});
  }

  private async walk(actor: Actor, to: number) {
    const from = actor.x;
    // Heroes are drawn facing right, visitors facing left.
    actor.flip = actor === this.hero ? to < from : to > from;
    actor.walking = true;
    await this.tween(Math.abs(to - from) * 3, (p) => {
      actor.x = from + (to - from) * p;
      if (actor === this.hero) this.focus = actor.x;
    });
    actor.walking = false;
    actor.flip = false;
  }

  // --- Drawing ---

  private draw() {
    const { canvas, context } = this;
    const { clientWidth, clientHeight } = canvas;
    if (!clientWidth || !this.background || !this.scene) return;

    const ratio = clientWidth / clientHeight;
    const bottom = ratio > 1.2 ? BOTTOM.wide : BOTTOM.tall;
    const viewHeight = Math.min(WORLD.width / ratio, bottom);
    const viewWidth = viewHeight * ratio;
    // Sharp on any screen, but never bigger than the art itself.
    const scale = Math.min((clientWidth * devicePixelRatio) / viewWidth, 1);
    const [width, height] = [Math.round(viewWidth * scale), Math.round(viewHeight * scale)];
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }

    const edge = viewWidth / 2;
    const focus = Math.max(edge, Math.min(WORLD.width - edge, this.side ? WORLD.width * this.side : this.focus));
    this.camera += (focus - this.camera) * (this.reducedMotion ? 1 : 0.06);
    const left = Math.max(0, Math.min(WORLD.width - viewWidth, this.camera - edge));
    const top = bottom - viewHeight;
    const zoom = clientWidth / viewWidth;
    this.view.onCamera({ left, top, zoom, hero: this.hero.x, visitor: this.visitor.x });

    context.setTransform(scale, 0, 0, scale, -Math.round(left * scale), -Math.round(top * scale));
    context.drawImage(this.background, 0, 0, WORLD.width, WORLD.height);
    if (this.scene.place.desk) this.drawFurniture(this.scene);
    this.drawActor(this.visitor, this.visitorPose());
    this.drawActor(this.hero, this.heroPose());

    const evening = Math.max(0, (this.time - 14 * 60) / (4 * 60)) * 0.2;
    if (evening) this.fill(`rgba(255, 140, 70, ${evening})`, 0, 0, WORLD.width, WORLD.height);
    if (this.curtain) this.fill(`rgba(23, 32, 61, ${this.curtain})`, 0, 0, WORLD.width, WORLD.height);
  }

  private heroPose(): number {
    const { hero } = this;
    if (hero.walking) return this.blink(140, 4);
    if (this.talking !== "hero") return hero.pose;
    if (hero.pose === HERO.type) return this.blink(220) ? HERO.sitTalk : HERO.type;
    return HERO.standTalk;
  }

  private visitorPose(): number {
    const { visitor } = this;
    if (visitor.walking) return this.blink(140, 4);
    if (this.talking === "visitor" && visitor.pose === VISITOR.sit) {
      return this.blink(220) ? VISITOR.sitTalk : VISITOR.sit;
    }
    return visitor.pose;
  }

  /** Switches between `steps` frames, changing every `duration` ms. */
  private blink(duration: number, steps = 2): number {
    return this.reducedMotion ? 0 : Math.floor(this.now / duration) % steps;
  }

  private drawActor(actor: Actor, pose: number) {
    if (!actor.sheet || !actor.alpha) return;
    const { context } = this;
    let lift = 0;
    if (actor.walking) lift = pose % 2 ? 0 : 5;
    else if (actor === this.hero && this.working) lift = this.blink(200) * 3;
    else if (pose === HERO.wave || pose === HERO.standTalk) lift = this.blink(520) * 4;

    context.globalAlpha = actor.alpha;
    this.fill("rgba(23, 32, 61, 0.18)", actor.x - 90, FLOOR - 8, 180, 16);
    context.save();
    context.translate(Math.round(actor.x), FLOOR - CELL.foot - lift);
    if (actor.flip) context.scale(-1, 1);
    context.drawImage(
      actor.sheet,
      (pose % 4) * CELL.width,
      Math.floor(pose / 4) * CELL.height,
      CELL.width,
      CELL.height,
      -CELL.width / 2,
      0,
      CELL.width,
      CELL.height,
    );
    context.restore();
    context.globalAlpha = 1;
  }

  private drawFurniture({ visitor }: StageScene) {
    const sitting = this.hero.pose === HERO.type && !this.hero.walking;
    if (!sitting) {
      this.block("#22355f", 478, FLOOR - 200, 26, 90);
      this.block("#22355f", 492, FLOOR - 92, 104, 18);
      this.fill(INK, 538, FLOOR - 70, 12, 54);
      this.fill(INK, 500, FLOOR - 20, 88, 12);
      this.block("#2f4a7c", 652, DESK_TOP - 12, 86, 6);
    }
    const guestSits = this.visitor.alpha > 0 && !this.visitor.walking && this.visitor.x === SPOT.visitor;
    if (visitor && !guestSits) {
      this.block("#a8683c", 1112, FLOOR - 170, 20, 88);
      this.block("#a8683c", 1022, FLOOR - 78, 110, 14);
      this.block("#a8683c", 1028, FLOOR - 58, 12, 52);
      this.block("#a8683c", 1112, FLOOR - 58, 12, 52);
    }
    this.block("#c8753f", 668, DESK_TOP + 22, 16, FLOOR - DESK_TOP - 28);
    this.block("#c8753f", 872, DESK_TOP + 22, 16, FLOOR - DESK_TOP - 28);
    this.block("#e79a55", 645, DESK_TOP, 265, 18);
    this.fill("#f6b777", 645, DESK_TOP, 265, 6);
    this.block("#ffffff", 832, DESK_TOP - 34, 28, 28);
    this.fill("#e8604c", 832, DESK_TOP - 22, 28, 7);
  }

  private fill(color: string, x: number, y: number, width: number, height: number) {
    this.context.fillStyle = color;
    this.context.fillRect(x, y, width, height);
  }

  /** A rectangle with the same dark outline as the pixel art. */
  private block(color: string, x: number, y: number, width: number, height: number) {
    this.fill(INK, x - 5, y - 5, width + 10, height + 10);
    this.fill(color, x, y, width, height);
  }
}
