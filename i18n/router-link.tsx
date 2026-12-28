"use client";

import NextLink from "next/link";
import type { ComponentProps } from "react";

/**
 * next/link, which leaves a visitor who came with `?utm_source=...` or
 * `?gclid=...` standing when a link leads to a section of the page they are on:
 * for Next.js that is another address of the same page, and it neither scrolls
 * there nor to the top of the page after it. So such links scroll by themselves.
 */
export function RouterLink({ href, ...props }: Omit<ComponentProps<typeof NextLink>, "href"> & { href: string }) {
  return (
    <NextLink
      href={href}
      onNavigate={(event) => {
        const { pathname, search } = window.location;
        const [path, hash] = href.split("#");
        if (path !== pathname || !search) return;
        event.preventDefault();
        // Next.js follows it, so that going back works.
        window.history.pushState(null, "", href);
        const section = hash && document.getElementById(hash);
        if (section) section.scrollIntoView();
        else window.scrollTo({ top: 0 });
      }}
      {...props}
    />
  );
}
