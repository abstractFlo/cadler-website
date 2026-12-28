import * as THREE from "three";
import index from "./part.json";
import { depth, partHeight, width } from "./sizes";
import { clamp } from "./way";

/**
 * The bodies of the part, as cadler's kernel built them
 * (scripts/build-stage-part.mts), and how they follow its one parameter.
 * All sizes in millimetres, as in part.cdlr.
 */

const cornerRadius = 10;

export type BodyKey = keyof typeof index;
export type Bodies = Record<BodyKey, Shape>;
/** Moves points, given as x, y, z in a row. */
export type Rule = (points: Float32Array) => void;

type BodyData = {
  points: Float32Array;
  normals: Float32Array;
  triangles: Uint16Array;
  /** From here on the triangles are in the second colour: the letters on the lid. */
  split: number;
  edges: Float32Array;
  smoothEdges: Float32Array;
};

/** A body whose points a rule can move, for its faces and its edges alike. */
export class Shape {
  readonly geometry = new THREE.BufferGeometry();
  readonly data: BodyData;

  constructor(data: BodyData) {
    this.data = data;
    this.geometry.setAttribute("position", new THREE.BufferAttribute(data.points.slice(), 3));
    this.geometry.setAttribute("normal", new THREE.BufferAttribute(data.normals, 3));
    this.geometry.setIndex(new THREE.BufferAttribute(data.triangles, 1));
    this.geometry.addGroup(0, data.split, 0);
    if (data.split < data.triangles.length) {
      this.geometry.addGroup(data.split, data.triangles.length - data.split, 1);
    }
    this.geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(60, 32, 20), 160);
  }

  /** The points as they are now. */
  get points() {
    return this.geometry.attributes.position.array as Float32Array;
  }

  move(rule: Rule) {
    this.points.set(this.data.points);
    rule(this.points);
    this.geometry.attributes.position.needsUpdate = true;
  }
}

/** Puts every triangle that stands above the lid at the end: the letters with their walls. */
function lettersLast(data: BodyData): BodyData {
  if (data.split === data.triangles.length) return data;
  const plain: number[] = [];
  const letters: number[] = [];
  for (let i = 0; i < data.triangles.length; i += 3) {
    const corners = data.triangles.subarray(i, i + 3);
    const isAbove = corners.some((corner) => data.points[corner * 3 + 2] > partHeight + 0.4);
    (isAbove ? letters : plain).push(...corners);
  }
  if (!letters.length) return data;
  return { ...data, triangles: Uint16Array.from([...plain, ...letters]), split: plain.length };
}

export async function loadBodies(signal: AbortSignal): Promise<Bodies> {
  const response = await fetch(new URL("./part.bin", import.meta.url), { signal });
  if (!response.ok || !response.body) throw new Error(`The part did not load: ${response.status}`);
  const buffer = await new Response(response.body.pipeThrough(new DecompressionStream("deflate"))).arrayBuffer();

  const lengths = ([start, count]: number[]) =>
    Float32Array.from(new Int16Array(buffer, start, count), (value) => value / 200);
  const directions = ([start, count]: number[]) =>
    Float32Array.from(new Int8Array(buffer, start, count), (value) => value / 127);

  return Object.fromEntries(
    Object.entries(index).map(([key, at]) => [
      key,
      new Shape(
        lettersLast({
          points: lengths(at.points),
          normals: directions(at.normals),
          triangles: new Uint16Array(buffer, at.triangles[0], at.triangles[1]),
          split: at.split,
          edges: lengths(at.edges),
          smoothEdges: lengths(at.smoothEdges),
        }),
      ),
    ]),
  ) as Bodies;
}

/** Moves everything right of `from` by a distance. */
const stretch =
  (from: number, by: number): Rule =>
  (points) => {
    for (let i = 0; i < points.length; i += 3) if (points[i] > from) points[i] += by;
  };

/** The loop in line 9 of the code: one air slot every 6 mm, as many as fit. */
const slotsOf = (partWidth: number) => clamp(Math.ceil((partWidth - 35) / 6), 10, 18);

export const housingFor = (bodies: Bodies, partWidth: number) => bodies[`housing${slotsOf(partWidth)}` as BodyKey];

export function housingRule(partWidth: number) {
  const slots = slotsOf(partWidth);
  return stretch(14 + 6 * slots, partWidth - Math.min(width.max, 35 + 6 * slots));
}
export const plainHousingRule = (partWidth: number) => stretch(48, partWidth - width.start);
export const lidRule = (partWidth: number) => stretch(80, partWidth - width.start);
export const knobPlaceRule = (partWidth: number) => stretch(-1, partWidth - width.start);

/** The knob around its own axis, so that it can turn. */
export const knobRule: Rule = (points) => {
  for (let i = 0; i < points.length; i += 3) {
    points[i] -= width.start - 30;
    points[i + 1] -= depth / 2;
  }
};
export const knobAxis = (partWidth: number) => [partWidth - 30, depth / 2] as const;

/** How far a point lies inside the outline of the part, and which way is out. */
export function insideOutline(x: number, y: number, partWidth: number) {
  const fromMiddle = [x - partWidth / 2, y - depth / 2];
  const over = [
    Math.abs(fromMiddle[0]) - (partWidth / 2 - cornerRadius),
    Math.abs(fromMiddle[1]) - (depth / 2 - cornerRadius),
  ];
  const sides = fromMiddle.map(Math.sign);
  if (over[0] > 0 && over[1] > 0) {
    const distance = Math.hypot(over[0], over[1]);
    return {
      inset: cornerRadius - distance,
      out: [(over[0] / distance) * sides[0], (over[1] / distance) * sides[1]],
    };
  }
  const out = over[0] > over[1] ? [sides[0], 0] : [0, sides[1]];
  return { inset: cornerRadius - Math.max(over[0], over[1]), out };
}

/** The same outline for the shaders: negative inside, positive outside. */
export const outlineShader = `
float outline(vec2 at, float partWidth, float inset) {
  vec2 middle = vec2(partWidth * 0.5, ${(depth / 2).toFixed(1)});
  vec2 over = abs(at - middle) - middle + ${cornerRadius.toFixed(1)};
  return length(max(over, 0.0)) + min(max(over.x, over.y), 0.0) - ${cornerRadius.toFixed(1)} + inset;
}
`;
