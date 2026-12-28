import type { Metadata, Viewport } from "next";
import { getTranslations } from "next-intl/server";
import { pathsOf } from "@/i18n/navigation";
import { routing, type Locale, type Localized } from "@/i18n/routing";
import { ogImageOf } from "@/lib/og-image";
import { pageRoutes, type PageName } from "@/lib/pages";
import { site, siteUrl } from "@/lib/site";

/** For hreflang and Open Graph. Who speaks neither language gets the English page. */
const openGraphLocale: Localized<string> = { de: "de_DE", en: "en_GB" };
export const languagesOf = (paths: Localized<string>) => ({ ...paths, "x-default": paths.en });

/** What all pages share; both root layouts export it. */
export const layoutMetadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: site.name,
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  colorScheme: "dark",
  themeColor: site.themeColor,
};

/**
 * The metadata of one page: title and description, its canonical address, the
 * same page in the other language, and the social card. Open Graph is written
 * out in full, as Next.js does not merge it with that of the layout.
 */
export async function buildMetadata(
  locale: Locale,
  { title, description, paths }: { title: string; description: string; paths: Localized<string> },
): Promise<Metadata> {
  const image = await ogImageOf(locale);
  return {
    title: title.includes(site.name) ? title : `${title} · ${site.name}`,
    description,
    alternates: { canonical: paths[locale], languages: languagesOf(paths) },
    openGraph: {
      type: "website",
      siteName: site.name,
      locale: openGraphLocale[locale],
      alternateLocale: routing.locales.filter((other) => other !== locale).map((other) => openGraphLocale[other]),
      url: paths[locale],
      title,
      description,
      images: [image],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

/** The metadata of a page from its texts in messages/<locale>/meta.json. */
export async function pageMetadata(locale: Locale, name: PageName) {
  const t = await getTranslations({ locale, namespace: "meta" });
  return buildMetadata(locale, {
    title: t(`${name}.title`),
    description: t(`${name}.description`),
    paths: pathsOf(() => pageRoutes[name]),
  });
}
