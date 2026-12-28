import { Barlow, Barlow_Semi_Condensed, JetBrains_Mono } from "next/font/google";

// next/font downloads these at build time and serves them from the site
// itself: no request to Google Fonts at runtime.

/** Body copy. */
export const barlow = Barlow({
  weight: ["400", "500"],
  subsets: ["latin"],
  variable: "--font-barlow",
  display: "swap",
});

/** The lettering of the drawing: headings, navigation, buttons, the title block. */
export const barlowSemiCondensed = Barlow_Semi_Condensed({
  weight: ["500", "600"],
  subsets: ["latin"],
  variable: "--font-barlow-semi",
  display: "swap",
});

/** Code only. Not above the fold in large amounts, so no preload. */
export const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
  preload: false,
});

export const fontVariables = [barlow.variable, barlowSemiCondensed.variable, jetbrainsMono.variable].join(" ");
