"use client";

import { usePathname } from "next/navigation";
import type { MouseEvent, ReactNode } from "react";

/**
 * A link to the same page in the other language. `paths` pairs the address of
 * every page in this language with the one in the other; an unknown page leads
 * to its home page, the first pair. The place on the page is kept, as both
 * languages name their sections alike.
 */
export function LanguageSwitch({
  language,
  label,
  paths,
  className,
  children,
}: {
  language: string;
  label: string;
  paths: [here: string, there: string][];
  className?: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [, target] = paths.find(([here]) => here === pathname) ?? paths[0];
  const keepPlace = (event: MouseEvent<HTMLAnchorElement>) => {
    event.currentTarget.hash = window.location.hash;
  };
  return (
    // Each language has its own root layout, so this is a full page load anyway.
    <a href={target} hrefLang={language} lang={language} aria-label={label} title={label} onClick={keepPlace} className={className}>
      {children}
    </a>
  );
}
