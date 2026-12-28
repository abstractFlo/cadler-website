/**
 * Copies what the site shows about cadler (v2) from a cadler checkout, so the
 * site never carries hand-copied numbers:
 *
 *   content/release.json        version, commit, commit date
 *   content/measurements.json   cadler's own times from comparison/values.json
 *   content/examples/*.cdlr     the examples of the start screen
 *   public/examples/*.webp      their pictures
 *   public/pictures/*.webp      the pictures of cadler's readme
 *
 *   CADLER_REPO=/path/to/cadler pnpm sync:cadler
 *
 * The outputs are committed, so a build needs no cadler checkout. The film
 * public/pictures/by-mouse (.webm, and its last picture as .webp) is made from a
 * GIF of the readme by hand and is not touched here. The part on the stage of
 * the home page has a script of its own: scripts/build-stage-part.mts.
 *
 * Written by hand from what cadler says, so read them again after a sync:
 * lib/examples.ts (texts and changes to try) and lib/changelog.ts.
 */
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const repo = resolve(process.env.CADLER_REPO ?? "../app");
if (!existsSync(join(repo, "public/examples")) || !existsSync(join(repo, "comparison/values.json"))) {
  console.error(`No cadler v2 checkout at ${repo}. Set CADLER_REPO.`);
  process.exit(1);
}

const git = (...args: string[]) => execFileSync("git", args, { cwd: repo, encoding: "utf8" }).trim();
if (git("status", "--porcelain")) {
  console.warn(`Warning: ${repo} has uncommitted changes; the site will describe them too.`);
}

const readJson = (path: string) => JSON.parse(readFileSync(join(repo, path), "utf8"));
const writeJson = (path: string, value: unknown) => writeFileSync(path, `${JSON.stringify(value, null, 2)}\n`);

// --- Version -------------------------------------------------------------------

const release = {
  version: readJson("package.json").version as string,
  commit: git("rev-parse", "--short", "HEAD"),
  date: git("log", "-1", "--format=%cs"),
};
mkdirSync("content", { recursive: true });
writeJson("content/release.json", release);

// --- Examples ------------------------------------------------------------------

for (const folder of ["content/examples", "public/examples"]) {
  rmSync(folder, { recursive: true, force: true });
  mkdirSync(folder, { recursive: true });
}
const examples = readdirSync(join(repo, "public/examples"));
for (const file of examples) {
  copyFileSync(join(repo, "public/examples", file), join(file.endsWith(".cdlr") ? "content/examples" : "public/examples", file));
}

// --- Pictures ------------------------------------------------------------------

const pictures = ["theme-blueprint", "threaded-screw", "twisted-vase"];
mkdirSync("public/pictures", { recursive: true });
for (const picture of pictures) {
  copyFileSync(join(repo, "docs/pictures", `${picture}.webp`), join("public/pictures", `${picture}.webp`));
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

const measurements = (readJson("comparison/values.json").models as Model[]).map((model) => {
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
  `cadler ${release.version} (${release.commit}, ${release.date}): ${examples.length / 2} examples, ` +
    `${pictures.length} pictures, ${measurements.length} measured parts.`,
);
