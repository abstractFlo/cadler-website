/**
 * Writes the newest release of cadler on GitHub, its highest tag vX.Y.Z, and
 * the date of its commit to content/release.json: `pnpm sync:version`.
 *
 * Asks with git and your own access, because the repository is still private.
 * Without an answer it fails and the file stays as it is.
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const repository = "git@github.com:abstractFlo/cadler_v2.git";

const folder = mkdtempSync(join(tmpdir(), "cadler-version-"));
const git = (...args: string[]) =>
  execFileSync("git", args, {
    cwd: folder,
    encoding: "utf8",
    // Never waits for a password that nobody types.
    env: { ...process.env, GIT_TERMINAL_PROMPT: "0" },
  }).trim();

try {
  const versions = [...git("ls-remote", "--tags", "--refs", repository).matchAll(/refs\/tags\/v(\d+\.\d+\.\d+)$/gm)]
    .map(([, version]) => version)
    .sort((a, b) => a.localeCompare(b, "en", { numeric: true }));
  const version = versions.at(-1);
  if (!version) throw new Error(`${repository} has no tag vX.Y.Z.`);

  git("init", "--quiet", "--bare");
  git("fetch", "--quiet", "--depth=1", "--filter=tree:0", repository, `refs/tags/v${version}`);
  const date = git("log", "-1", "--format=%cs", "FETCH_HEAD");

  writeFileSync(
    join(import.meta.dirname, "../content/release.json"),
    `${JSON.stringify({ version, date }, null, 2)}\n`,
  );
  console.log(`cadler ${version} (${date})`);
} finally {
  rmSync(folder, { recursive: true, force: true });
}
