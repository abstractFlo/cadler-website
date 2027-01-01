/**
 * Writes the newest release of cadler on GitHub and the day it was published to
 * content/release.json: `pnpm sync:version`. The site asks GitHub by itself and
 * shows the file only while GitHub does not answer.
 *
 * Without an answer it fails and the file stays as it is.
 */
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { findRelease } from "../lib/release/github.ts";

const release = await findRelease(fetch, 10_000);
if (!release) {
  console.error("GitHub did not name a release. content/release.json stays as it is.");
  process.exit(1);
}
writeFileSync(join(import.meta.dirname, "../content/release.json"), `${JSON.stringify(release, null, 2)}\n`);
console.log(`cadler ${release.version} (${release.date})`);
