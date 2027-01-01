import { cache } from "react";
import fallback from "@/content/release.json";
import { findRelease, type Release } from "./github";

/**
 * The newest release of cadler. The server asks GitHub, never the visitor's
 * browser, and Next.js keeps the answer for an hour, after which the pages are
 * made anew. Without an answer it is content/release.json.
 */
export const getRelease = cache(
  async (): Promise<Release> =>
    (await findRelease((url, init) => fetch(url, { ...init, next: { revalidate: 3600 } }))) ?? fallback,
);
