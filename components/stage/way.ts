/**
 * The way through the stage. The scroll says how far the part is:
 * 0 finished on its drawing, 1 only the drawing, up to 2 built line by line,
 * 3 apart, 4 cut open, 5 its drawing again.
 */

/** Stretches of the way: how long each is, in heights of the window, and the scene at its end. */
const stretches: [length: number, to: number][] = [
  [0.12, 0],
  [0.95, 1],
  [0.12, 1.1],
  [2.35, 2],
  [0.35, 2.25],
  [0.75, 3],
  [0.4, 3.35],
  [0.75, 4],
  [0.45, 4.35],
  [0.75, 5],
  [0.25, 5],
];

export const wayLength = stretches.reduce((sum, [length]) => sum + length, 0);

/** The scene after a way in heights of the window. */
export function sceneAt(way: number) {
  let left = way;
  let from = 0;
  for (const [length, to] of stretches) {
    if (left <= length) return from + (to - from) * Math.max(left / length, 0);
    left -= length;
    from = to;
  }
  return from;
}

/** The way to a scene, in heights of the window. */
export function wayTo(scene: number) {
  let way = 0;
  let from = 0;
  for (const [length, to] of stretches) {
    if (to >= scene) return way + (to === from ? 0 : (length * (scene - from)) / (to - from));
    way += length;
    from = to;
  }
  return way;
}

/** Where someone who wants less motion stands: whole scenes, nothing between them. */
export const restingScenes = [0, 1, 1.4, 2, 3.1, 4.1, 5];

/** From when to when the text of a scene is there: comes in, is in, starts to leave, is gone. */
export const textRanges: Record<string, [number, number, number, number]> = {
  0: [-1, -1, 0.1, 0.34],
  1: [0.5, 0.76, 2.28, 2.42],
  3: [2.42, 2.6, 3.4, 3.53],
  4: [3.53, 3.72, 4.4, 4.53],
  5: [4.53, 4.72, 9, 9],
};

/** The scenes between which the part is built from its code. */
export const building = { from: 1.12, to: 2 };

/**
 * The lines of part.cdlr that work together, and when they do, from 0 to 1 of
 * the building. scene.ts moves the part by them, the code beside it follows.
 */
export const buildSteps = {
  sketch: { lines: [1, 3], from: 0, to: 0.08 },
  housing: { lines: [4, 4], from: 0.08, to: 0.2 },
  hollow: { lines: [5, 5], from: 0.2, to: 0.3 },
  slots: { lines: [7, 10], from: 0.3, to: 0.44 },
  lid: { lines: [12, 14], from: 0.44, to: 0.54 },
  rounding: { lines: [15, 15], from: 0.54, to: 0.6 },
  letters: { lines: [17, 19], from: 0.6, to: 0.7 },
  knob: { lines: [21, 23], from: 0.7, to: 0.8 },
  cap: { lines: [24, 25], from: 0.8, to: 0.88 },
  colours: { lines: [27, 29], from: 0.88, to: 1 },
};
export type BuildStep = keyof typeof buildSteps;

export const clamp = (value: number, low = 0, high = 1) => Math.min(high, Math.max(low, value));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (t: number) => t * t * (3 - 2 * t);
/** 0 before `from`, 1 after `to`, smooth between them. */
export const during = (value: number, from: number, to: number) => smooth(clamp((value - from) / (to - from)));
