/**
 * Writes the newest releases of cadler on GitHub and its nightly build to
 * content/releases.json: `pnpm sync:version`. The site asks GitHub by itself and
 * shows the file only while GitHub does not answer.
 *
 * Without an answer it fails and the file stays as it is.
 */
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { findReleases } from "../lib/release/github.ts";

const found = await findReleases(fetch, 10_000);
if (!found) {
  console.error("GitHub did not name a release. content/releases.json stays as it is.");
  process.exit(1);
}
writeFileSync(join(import.meta.dirname, "../content/releases.json"), `${JSON.stringify(found, null, 2)}\n`);
console.log(found.releases.map(({ version, date }) => `cadler ${version} (${date})`).join("\n"));
