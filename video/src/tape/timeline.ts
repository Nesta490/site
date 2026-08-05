/**
 * Edit sheet for the tape.
 *
 * Shot boundaries were measured on the source by frame differencing and then
 * checked against contact sheets, so every punch-in and every glitch lands
 * exactly on a cut instead of near one.
 */

export const FPS = 30;

/** Snow before the picture locks in. */
export const INTRO = 26;
/**
 * Length of the source clip. The source fades itself to black over its last
 * 21 frames; the tape stopping is a better ending than a fade, so the clip
 * ends on the last frame at full brightness instead.
 */
export const CLIP = 559;
/** Tape stop + end card. */
export const OUTRO = 56;
export const TOTAL = INTRO + CLIP + OUTRO;

/** 4:3, the shape this footage is pretending to have been recorded on. */
export const WIDTH = 1440;
export const HEIGHT = 1080;

export const SOURCE_WIDTH = 1920;
export const SOURCE_HEIGHT = 1080;

/**
 * The source carries a burned-in watermark in the top right corner. Never let
 * the framing reach past this point and it simply is not in the film.
 */
export const SAFE_RIGHT = 0.775;

/**
 * The first two shots also arrive with a letterbox and captions burned in.
 * Staying inside this band drops all of it.
 */
const TEMPLATE_SAFE = { top: 0.118, bottom: 0.868 };

export type Shot = {
  /** Source frame the shot starts on. */
  from: number;
  /** Source frame the next shot starts on. */
  to: number;
  /** Zoom at the start and end of the shot, 1 = fill the 4:3 frame. */
  zoom: [number, number];
  /** Which point of the source sits in the middle of the frame. */
  focus: [[number, number], [number, number]];
  /**
   * Extra crop. `right` may only be opened past SAFE_RIGHT by a shot that also
   * crops the top below the watermark, which ends at y 0.103.
   */
  safe?: { top?: number; bottom?: number; right?: number };
  /** Strength of the punch-in on the cut, 0 disables it. */
  punch?: number;
};

export const SHOTS: Shot[] = [
  // Brown E36, parked, graffiti. Held long, so the move is a slow pull back.
  {
    from: 0,
    to: 72,
    zoom: [1.56, 1.44],
    focus: [
      [0.46, 0.49],
      [0.47, 0.49],
    ],
    safe: TEMPLATE_SAFE,
    punch: 0,
  },
  // Same car, wider. A title band sits over this one — the source has its own
  // caption burned into the middle of the picture here.
  {
    from: 72,
    to: 102,
    zoom: [1.4, 1.5],
    focus: [
      [0.45, 0.49],
      [0.47, 0.49],
    ],
    safe: TEMPLATE_SAFE,
    punch: 0.8,
  },
  // Handheld, faces in the paddock.
  {
    from: 102,
    to: 135,
    zoom: [1.36, 1.46],
    focus: [
      [0.42, 0.43],
      [0.45, 0.45],
    ],
  },
  // Blue E36 laying smoke, close.
  {
    from: 135,
    to: 189,
    zoom: [1.3, 1.44],
    focus: [
      [0.46, 0.55],
      [0.52, 0.52],
    ],
  },
  // Monster truck in the street.
  {
    from: 189,
    to: 216,
    zoom: [1.38, 1.52],
    focus: [
      [0.45, 0.52],
      [0.47, 0.5],
    ],
    punch: 1.3,
  },
  // Wide of the track, car small in frame — push in to find it.
  {
    from: 216,
    to: 246,
    zoom: [1.7, 1.56],
    focus: [
      [0.55, 0.48],
      [0.56, 0.47],
    ],
  },
  // Night, city, traffic.
  {
    from: 246,
    to: 302,
    zoom: [1.34, 1.5],
    focus: [
      [0.44, 0.5],
      [0.47, 0.49],
    ],
  },
  // Night drive, everything smeared.
  {
    from: 302,
    to: 329,
    zoom: [1.3, 1.44],
    focus: [
      [0.5, 0.5],
      [0.47, 0.48],
    ],
    punch: 1.2,
  },
  // Crowd on the roof of the truck.
  {
    from: 329,
    to: 359,
    zoom: [1.6, 1.5],
    focus: [
      [0.46, 0.56],
      [0.47, 0.54],
    ],
    punch: 1.4,
  },
  // Long lens, heat haze, nothing much happening — treat it as tape damage.
  {
    from: 359,
    to: 415,
    zoom: [1.3, 1.42],
    focus: [
      [0.47, 0.52],
      [0.48, 0.5],
    ],
  },
  // Dirt bikes, wheelie. Cropping the sky away buys the right hand side of the
  // frame back, so the bike on its back wheel is not stuck against the edge.
  {
    from: 415,
    to: 443,
    zoom: [1.4, 1.52],
    focus: [
      [0.58, 0.48],
      [0.64, 0.49],
    ],
    safe: { top: 0.115, right: 1 },
    punch: 1.3,
  },
  // Blue E36 again, low in frame.
  {
    from: 443,
    to: 485,
    zoom: [1.32, 1.46],
    focus: [
      [0.48, 0.6],
      [0.5, 0.56],
    ],
  },
  // Volvo 740 coming round the bend, then past the camera.
  {
    from: 485,
    to: CLIP,
    zoom: [1.34, 1.48],
    focus: [
      [0.48, 0.46],
      [0.54, 0.5],
    ],
  },
];

export const shotAt = (sourceFrame: number): Shot => {
  for (const shot of SHOTS) {
    if (sourceFrame < shot.to) return shot;
  }
  return SHOTS[SHOTS.length - 1];
};

export type Glitch = {
  /** Composition frame. */
  at: number;
  length: number;
  /** 0..1 — drives chroma split, dropout bars, roll and sound. */
  power: number;
  /** Loses vertical sync for the duration. */
  roll?: boolean;
  /** Drops the colour for the duration. */
  mono?: boolean;
  sound?: boolean;
};

const cut = (sourceFrame: number) => INTRO + sourceFrame;

export const GLITCHES: Glitch[] = [
  { at: cut(0), length: 10, power: 1, sound: true },
  { at: cut(72), length: 5, power: 0.5 },
  { at: cut(102), length: 7, power: 0.75 },
  { at: cut(135), length: 5, power: 0.55 },
  { at: cut(189), length: 6, power: 0.6 },
  { at: cut(216), length: 5, power: 0.5 },
  // Day to night, the hardest join in the piece.
  { at: cut(246), length: 13, power: 0.95, roll: true, sound: true },
  { at: cut(302), length: 5, power: 0.55 },
  { at: cut(329), length: 12, power: 0.85, roll: true, sound: true },
  { at: cut(359), length: 6, power: 0.5, mono: true },
  { at: cut(415), length: 7, power: 0.7 },
  { at: cut(443), length: 5, power: 0.5 },
  { at: cut(485), length: 9, power: 0.8, sound: true },
  // Mid-shot dropouts, so the damage is not only ever on the cuts.
  { at: cut(170), length: 4, power: 0.4 },
  { at: cut(380), length: 6, power: 0.5, mono: true },
  { at: cut(530), length: 4, power: 0.45 },
  // The transport stopping on the last frame.
  { at: cut(CLIP), length: 26, power: 0.5, mono: true },
];

/** 0 when the tape is clean, up to `power` in the middle of a hit. */
export const glitchAt = (frame: number) => {
  let power = 0;
  let roll = false;
  let mono = false;
  for (const g of GLITCHES) {
    if (frame < g.at || frame >= g.at + g.length) continue;
    const p = (frame - g.at) / g.length;
    // Snaps on, falls away.
    const shape = Math.pow(1 - p, 1.6);
    if (g.power * shape > power) power = g.power * shape;
    if (g.roll) roll = true;
    if (g.mono) mono = true;
  }
  return { power, roll, mono };
};

export type Card = {
  at: number;
  length: number;
  text: string;
};

/** Lower-third chips. Kept short and few — the cars are the subject. */
export const CARDS: Card[] = [
  { at: cut(150), length: 44, text: "SIDEWAYS ONLY" },
  { at: cut(268), length: 42, text: "NIGHT SHIFT" },
  { at: cut(420), length: 26, text: "12 O'CLOCK" },
];

export const TITLE = "STARBOX GANG";
export const SUBTITLE = "TRACK DAY TAPE · VOL. 01";
export const DATE_STAMP = "AUG 03 1993";

export const BAND_TEXT = "SMOKE ADVISORY";
export const BAND_SUB = "EXPLICIT TIRE CONTENT";
/** Covers the caption the source burns into the middle of the second shot. */
export const BAND_FROM = cut(66);
export const BAND_LENGTH = 46;
export const BAND_TOP = 316;
export const BAND_HEIGHT = 384;
