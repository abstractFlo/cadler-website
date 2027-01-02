import assert from "node:assert/strict";
import { test } from "node:test";
import { findReleases, parseReleases } from "./github.ts";
import { readChanges, readSummary } from "./notes.ts";

const release = { tag_name: "v1.2.3", published_at: "2027-01-05T23:30:00Z", draft: false, prerelease: false, body: "" };
const nightly = {
  tag_name: "nightly",
  published_at: "2026-01-01T00:00:00Z",
  draft: false,
  prerelease: true,
  assets: [{ created_at: "2027-01-07T01:40:00Z" }, { created_at: "2027-01-07T01:41:00Z" }],
  body: "What is on `main`.\n\n## Since v1.2.3\n\n### New\n\n- a thing\n",
};

/** What is found where GitHub answers with this status and body. */
const findIn = (body: unknown, status = 200) =>
  findReleases(async () => new Response(typeof body === "string" ? body : JSON.stringify(body), { status }));

const versionsIn = (body: unknown) => parseReleases(body)?.releases.map(({ version }) => version);

test("a release gives its version, the day it was published, and what it brought", async () => {
  const body = "**About speed.** More.\n\n## Mended\n\n- One thing\n";
  assert.deepEqual(await findIn([{ ...release, body, name: "cadler 1.2.3", assets: [] }]), {
    releases: [
      {
        version: "1.2.3",
        date: "2027-01-05",
        summary: "**About speed.** More.",
        changes: { highlights: [{ title: "Mended", changes: ["One thing"] }], more: [] },
      },
    ],
    nightly: null,
  });
});

test("they are asked for at the public address of cadler's repository, without a token", async () => {
  await findReleases(async (url, init) => {
    assert.equal(url, "https://api.github.com/repos/abstractFlo/cadler/releases?per_page=20");
    assert.equal(new Headers(init?.headers).has("authorization"), false);
    return new Response("[]");
  });
});

test("the newest five releases are there, the newest first", () => {
  const all = [3, 7, 1, 6, 2, 5, 4].map((day) => ({
    ...release,
    tag_name: `v0.${day}.0`,
    published_at: `2027-01-0${day}T10:00:00Z`,
  }));
  assert.deepEqual(versionsIn(all), ["0.7.0", "0.6.0", "0.5.0", "0.4.0", "0.3.0"]);
});

test("404, as for a private repository, and an empty list give nothing", async () => {
  assert.equal(await findIn({ message: "Not Found" }, 404), null);
  assert.equal(await findIn([]), null);
});

test("a refusal gives nothing, whatever its body says", async () => {
  assert.equal(await findIn([release], 403), null);
});

test("a tag that is not vX.Y.Z is left out, and the others stay", () => {
  for (const tag_name of ["1.2.3", "v1.2", "v1.2.3-rc.1", "latest", "v1.2.3<script>", 123, undefined]) {
    assert.deepEqual(versionsIn([{ ...release, tag_name }, release]), ["1.2.3"], String(tag_name));
  }
});

test("a missing or impossible date gives nothing", () => {
  for (const published_at of [undefined, null, "", "2027-01-05", "2027-02-30T10:00:00Z"]) {
    assert.equal(parseReleases([{ ...release, published_at }]), null, String(published_at));
  }
});

test("drafts and pre-releases are no release", () => {
  assert.equal(parseReleases([{ ...release, draft: true }, { ...release, prerelease: true }, nightly]), null);
});

test("the nightly build has the day of its files, not the one on which its page was first made", () => {
  assert.deepEqual(parseReleases([nightly, release])?.nightly, {
    date: "2027-01-07",
    changes: { highlights: [{ title: "New", changes: ["a thing"] }], more: [] },
  });
});

test("a nightly build without files, or older than the newest release, is not shown", () => {
  assert.equal(parseReleases([{ ...nightly, assets: [] }, release])?.nightly, null);
  assert.equal(parseReleases([nightly, { ...release, published_at: "2027-01-07T09:00:00Z" }])?.nightly, null);
});

test("an answer that is no JSON, or none of releases, gives nothing", async () => {
  assert.equal(await findIn("<html>Unicorn!</html>"), null);
  assert.equal(await findIn(release), null);
  assert.equal(await findIn(null), null);
});

test("no connection gives nothing", async () => {
  assert.equal(await findReleases(async () => Promise.reject(new TypeError("fetch failed"))), null);
});

test("an answer that takes too long is given up, also where the request ignores the signal", async () => {
  let signal: AbortSignal | null | undefined;
  const start = performance.now();
  const found = await findReleases((_url, init) => {
    signal = init?.signal;
    return new Promise<Response>(() => {});
  }, 50);
  assert.equal(found, null);
  assert.equal(signal?.aborted, true);
  assert.ok(performance.now() - start < 1000);
});

test("each topic gives a highlight before a long one gives its second, and no change is lost", () => {
  const text = "## A\r\n\r\n- a1\r\n- a2\r\n- a3\r\n- a4\r\n\r\n## B\r\n\r\n- b1\r\n\r\n## C\r\n\r\n- c1\r\n- c2\r\n";
  assert.deepEqual(readChanges(text, 5), {
    highlights: [
      { title: "A", changes: ["a1", "a2"] },
      { title: "B", changes: ["b1"] },
      { title: "C", changes: ["c1", "c2"] },
    ],
    more: [{ title: "A", changes: ["a3", "a4"] }],
  });
  assert.deepEqual(readChanges(text, 2), {
    highlights: [
      { title: "A", changes: ["a1"] },
      { title: "B", changes: ["b1"] },
    ],
    more: [
      { title: "A", changes: ["a2", "a3", "a4"] },
      { title: "C", changes: ["c1", "c2"] },
    ],
  });
});

test("a topic without a list gives its first paragraph, and where to get cadler is no change", () => {
  const text = "- alone\n\n## Window\n\nIt is new.\n\nMore of it.\n\n## Get cadler\n\n- Browser\n";
  assert.deepEqual(readChanges(text, 5), {
    highlights: [
      { title: null, changes: ["alone"] },
      { title: "Window", changes: ["It is new."] },
    ],
    more: [],
  });
});

test("only an opening in bold sums a release up", () => {
  assert.equal(readSummary("\n**Open source.** From now on.\n\nMore"), "**Open source.** From now on.");
  assert.equal(readSummary("For the browser: https://app.cadler.de"), null);
  assert.equal(readSummary("- **New** thing"), null);
  assert.equal(readSummary(""), null);
});
