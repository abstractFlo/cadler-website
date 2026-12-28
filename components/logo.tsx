import { logoMarkup, logoViewBox } from "@/lib/logo";

/** Defines the logo once per page; <Logo> instances reference it. */
export function LogoSprite() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
      <symbol id="logo" viewBox={logoViewBox} dangerouslySetInnerHTML={{ __html: logoMarkup }} />
    </svg>
  );
}

/**
 * Decorative logo; the text next to it carries the name. Cropped to its
 * layers: its own background is the paper of the site, so it needs no margin.
 */
export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="13 13 74 74" className={className} aria-hidden="true" focusable="false">
      <use href="#logo" width="100" height="100" />
    </svg>
  );
}
