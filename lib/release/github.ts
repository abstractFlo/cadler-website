/**
 * The newest release of cadler, as GitHub's public API names it. Free of
 * Next.js, so that the tests and `pnpm sync:version` can use it.
 */
import { z } from "zod";
import { repositoryUrl } from "../site.ts";

/** A version "X.Y.Z" and the day it was published (ISO, UTC). */
export type Release = { version: string; date: string };

const latestReleaseUrl = `${repositoryUrl.replace("//github.com/", "//api.github.com/repos/")}/releases/latest`;

const answer = z.object({
  tag_name: z.string().regex(/^v\d+\.\d+\.\d+$/),
  published_at: z.iso.datetime(),
  draft: z.literal(false),
  prerelease: z.literal(false),
});

/** The release in an answer of GitHub, or null where it is not what it should be. */
export function parseRelease(body: unknown): Release | null {
  const release = answer.safeParse(body).data;
  return release ? { version: release.tag_name.slice(1), date: release.published_at.slice(0, 10) } : null;
}

/**
 * Asks GitHub for the newest release, which is never a draft or a pre-release.
 * Null where GitHub does not answer within `timeout` ms, refuses, or answers
 * oddly; never throws.
 */
export async function findRelease(send: typeof fetch, timeout = 3000): Promise<Release | null> {
  const abort = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  // Not the signal alone: Next.js leaves it out when it asks anew for a kept answer.
  const deadline = new Promise<null>((resolve) => {
    timer = setTimeout(() => {
      abort.abort();
      resolve(null);
    }, timeout);
  });
  try {
    return await Promise.race([ask(send, abort.signal), deadline]);
  } finally {
    clearTimeout(timer);
  }
}

async function ask(send: typeof fetch, signal: AbortSignal) {
  try {
    const response = await send(latestReleaseUrl, {
      headers: { Accept: "application/vnd.github+json", "User-Agent": "cadler-website" },
      signal,
    });
    return response.ok ? parseRelease(await response.json()) : null;
  } catch {
    return null;
  }
}
