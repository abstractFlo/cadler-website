import { useLocale } from "next-intl";
import { createNavigation } from "next-intl/navigation";
import type { ComponentProps } from "react";
import { RouterLink } from "./router-link";
import { routing, type Locale, type Localized } from "./routing";

const { getPathname } = createNavigation(routing);

/** A page of the site, by its name in i18n/routing.ts. */
export type Route = Parameters<typeof getPathname>[0]["href"];

/** The address of a page in a language, "/en/3d-printing". */
export const pathOf = (locale: Locale, route: Route, hash?: string) =>
  `${getPathname({ locale, href: route })}${hash ? `#${hash}` : ""}`;

/** The addresses of a page in all languages. */
export const pathsOf = (route: (locale: Locale) => Route): Localized<string> => ({
  de: pathOf("de", route("de")),
  en: pathOf("en", route("en")),
});

type LinkProps = Omit<ComponentProps<typeof RouterLink>, "href"> & { href: Route; hash?: string };

/**
 * A link to a page of the site in the language of the page it is on. Used
 * instead of next-intl's own, which needs its provider in the browser and
 * knows no `hash`.
 */
export function Link({ href, hash, ...props }: LinkProps) {
  return <RouterLink href={pathOf(useLocale(), href, hash)} {...props} />;
}
