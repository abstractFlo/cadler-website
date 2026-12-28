import { clamp, mix, smooth } from "./way";

/** Where the camera is in a scene. */
type View = {
  scene: number;
  /** The point it looks at: x from the middle of the part, y and z. */
  aim: [number, number, number];
  /** Degrees around the part and above the paper. */
  around: number;
  above: number;
  distance: number;
  /** How far the picture is moved right and down, in parts of the window. */
  aside: number;
  down: number;
  /** 1 where the panel with the text covers the left side. */
  docked: number;
  /** The nearest it comes in broad windows, in parts of the distance: for scenes that need the height. */
  nearest: number;
  /** 1 where the camera looks at the sheet and does not follow the width of the part. */
  fixed: number;
};

const view = (
  scene: number,
  aim: View["aim"],
  [around, above, distance]: [number, number, number],
  rest: Partial<View> = {},
): View => ({ scene, aim, around, above, distance, aside: 0, down: 0, docked: 0, nearest: 0, fixed: 0, ...rest });

/** Beside the text, in windows wider than high. */
export const wideViews = [
  view(0, [20, 40, 9], [-25, 27, 455], { aside: 0.14, down: 0.2 }),
  view(1, [96.5, 53, 0], [0, 89.4, 745], { down: 0.02, docked: 1, fixed: 1 }),
  view(1.35, [6, 34, 10], [-34, 38, 440], { down: 0.03, docked: 1 }),
  view(2, [2, 32, 18], [-20, 27, 400], { down: 0.03, docked: 1 }),
  view(2.25, [2, 32, 18], [-14, 26, 395], { down: 0.03, docked: 1 }),
  view(3, [0, 32, 50], [26, 19, 470], { docked: 1 }),
  view(3.35, [0, 32, 50], [29, 18, 465], { docked: 1 }),
  view(4, [0, 32, 22], [-17, 16, 315], { down: 0.02, docked: 1 }),
  view(4.35, [0, 32, 22], [-12, 15, 308], { down: 0.02, docked: 1 }),
  view(5, [96.5, 53, 0], [0, 89.4, 735], { down: 0.02, docked: 1, fixed: 1 }),
];

/** Above the text, on phones and other high windows. */
export const tallViews = [
  view(0, [6, 36, 8], [-24, 32, 760], { down: 0.24 }),
  view(1, [96.5, 53, 0], [0, 89.4, 1400], { down: -0.24, fixed: 1 }),
  view(1.35, [2, 32, 14], [-34, 38, 800], { down: -0.24 }),
  view(2, [0, 32, 18], [-20, 28, 720], { down: -0.24 }),
  view(2.25, [0, 32, 18], [-14, 27, 710], { down: -0.24 }),
  view(3, [0, 32, 50], [26, 19, 880], { aside: -0.02, down: -0.2, nearest: 0.92 }),
  view(3.35, [0, 32, 50], [29, 18, 870], { aside: -0.02, down: -0.2, nearest: 0.92 }),
  view(4, [0, 32, 22], [-17, 16, 700], { down: -0.2 }),
  view(4.35, [0, 32, 22], [-12, 15, 690], { down: -0.2 }),
  view(5, [96.5, 53, 0], [0, 89.4, 1400], { down: -0.2, fixed: 1 }),
];

/** The camera between two scenes. */
export function viewAt(scene: number, views: View[]): View {
  let index = 0;
  while (index < views.length - 2 && scene > views[index + 1].scene) index++;
  const a = views[index];
  const b = views[index + 1];
  const t = smooth(clamp((scene - a.scene) / (b.scene - a.scene)));
  const between = (key: Exclude<keyof View, "aim">) => mix(a[key], b[key], t);
  return {
    scene,
    aim: [mix(a.aim[0], b.aim[0], t), mix(a.aim[1], b.aim[1], t), mix(a.aim[2], b.aim[2], t)],
    around: between("around"),
    above: between("above"),
    distance: between("distance"),
    aside: between("aside"),
    down: between("down"),
    docked: between("docked"),
    nearest: between("nearest"),
    fixed: between("fixed"),
  };
}
