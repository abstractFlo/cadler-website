import type { Locale, Localized } from "@/i18n/routing";

/** How each language writes dates and numbers. English follows cadler's own, British texts. */
const tags: Localized<string> = { de: "de-DE", en: "en-GB" };

/** "28. Dezember 2026" */
export const formatDate = (locale: Locale, date: string) =>
  new Intl.DateTimeFormat(tags[locale], { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(date),
  );

export const formatNumber = (locale: Locale, value: number, options: Intl.NumberFormatOptions = { maximumFractionDigits: 2 }) =>
  value.toLocaleString(tags[locale], options);

/** Two digits are what the scatter allows: "58 ms", "360 ms", "1,0 s". */
export function formatMs(locale: Locale, ms: number) {
  if (ms < 100) return `${Math.round(ms)} ms`;
  const rounded = Math.round(ms / 10) * 10;
  if (rounded < 1000) return `${rounded} ms`;
  return `${formatNumber(locale, ms / 1000, { maximumFractionDigits: 1, minimumFractionDigits: 1 })} s`;
}
