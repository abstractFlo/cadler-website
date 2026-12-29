/**
 * Copies what the site shows about cadler (v2) from a cadler checkout, so the
 * site never carries hand-copied numbers:
 *
 *   content/measurements.json   cadler's own times from checks/comparison/values.json
 *   public/pictures/*.webp      the pictures of cadler's readme, some of them cut to the part
 *   lib/og-part.png             the picture on the social cards
 *
 *   CADLER_REPO=/path/to/cadler pnpm sync:cadler
 *
 * The outputs are committed, so a build needs no cadler checkout. The film
 * public/pictures/by-mouse (.webm, and its last picture as .webp) is made from a
 * GIF of the readme by hand and is not touched here. The version has a script of
 * its own: scripts/sync-version.mts.
 *
 * Written by hand from what cadler says, so read it again after a sync:
 * lib/changelog.ts.
 */
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import sharp, { type Region } from "sharp";

const repo = resolve(process.env.CADLER_REPO ?? "../app");
if (!existsSync(join(repo, "checks/comparison/values.json"))) {
  console.error(`No cadler v2 checkout at ${repo}. Set CADLER_REPO.`);
  process.exit(1);
}

const git = (...args: string[]) => execFileSync("git", args, { cwd: repo, encoding: "utf8" }).trim();
if (git("status", "--porcelain")) {
  console.warn(`Warning: ${repo} has uncommitted changes; the site will describe them too.`);
}

const readJson = (path: string) => JSON.parse(readFileSync(join(repo, path), "utf8"));
const writeJson = (path: string, value: unknown) => writeFileSync(path, `${JSON.stringify(value, null, 2)}\n`);

// --- Pictures ------------------------------------------------------------------

const readmePicture = (name: string) => join(repo, "docs/pictures", `${name}.webp`);
mkdirSync("public/pictures", { recursive: true });

/** The pictures by their name here, with the one of the readme that they are. */
const pictures = {
  "volume-control": "panels-docked",
  "theme-blueprint": "theme-blueprint",
  "threaded-screw": "threaded-screw",
  "twisted-vase": "twisted-vase",
};
for (const [name, from] of Object.entries(pictures)) {
  copyFileSync(readmePicture(from), join("public/pictures", `${name}.webp`));
}

/** Pieces of the pictures: only the part, without the panels around it. */
const pieces: { file: string; from: string; region: Region }[] = [
  {
    file: "public/pictures/volume-control-part.webp",
    from: "panels-docked",
    region: { left: 361, top: 147, width: 760, height: 740 },
  },
  {
    file: "public/pictures/exploded-view.webp",
    from: "exploded-view",
    region: { left: 580, top: 170, width: 1000, height: 700 },
  },
  {
    file: "public/pictures/section-view.webp",
    from: "section-view",
    region: { left: 580, top: 170, width: 1000, height: 700 },
  },
  { file: "lib/og-part.png", from: "panels-docked", region: { left: 361, top: 147, width: 1239, height: 740 } },
];
for (const { file, from, region } of pieces) {
  const piece = sharp(readmePicture(from)).extract(region);
  await (file.endsWith(".png") ? piece.png({ palette: true }) : piece.webp({ quality: 88 })).toFile(file);
}

// --- Measurements ----------------------------------------------------------------
// Only cadler's own times, on the desktop up to the finished picture, each from
// the newest comparison of that part. As in cadler's own report, the middle one
// of the measured times counts.

type Comparison = {
  date: string;
  versions: string;
  changes: { name: string; times: { cadlerDesktop?: number[] } }[];
};
type Model = { name: string; about: string; comparisons: Comparison[] };

const median = (values: number[]) => {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
};

const measurements = (readJson("checks/comparison/values.json").models as Model[]).map((model) => {
  const newest = model.comparisons.reduce((latest, next) => (next.date > latest.date ? next : latest));
  return {
    name: model.name,
    about: model.about,
    date: newest.date,
    commit: /cadler ([0-9a-f]{7,})/.exec(newest.versions)?.[1] ?? null,
    changes: newest.changes.flatMap(({ name, times }) =>
      times.cadlerDesktop ? [{ name, ms: median(times.cadlerDesktop) }] : [],
    ),
  };
});
writeJson("content/measurements.json", measurements);

console.log(
  `cadler ${git("rev-parse", "--short", "HEAD")}: ${Object.keys(pictures).length + pieces.length} pictures, ${measurements.length} measured parts.`,
);
