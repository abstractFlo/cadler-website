import assert from "node:assert/strict";
import { test } from "node:test";
import { findRelease, parseRelease } from "./github.ts";

const latest = { tag_name: "v1.2.3", published_at: "2027-01-05T23:30:00Z", draft: false, prerelease: false };

/** What is found where GitHub answers with this status and body. */
const findIn = (body: unknown, status = 200) =>
  findRelease(async () => new Response(typeof body === "string" ? body : JSON.stringify(body), { status }));

test("the newest release gives its version and the day it was published", async () => {
  assert.deepEqual(await findIn({ ...latest, name: "cadler 1.2.3", assets: [] }), {
    version: "1.2.3",
    date: "2027-01-05",
  });
});

test("it is asked for at the public address of cadler's repository, without a token", async () => {
  await findRelease(async (url, init) => {
    assert.equal(url, "https://api.github.com/repos/abstractFlo/cadler/releases/latest");
    assert.equal(new Headers(init?.headers).has("authorization"), false);
    return new Response("{}");
  });
});

test("404, as for a private repository or one without releases, gives nothing", async () => {
  assert.equal(await findIn({ message: "Not Found" }, 404), null);
});

test("a refusal gives nothing, whatever its body says", async () => {
  assert.equal(await findIn(latest, 403), null);
});

test("a tag that is not vX.Y.Z gives nothing", () => {
  for (const tag_name of ["1.2.3", "v1.2", "v1.2.3-rc.1", "latest", "v1.2.3<script>", 123, undefined]) {
    assert.equal(parseRelease({ ...latest, tag_name }), null, String(tag_name));
  }
});

test("a missing or impossible date gives nothing", () => {
  for (const published_at of [undefined, null, "", "2027-01-05", "2027-02-30T10:00:00Z"]) {
    assert.equal(parseRelease({ ...latest, published_at }), null, String(published_at));
  }
});

test("drafts and pre-releases do not count", () => {
  assert.equal(parseRelease({ ...latest, draft: true }), null);
  assert.equal(parseRelease({ ...latest, prerelease: true }), null);
});

test("an answer that is no JSON, or none of a release, gives nothing", async () => {
  assert.equal(await findIn("<html>Unicorn!</html>"), null);
  assert.equal(await findIn([latest]), null);
  assert.equal(await findIn(null), null);
});

test("no connection gives nothing", async () => {
  assert.equal(await findRelease(async () => Promise.reject(new TypeError("fetch failed"))), null);
});

test("an answer that takes too long is given up, also where the request ignores the signal", async () => {
  let signal: AbortSignal | null | undefined;
  const start = performance.now();
  const found = await findRelease((_url, init) => {
    signal = init?.signal;
    return new Promise<Response>(() => {});
  }, 50);
  assert.equal(found, null);
  assert.equal(signal?.aborted, true);
  assert.ok(performance.now() - start < 1000);
});
