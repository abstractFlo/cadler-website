/**
 * Site-wide facts that are the same in every language. Texts are in messages/,
 * pages and navigation in lib/pages.ts.
 */

/**
 * Absolute origin of the site, without trailing slash, from NEXT_PUBLIC_SITE_URL
 * at build time. Canonical URLs, Open Graph URLs, the sitemap and robots.txt
 * are built from it.
 */
export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://cadler.example"
).replace(/\/+$/, "");

/** cadler in the browser. */
export const webAppUrl = "https://app.cadler.de";

/** cadler's repository on GitHub, and the page of its newest release with the apps. */
export const repositoryUrl = "https://github.com/abstractFlo/cadler";
export const downloadUrl = `${repositoryUrl}/releases/latest`;
/** The page of one release, and the one of the nightly build, which stays the same. */
export const releaseUrl = (version: string) => `${repositoryUrl}/releases/tag/v${version}`;
export const nightlyUrl = `${repositoryUrl}/releases/tag/nightly`;

/** How the window of the desktop app names itself: on Linux and macOS, and on Windows. */
export const desktopOrigins = ["tauri://localhost", "http://tauri.localhost"];

/** The mailbox that reports from cadler come from and go to. */
export const reportEmail = "no-reply@cadler.de";

export const site = {
  name: "cadler",
  /** The paper of the site (--paper in globals.css), for the browser UI and the manifest. */
  themeColor: "#141415",
} as const;

/**
 * Contact address for the Impressum and corrections. Until the domain is
 * decided it follows NEXT_PUBLIC_SITE_URL (hello@<host>); set
 * NEXT_PUBLIC_CONTACT_EMAIL to use another address. The mailbox has to exist
 * and be answered promptly (§ 5 DDG).
 */
export const contactEmail =
  process.env.NEXT_PUBLIC_CONTACT_EMAIL || `hello@${new URL(siteUrl).hostname.replace(/^www\./, "")}`;

/** The provider of the site, for the Impressum (§ 5 DDG, § 18 Abs. 2 MStV). */
export const provider = {
  name: "Florian Uhlrich",
  business: "Flowcreate",
  businessUrl: "https://flowcreate.de",
  street: "Zollhausstr. 19",
  city: "89429 Bachhagel",
  vatId: "DE263307960",
} as const;

/** The host, which the privacy policy has to name (Art. 13 GDPR). */
export const hosting = {
  name: "Hetzner Online GmbH",
  address: "Industriestr. 25, 91710 Gunzenhausen",
  privacyUrl: "https://www.hetzner.com/de/legal/privacy-policy",
  logLimit: "30 MB",
} as const;
