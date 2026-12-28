"use client";

import NextLink from "next/link";
import type { ComponentProps } from "react";
import { glideTo } from "./glide";

/**
 * next/link, which goes to a section of the page it is on by itself: the way
 * there may lead across the whole stage of the home page (see glide.ts). Next.js
 * would also leave a visitor who came with `?utm_source=...` or `?gclid=...`
 * standing, as for it that is another address of the same page.
 */
export function RouterLink({ href, ...props }: Omit<ComponentProps<typeof NextLink>, "href"> & { href: string }) {
  return (
    <NextLink
      href={href}
      onNavigate={(event) => {
        const { pathname, search, hash: place } = window.location;
        const [path, hash] = href.split("#");
        if (path !== pathname) return;
        event.preventDefault();
        // Next.js follows it, so that going back works.
        if (pathname + search + place !== href) window.history.pushState(null, "", href);
        glideTo(hash ? document.getElementById(hash) : null);
      }}
      {...props}
    />
  );
}
