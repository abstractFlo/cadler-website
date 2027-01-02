/**
 * The releases of cadler and its nightly build, as GitHub's public API names
 * them. Free of Next.js, so that the tests and `pnpm sync:version` can use it.
 */
import { z } from "zod";
import { repositoryUrl } from "../site.ts";
import { readChanges, readSummary, type Changes } from "./notes.ts";

/** A version "X.Y.Z", the day it was published (ISO, UTC), and what it brought. */
export type Release = { version: string; date: string; summary: string | null; changes: Changes };
/** The newest nightly build: the day it was built, and what it has that no release has. */
export type Nightly = { date: string; changes: Changes };
/** The newest release first. */
export type Releases = { releases: Release[]; nightly: Nightly | null };

const shownReleases = 5;
/** How many changes are seen before one unfolds the others. */
const highlights = 5;

const releasesUrl = `${repositoryUrl.replace("//github.com/", "//api.github.com/repos/")}/releases?per_page=20`;

const text = z.string().nullish().transform((body) => body ?? "");

const releaseAnswer = z.object({
  tag_name: z.string().regex(/^v\d+\.\d+\.\d+$/),
  published_at: z.iso.datetime(),
  draft: z.literal(false),
  prerelease: z.literal(false),
  body: text,
});

/** One page that is written anew with each build, so only its files tell when that was. */
const nightlyAnswer = z.object({
  tag_name: z.literal("nightly"),
  draft: z.literal(false),
  assets: z.array(z.object({ created_at: z.iso.datetime() })).min(1),
  body: text,
});

const dayOf = (time: string) => time.slice(0, 10);

/** What is in an answer of GitHub, or null where it names no release. What is not as it should be is left out. */
export function parseReleases(body: unknown): Releases | null {
  const entries = z.array(z.unknown()).safeParse(body).data ?? [];
  const published = entries
    .flatMap((entry) => releaseAnswer.safeParse(entry).data ?? [])
    .sort((a, b) => b.published_at.localeCompare(a.published_at));
  if (published.length === 0) return null;
  return {
    releases: published.slice(0, shownReleases).map((release) => ({
      version: release.tag_name.slice(1),
      date: dayOf(release.published_at),
      summary: readSummary(release.body),
      changes: readChanges(release.body, highlights),
    })),
    nightly: findNightly(entries, published[0].published_at),
  };
}

/** Null where there is none, or where a release came after it, which has all that it had. */
function findNightly(entries: unknown[], newestRelease: string): Nightly | null {
  const nightly = entries.flatMap((entry) => nightlyAnswer.safeParse(entry).data ?? [])[0];
  if (!nightly) return null;
  const built = nightly.assets.map((asset) => asset.created_at).sort()[nightly.assets.length - 1];
  return built > newestRelease ? { date: dayOf(built), changes: readChanges(nightly.body, highlights) } : null;
}

/**
 * Asks GitHub for the releases. Null where GitHub does not answer within
 * `timeout` ms, refuses, or answers oddly; never throws.
 */
export async function findReleases(send: typeof fetch, timeout = 3000): Promise<Releases | null> {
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
    const response = await send(releasesUrl, {
      headers: { Accept: "application/vnd.github+json", "User-Agent": "cadler-website" },
      signal,
    });
    return response.ok ? parseReleases(await response.json()) : null;
  } catch {
    return null;
  }
}
