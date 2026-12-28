import type { Route } from "@/i18n/navigation";
import { pathsOf } from "@/i18n/navigation";
import type { Localized } from "@/i18n/routing";
import { changelogPages, changelogRoute } from "@/lib/changelog";
import { exampleRoute, examples } from "@/lib/examples";

/** The pages with an address of their own, by the name of their texts in messages/<locale>/meta.json. */
export const pageRoutes = {
  home: "/",
  gettingStarted: "/getting-started",
  examples: "/examples",
  printing: "/3d-printing",
  ai: "/ai",
  openscad: "/openscad-alternative",
  changelog: "/changelog",
  legalNotice: "/legal-notice",
  privacy: "/privacy",
} as const satisfies Record<string, Route>;

export type PageName = keyof typeof pageRoutes;

/**
 * The addresses of every page in every language, one entry per page. The
 * sitemap, hreflang and the language switch follow from it.
 */
export const allPaths: Localized<string>[] = [
  ...Object.values(pageRoutes).map((route) => pathsOf(() => route)),
  ...examples.map((example) => pathsOf((locale) => exampleRoute(example, locale))),
  ...changelogPages.slice(1).map((_, index) => pathsOf(() => changelogRoute(index + 2))),
];

type NavigationItem = { name: string; href: Route; hash?: string };

/** Main sections, shown in the masthead and on the 404 page, named in messages/<locale>/common.json. */
export const mainSections = [
  { name: "code", href: "/", hash: "code" },
  { name: "codeAndMouse", href: "/", hash: "code-and-mouse" },
  { name: "features", href: "/", hash: "features" },
  { name: "measurements", href: "/", hash: "measurements" },
  { name: "comparison", href: "/", hash: "comparison" },
  { name: "examples", href: "/examples" },
  { name: "ai", href: "/ai" },
  { name: "getStarted", href: "/", hash: "get-started" },
] as const satisfies NavigationItem[];

/** Every page, for the footer. */
export const footerPages = [
  { name: "gettingStarted", href: "/getting-started" },
  { name: "examples", href: "/examples" },
  { name: "printing", href: "/3d-printing" },
  { name: "ai", href: "/ai" },
  { name: "openscad", href: "/openscad-alternative" },
  { name: "changelog", href: "/changelog" },
  { name: "legalNotice", href: "/legal-notice" },
  { name: "privacy", href: "/privacy" },
] as const satisfies NavigationItem[];
