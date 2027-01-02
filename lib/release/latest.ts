import { cache } from "react";
import fallback from "@/content/releases.json";
import { findReleases, type Releases } from "./github";

/**
 * The newest releases of cadler and its nightly build. The server asks GitHub,
 * never the visitor's browser, and Next.js keeps the answer for an hour, after
 * which the pages are made anew. Without an answer it is content/releases.json.
 */
export const getReleases = cache(
  async (): Promise<Releases> =>
    (await findReleases((url, init) => fetch(url, { ...init, next: { revalidate: 3600 } }))) ?? fallback,
);

/** The newest release. */
export const getRelease = async () => (await getReleases()).releases[0];
