import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { languagesOf } from "@/lib/metadata";
import { allPaths } from "@/lib/pages";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-static";

const absolute = (path: string) => `${siteUrl}${path}`;

/**
 * Every indexable page in every language, each with the addresses of the same
 * page in the others (hreflang). New pages come in through lib/pages.ts. The
 * 404 page is deliberately missing.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return allPaths.flatMap((paths) => {
    const languages = Object.fromEntries(
      Object.entries(languagesOf(paths)).map(([language, path]) => [language, absolute(path)]),
    );
    return routing.locales.map((locale) => ({ url: absolute(paths[locale]), alternates: { languages } }));
  });
}
