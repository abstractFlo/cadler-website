/** Further than this, in heights of the window, and nobody wants to watch the page rush past. */
const farAway = 1.5;
/** What is left of a long way to glide, so that one still sees where it goes. */
const lastBit = 0.4;

/**
 * Scrolls to a section of the page, or to its top. A short way glides. Of a long
 * one only the end does: the stage of the home page is many windows high, and
 * gliding across it would play all its scenes in a second.
 */
export function glideTo(section: HTMLElement | null) {
  const go = (behavior: ScrollBehavior) =>
    section ? section.scrollIntoView({ behavior }) : window.scrollTo({ top: 0, behavior });

  const from = window.scrollY;
  go("instant");
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  // Nothing of this is painted before the gliding begins.
  const to = window.scrollY;
  const isFar = Math.abs(to - from) > farAway * window.innerHeight;
  const start = isFar ? to - Math.sign(to - from) * lastBit * window.innerHeight : from;
  window.scrollTo({ top: start, behavior: "instant" });
  go("smooth");
}
