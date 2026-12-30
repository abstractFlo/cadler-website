/** Scrolls to a section of the page, or to its top: gliding, or at once for who asked for reduced motion. */
export function glideTo(section: HTMLElement | null) {
  const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
  if (section) section.scrollIntoView({ behavior });
  else window.scrollTo({ top: 0, behavior });
}
