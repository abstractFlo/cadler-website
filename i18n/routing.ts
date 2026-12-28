import { defineRouting } from "next-intl/routing";

/**
 * The languages and the address of every page in each. German is the default
 * and has no prefix, English lives under /en.
 *
 * The site is a static export, so nothing rewrites addresses: each one is a
 * folder in app/(de) or app/(en)/en. A new page needs its line here, a folder
 * in both, and its texts in messages/.
 */
export const routing = defineRouting({
  locales: ["de", "en"],
  defaultLocale: "de",
  localePrefix: "as-needed",
  // The site sets no cookies (see the privacy policy).
  localeCookie: false,
  localeDetection: false,
  pathnames: {
    "/": "/",
    "/examples": { de: "/beispiele", en: "/examples" },
    "/examples/[slug]": { de: "/beispiele/[slug]", en: "/examples/[slug]" },
    "/3d-printing": { de: "/3d-druck", en: "/3d-printing" },
    "/ai": { de: "/ki", en: "/ai" },
    "/openscad-alternative": "/openscad-alternative",
    "/getting-started": { de: "/erste-schritte", en: "/getting-started" },
    "/changelog": "/changelog",
    "/changelog/[page]": "/changelog/[page]",
    "/legal-notice": { de: "/impressum", en: "/legal-notice" },
    "/privacy": { de: "/datenschutz", en: "/privacy" },
  },
});

export type Locale = (typeof routing.locales)[number];
/** The same thing in every language. */
export type Localized<T> = Record<Locale, T>;
