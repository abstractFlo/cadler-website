/**
 * Builds the part on the stage of the home page with cadler's own kernel, from
 * components/stage/part.cdlr, and writes its bodies for the page:
 *
 *   components/stage/part.bin    points, normals, triangles and edges, deflated
 *   components/stage/part.json   where each of them is in it
 *
 *   CADLER_REPO=/path/to/cadler pnpm build:stage
 *
 * Reads the cadler checkout only. The outputs are committed, so a build of the
 * site needs no cadler checkout. The stage also shows the part while its code
 * runs, so some bodies are kept as they are after one of its lines; when lines
 * are added or removed, `upTo` below and the steps in components/stage/way.ts
 * have to follow.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { deflateSync } from "node:zlib";

const repo = resolve(process.env.CADLER_REPO ?? "../app");
if (!existsSync(join(repo, "checks/web-kernel.ts"))) {
  console.error(`No cadler v2 checkout at ${repo}. Set CADLER_REPO.`);
  process.exit(1);
}
const load = (path: string) => import(join(repo, path));

const { kernel } = await load("checks/web-kernel.ts");
const { provideBundledFonts } = await load("checks/shared/fonts.ts");
const { parse } = await load("src/adapters/code/parser.ts");
const { readCode } = await load("src/domain/reading.ts");
const { makeDocument } = await load("src/domain/document.ts");
const { KernelAnswers } = await load("src/application/kernelAnswers.ts");
const { buildWholePart } = await load("src/application/wholePart.ts");
provideBundledFonts();

type Edge = { points: number[] };
type Body = {
  positions: number[];
  normals: number[];
  indices: number[];
  faces: { firstTriangle: number; triangleCount: number }[];
  edges: Edge[];
  smoothEdges: Edge[];
};
type Made = { name: string; body: Body; colours?: { body?: string; faces?: (string | undefined)[] } };

const folder = "components/stage";
const lines = readFileSync(join(folder, "part.cdlr"), "utf8").trimEnd().split("\n");

/** The bodies after the first `upTo` lines of the code. */
async function build(upTo: number, width: number): Promise<Made[]> {
  const code = lines.slice(0, upTo).join("\n").replace("param(96", `param(${width}`);
  const reading = readCode(code, parse, []);
  const answers = new KernelAnswers(kernel);
  const tools = {
    evaluate: async (feature: unknown, fine = "none") => {
      const answer = await answers.ask(feature, fine);
      if (!answer) throw new Error("The kernel gave no answer");
      return answer;
    },
    writeStepFile: async () => {
      throw new Error("Not needed here");
    },
  };
  const { whole, problem } = await buildWholePart(reading, makeDocument(reading, { steps: [] }), tools, null);
  if (!whole) throw new Error(`The part cannot be built: ${JSON.stringify(problem)}`);
  const made = await whole.makeBodies("printSmall");
  if (made.problem) throw new Error(JSON.stringify(made.problem));
  return made.bodies;
}

const pieces: Buffer[] = [];
let size = 0;
/** Appends an array and returns [where it starts in bytes, how many numbers it has]. */
function put(values: Int16Array | Uint16Array | Int8Array): [number, number] {
  const bytes = Buffer.from(values.buffer, values.byteOffset, values.byteLength);
  const padding = (4 - (bytes.length % 4)) % 4;
  const start = size;
  pieces.push(bytes, Buffer.alloc(padding));
  size += bytes.length + padding;
  return [start, values.length];
}

/** Millimetres in steps of 5 µm. */
const mm = (values: ArrayLike<number>) => Int16Array.from(values, (value) => Math.round(value * 200));

/** Edges as separate pieces, two points each. */
function segments(edges: Edge[]) {
  const out: number[] = [];
  for (const { points } of edges) {
    for (let i = 0; i + 5 < points.length; i += 3) out.push(...points.slice(i, i + 6));
  }
  return mm(out);
}

const meshes: Record<string, unknown> = {};
async function keep(key: string, upTo: number, name: string, width = 96) {
  const { body, colours } = (await build(upTo, width)).find((made) => made.name === name)!;
  if (body.positions.length / 3 > 65535) throw new Error(`${key} has too many corners`);
  // The letters are faces of the lid in a colour of their own: their triangles come last.
  const tints = body.faces.map((_, index) => colours?.faces?.[index] ?? colours?.body ?? null);
  const own = colours?.body ?? tints[0];
  const order = [...body.faces.keys()].sort((a, b) => Number(tints[a] !== own) - Number(tints[b] !== own));
  const triangles: number[] = [];
  let split = 0;
  for (const face of order) {
    const { firstTriangle, triangleCount } = body.faces[face];
    if (tints[face] === own) split += triangleCount * 3;
    for (let i = firstTriangle * 3; i < (firstTriangle + triangleCount) * 3; i++) triangles.push(body.indices[i]);
  }
  meshes[key] = {
    points: put(mm(body.positions)),
    normals: put(Int8Array.from(body.normals, (value) => Math.round(value * 127))),
    triangles: put(Uint16Array.from(triangles)),
    split,
    edges: put(segments(body.edges)),
    smoothEdges: put(segments(body.smoothEdges)),
  };
}

await keep("block", 4, "housing");
await keep("shelled", 5, "housing");
// The housing once for every number of air slots; the page stretches between them.
for (let slots = 10; slots <= 18; slots++) await keep(`housing${slots}`, 10, "housing", Math.min(140, 35 + 6 * slots));
await keep("lidRaw", 14, "lid");
await keep("lidPlain", 15, "lid");
await keep("lid", lines.length, "lid");
await keep("grip", 23, "knob");
await keep("knob", lines.length, "knob");

const packed = deflateSync(Buffer.concat(pieces), { level: 9 });
writeFileSync(join(folder, "part.bin"), packed);
writeFileSync(join(folder, "part.json"), `${JSON.stringify(meshes, null, 2)}\n`);
console.log(`${Object.keys(meshes).length} bodies, ${size} bytes, ${packed.length} deflated.`);
