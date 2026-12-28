import * as THREE from "three";
import { LineMaterial } from "three/examples/jsm/lines/LineMaterial.js";
import { LineSegments2 } from "three/examples/jsm/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/examples/jsm/lines/LineSegmentsGeometry.js";
import { type Bodies, housingFor, housingRule, knobPlaceRule, lidRule, type Rule, Shape } from "./part";
import { depth, partHeight } from "./sizes";
import { mix } from "./way";
import type { Words } from "./words";

/**
 * The drawing the part stands on: an A4 sheet with three views of the part and
 * its sizes. The views are drawn from the bodies themselves, again whenever the
 * width changes; frame, title block and the sizes that stay are written once.
 */

/** A4 across, in millimetres. */
export const sheetSize = [297, 210] as const;
/** Where the corner of the part is on the sheet; the part itself stands there. */
export const origin = [52, 52] as const;
/** Where the view from the front begins, and the one from the side. */
const frontY = 142;
const sideX = 214;

const paperColour = 0xf1f1ef;
const ink = "#17181b";
const [sheetWidth, sheetHeight] = sheetSize;

type Point = [x: number, y: number];
type LineKind = "outline" | "edge" | "fine" | "size";

/** The points of an arrow head at x, y that points along dx, dy. */
const headPoints = (x: number, y: number, dx: number, dy: number): Point[] => [
  [x, y],
  [x - dx * 3.4 - dy * 0.62, y - dy * 3.4 + dx * 0.62],
  [x - dx * 3.4 + dy * 0.62, y - dy * 3.4 - dx * 0.62],
];

/** Where a round body turns away from someone who looks along `eye`. */
function turningLines({ data, points }: Shape, eye: number[]) {
  const { normals, triangles } = data;
  const facing = (corner: number) => {
    const at = corner * 3;
    const value = normals[at] * eye[0] + normals[at + 1] * eye[1] + normals[at + 2] * eye[2];
    return Math.abs(value) < 0.012 ? -0.0001 : value;
  };
  const lines: number[] = [];
  for (let i = 0; i < triangles.length; i += 3) {
    const corners = [triangles[i], triangles[i + 1], triangles[i + 2]];
    const values = corners.map(facing);
    const crossing: number[] = [];
    for (let a = 0; a < 3; a++) {
      const b = (a + 1) % 3;
      if (values[a] > 0 === values[b] > 0) continue;
      const t = values[a] / (values[a] - values[b]);
      for (let axis = 0; axis < 3; axis++) {
        crossing.push(mix(points[corners[a] * 3 + axis], points[corners[b] * 3 + axis], t));
      }
    }
    if (crossing.length === 6) lines.push(...crossing);
  }
  return lines;
}

/** A small piece of text on the sheet that can move or change on its own. */
class Label {
  readonly mesh: THREE.Mesh;
  private readonly canvas = document.createElement("canvas");
  private readonly map: THREE.CanvasTexture;

  constructor(
    text: string,
    [wide, high]: [number, number],
    private readonly font: string,
    turn = 0,
    scale: number,
  ) {
    this.canvas.width = wide * scale;
    this.canvas.height = high * scale;
    this.map = new THREE.CanvasTexture(this.canvas);
    this.map.colorSpace = THREE.SRGBColorSpace;
    const material = new THREE.MeshBasicMaterial({
      map: this.map,
      transparent: true,
      depthTest: false,
      toneMapped: false,
    });
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(wide, high), material);
    this.mesh.rotation.z = turn;
    this.mesh.renderOrder = 10;
    this.write(text);
  }

  write(text: string) {
    const { width, height } = this.canvas;
    const context = this.canvas.getContext("2d")!;
    context.clearRect(0, 0, width, height);
    context.fillStyle = ink;
    context.font = this.font;
    context.textAlign = "center";
    context.fillText(text, width / 2, height * 0.82);
    this.map.needsUpdate = true;
  }
}

export class Print {
  readonly target: THREE.WebGLRenderTarget;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.OrthographicCamera(0, sheetWidth, sheetHeight, 0, 0, 1000);
  private readonly views: { eye: number[]; group: THREE.Group }[];
  private readonly sizes = new THREE.Group();
  private readonly labels: Record<"width" | "height" | "knob", Label>;
  private readonly fill = new THREE.MeshBasicMaterial({
    color: paperColour,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 4,
    toneMapped: false,
  });
  private readonly heads = new THREE.MeshBasicMaterial({
    color: ink,
    side: THREE.DoubleSide,
    depthTest: false,
    toneMapped: false,
  });
  private readonly lines: Record<LineKind, LineMaterial>;

  /** `scale` is how many pixels a millimetre of the sheet gets. */
  constructor(
    private readonly renderer: THREE.WebGLRenderer,
    private readonly bodies: Bodies,
    private readonly scale: number,
    private readonly fontFamily: string,
    words: Words,
  ) {
    const size = [sheetWidth * scale, sheetHeight * scale] as const;
    this.target = new THREE.WebGLRenderTarget(...size, {
      samples: 4,
      generateMipmaps: true,
      minFilter: THREE.LinearMipmapLinearFilter,
      colorSpace: THREE.SRGBColorSpace,
    });
    this.target.texture.anisotropy = Math.min(16, renderer.capabilities.getMaxAnisotropy());
    this.scene.background = new THREE.Color(paperColour);
    this.camera.position.z = 500;

    const line = (thickness: number, depthTest: boolean) =>
      new LineMaterial({
        color: ink,
        linewidth: thickness * scale,
        resolution: new THREE.Vector2(...size),
        depthTest,
        depthWrite: false,
        toneMapped: false,
      });
    this.lines = {
      outline: line(1.15, false),
      edge: line(0.82, true),
      fine: line(0.34, true),
      size: line(0.22, false),
    };

    this.labels = {
      width: new Label("", [24, 9], this.font(7.6), 0, scale),
      height: new Label(String(partHeight), [12, 7], this.font(5.4), Math.PI / 2, scale),
      knob: new Label("Ø 34", [18, 7], this.font(5.4), 0, scale),
    };
    for (const { mesh } of Object.values(this.labels)) this.scene.add(mesh);
    this.scene.add(this.sizes, this.writeSheet(words));

    // From above, from the front and from the left: each turns the part onto the sheet.
    const placed = (...rows: number[]) => new THREE.Matrix4().fromArray([...rows, 0, 0, 0, 1]).transpose();
    const [x, y] = origin;
    this.views = [
      { eye: [0, 0, 1], to: placed(1, 0, 0, x, 0, 1, 0, y, 0, 0, 1, 0) },
      { eye: [0, -1, 0], to: placed(1, 0, 0, x, 0, 0, 1, frontY, 0, -1, 0, 0) },
      { eye: [-1, 0, 0], to: placed(0, -1, 0, sideX + depth, 0, 0, 1, frontY, -1, 0, 0, 0) },
    ].map(({ eye, to }) => {
      const group = new THREE.Group();
      group.matrixAutoUpdate = false;
      group.matrix.copy(to);
      this.scene.add(group);
      return { eye, group };
    });
  }

  private font(size: number) {
    return `600 ${size * this.scale}px ${this.fontFamily}`;
  }

  /** Lines on the sheet, from pairs of points. */
  private segments(points: ArrayLike<number>, kind: LineKind, order: number) {
    const geometry = new LineSegmentsGeometry();
    geometry.setPositions(points as Float32Array);
    const lines = new LineSegments2(geometry, this.lines[kind]);
    lines.renderOrder = order;
    lines.frustumCulled = false;
    // It would set the width of the lines by the window, not by the sheet.
    lines.onBeforeRender = () => {};
    return lines;
  }

  /** Prints the sheet for a part of this width. */
  draw(partWidth: number) {
    this.drawSizes(partWidth);
    for (const { group, eye } of this.views) {
      // From the side the width is not seen.
      if (eye[0] !== 0 && group.children.length) continue;
      this.drawView(group, eye, partWidth);
    }
    const { renderer } = this;
    const before = {
      target: renderer.getRenderTarget(),
      clipping: renderer.localClippingEnabled,
      toneMapping: renderer.toneMapping,
    };
    renderer.localClippingEnabled = false;
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.setRenderTarget(this.target);
    renderer.clear();
    renderer.render(this.scene, this.camera);
    renderer.setRenderTarget(before.target);
    renderer.localClippingEnabled = before.clipping;
    renderer.toneMapping = before.toneMapping;
  }

  private drawView(group: THREE.Group, eye: number[], partWidth: number) {
    clear(group);
    const { bodies } = this;
    const isFromAbove = eye[2] !== 0;
    const housing = housingFor(bodies, partWidth);
    const parts: [Shape, Rule][] = [
      [housing, housingRule(partWidth)],
      [bodies.lid, lidRule(partWidth)],
      [bodies.knob, knobPlaceRule(partWidth)],
    ];
    for (const [body, rule] of parts) {
      const moved = new Shape(body.data);
      moved.move(rule);
      const mesh = new THREE.Mesh(moved.geometry, [this.fill, this.fill]);
      mesh.renderOrder = 2;
      mesh.frustumCulled = false;
      group.add(mesh);

      const edges = body.data.edges.slice();
      const smoothEdges = body.data.smoothEdges.slice();
      rule(edges);
      rule(smoothEdges);
      // The letters are small: their edges are fine lines.
      const fine: number[] = [];
      const strong: number[] = [];
      for (let i = 0; i < edges.length; i += 6) {
        const isLetter = body === bodies.lid && Math.max(edges[i + 2], edges[i + 5]) > partHeight + 0.4;
        (isLetter ? fine : strong).push(...edges.subarray(i, i + 6));
      }
      group.add(this.segments(strong, "edge", 3));
      if (fine.length) group.add(this.segments(fine, "fine", 3));
      if (isFromAbove) {
        group.add(this.segments(smoothEdges, "fine", 3));
        if (body === housing) group.add(this.segments(edges, "outline", 1));
      } else {
        group.add(this.segments(turningLines(moved, eye), "outline", 1));
      }
    }
  }

  /** The sizes and axes that move with the width. */
  private drawSizes(partWidth: number) {
    const [left, bottom] = origin;
    const right = left + partWidth;
    const knobX = right - 30;
    const knobY = bottom + depth / 2;
    const lines: number[] = [];
    const heads: number[] = [];
    const line = (...points: Point[]) => {
      for (let i = 0; i + 1 < points.length; i++) lines.push(...points[i], 300, ...points[i + 1], 300);
    };
    const head = (x: number, y: number, dx: number, dy: number) => {
      for (const point of headPoints(x, y, dx, dy)) heads.push(...point, 300);
    };
    /** Long dash, short dash: an axis. */
    const axis = ([x0, y0]: Point, [x1, y1]: Point) => {
      const length = Math.hypot(x1 - x0, y1 - y0);
      const along = (at: number): Point => [
        mix(x0, x1, Math.min(at, length) / length),
        mix(y0, y1, Math.min(at, length) / length),
      ];
      for (let at = 0; at < length; at += 8.1) {
        line(along(at), along(at + 5));
        if (at + 6.2 < length) line(along(at + 6.2), along(at + 6.9));
      }
    };

    const widthY = bottom - 13.5;
    line([left, bottom - 1.5], [left, widthY - 1.6]);
    line([right, bottom - 1.5], [right, widthY - 1.6]);
    line([left, widthY], [right, widthY]);
    head(left, widthY, -1, 0);
    head(right, widthY, 1, 0);
    this.labels.width.write(String(partWidth));
    this.labels.width.mesh.position.set(left + partWidth / 2, widthY + 4.4, 401);

    const heightX = right + 12;
    const topY = frontY + partHeight;
    line([right + 1.5, frontY], [heightX + 1.6, frontY]);
    line([right + 1.5, topY], [heightX + 1.6, topY]);
    line([heightX, frontY], [heightX, topY]);
    head(heightX, frontY, 0, -1);
    head(heightX, topY, 0, 1);
    this.labels.height.mesh.position.set(heightX - 3.7, frontY + partHeight / 2, 401);

    axis([knobX, frontY + 27], [knobX, frontY + 50]);
    axis([knobX - 21, knobY], [knobX + 21, knobY]);
    axis([knobX, knobY - 21], [knobX, knobY + 21]);
    line([knobX + 12.4, bottom + 44.4], [knobX + 22, bottom + 72], [knobX + 35, bottom + 72]);
    this.labels.knob.mesh.position.set(knobX + 28.6, bottom + 75.6, 401);

    clear(this.sizes);
    this.sizes.add(this.segments(lines, "size", 10));
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(heads, 3));
    const mesh = new THREE.Mesh(geometry, this.heads);
    mesh.frustumCulled = false;
    mesh.renderOrder = 10;
    this.sizes.add(mesh);
  }

  /** Everything on the sheet that never changes, as one picture. */
  private writeSheet(words: Words) {
    const { scale } = this;
    const canvas = document.createElement("canvas");
    canvas.width = sheetWidth * scale;
    canvas.height = sheetHeight * scale;
    const context = canvas.getContext("2d")!;
    context.strokeStyle = ink;
    context.fillStyle = ink;

    // As in cadler, y goes up.
    const toX = (x: number) => x * scale;
    const toY = (y: number) => (sheetHeight - y) * scale;
    const line = (points: Point[], thickness: number) => {
      context.lineWidth = thickness * scale;
      context.beginPath();
      for (const [x, y] of points) context.lineTo(toX(x), toY(y));
      context.stroke();
    };
    const box = (x: number, top: number, wide: number, high: number, thickness: number) => {
      context.lineWidth = thickness * scale;
      context.strokeRect(toX(x), toY(top), wide * scale, high * scale);
    };
    const say = (text: string, x: number, y: number, size: number, align: CanvasTextAlign = "left", turn = 0) => {
      context.save();
      context.translate(toX(x), toY(y));
      context.rotate(-turn);
      context.font = this.font(size);
      context.textAlign = align;
      context.fillText(text, 0, 0);
      context.restore();
    };
    const head = (x: number, y: number, dx: number, dy: number) => {
      context.beginPath();
      for (const [px, py] of headPoints(x, y, dx, dy)) context.lineTo(toX(px), toY(py));
      context.fill();
    };

    // The frame with its fields
    const frame = { left: 20, right: sheetWidth - 10, bottom: 10, top: sheetHeight - 10 };
    const wide = frame.right - frame.left;
    const high = frame.top - frame.bottom;
    box(frame.left, frame.top, wide, high, 0.6);
    for (let i = 0; i < 6; i++) {
      const start = frame.left + (wide / 6) * i;
      const middle = start + wide / 12;
      say(String(i + 1), middle, frame.top + 1.2, 3, "center");
      say(String(i + 1), middle, 6.2, 3, "center");
      if (i === 0) continue;
      line(
        [
          [start, 5],
          [start, frame.bottom],
        ],
        0.3,
      );
      line(
        [
          [start, sheetHeight - 5],
          [start, frame.top],
        ],
        0.3,
      );
    }
    for (let i = 0; i < 4; i++) {
      const start = frame.top - (high / 4) * i;
      const middle = start - high / 8;
      say("ABCD"[i], 17, middle - 1, 3, "center");
      say("ABCD"[i], sheetWidth - 7, middle - 1, 3, "center");
      if (i === 0) continue;
      line(
        [
          [15, start],
          [frame.left, start],
        ],
        0.3,
      );
      line(
        [
          [frame.right, start],
          [sheetWidth - 5, start],
        ],
        0.3,
      );
    }

    // The sizes that stay as they are: 46 and 64 on the left, 64 below the view from the side
    const [left, bottom] = origin;
    const upright = (low: number, top: number) => {
      const x = left - 14;
      line(
        [
          [left - 1.5, low],
          [x - 1.6, low],
        ],
        0.22,
      );
      line(
        [
          [left - 1.5, top],
          [x - 1.6, top],
        ],
        0.22,
      );
      line(
        [
          [x, low],
          [x, top],
        ],
        0.22,
      );
      head(x, low, 0, -1);
      head(x, top, 0, 1);
      say(String(top - low), x - 1.3, (low + top) / 2, 5.4, "center", Math.PI / 2);
    };
    upright(frontY, frontY + 46);
    upright(bottom, bottom + depth);
    const belowSide = frontY - 13;
    line(
      [
        [sideX, frontY - 1.5],
        [sideX, belowSide - 1.6],
      ],
      0.22,
    );
    line(
      [
        [sideX + depth, frontY - 1.5],
        [sideX + depth, belowSide - 1.6],
      ],
      0.22,
    );
    line(
      [
        [sideX, belowSide],
        [sideX + depth, belowSide],
      ],
      0.22,
    );
    head(sideX, belowSide, -1, 0);
    head(sideX + depth, belowSide, 1, 0);
    say(String(depth), sideX + depth / 2, belowSide + 1.5, 5.4, "center");
    context.setLineDash([5, 1.2, 0.7, 1.2].map((length) => length * scale));
    line(
      [
        [sideX + depth / 2, frontY + 27],
        [sideX + depth / 2, frontY + 50],
      ],
      0.22,
    );
    context.setLineDash([]);

    // The title block
    const rows: [name: string, value: string, wide: number][][] = [
      [
        [words.name, words.part, 62],
        [words.scale, "1 : 1", 28],
        [words.units, "mm", 28],
      ],
      [
        [words.madeWith, `cadler ${words.version}`, 62],
        [words.size, "A4", 28],
        [words.sheet, "1 / 1", 28],
      ],
    ];
    const block = { left: frame.right - 118, wide: 118, row: 12 };
    const blockTop = frame.bottom + block.row * rows.length;
    context.clearRect(toX(block.left), toY(blockTop), block.wide * scale, (blockTop - frame.bottom) * scale);
    box(block.left, blockTop, block.wide, blockTop - frame.bottom, 0.5);
    rows.forEach((row, index) => {
      const top = blockTop - index * block.row;
      if (index > 0)
        line(
          [
            [block.left, top],
            [frame.right, top],
          ],
          0.3,
        );
      let x = block.left;
      for (const [name, value, cell] of row) {
        if (x > block.left)
          line(
            [
              [x, top],
              [x, top - block.row],
            ],
            0.3,
          );
        say(name, x + 2, top - 4, 2.6);
        say(value, x + 2, top - 9.6, 5);
        x += cell;
      }
    });

    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    const material = new THREE.MeshBasicMaterial({ map, transparent: true, depthTest: false, toneMapped: false });
    const page = new THREE.Mesh(new THREE.PlaneGeometry(sheetWidth, sheetHeight), material);
    page.position.set(sheetWidth / 2, sheetHeight / 2, 400);
    page.renderOrder = 9;
    return page;
  }
}

/** Empties a group and frees what its lines and bodies hold on the graphics card. */
function clear(group: THREE.Group) {
  for (const child of group.children) (child as THREE.Mesh).geometry.dispose();
  group.clear();
}
