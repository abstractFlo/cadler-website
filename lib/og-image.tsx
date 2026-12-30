import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { getTranslations } from "next-intl/server";
import { ImageResponse } from "next/og";
import { routing, type Locale } from "@/i18n/routing";
import { logoSvg } from "@/lib/logo";
import { site } from "@/lib/site";

const size = { width: 1200, height: 630 };

/** The social card for Open Graph and Twitter/X, one per language. */
export async function ogImageOf(locale: Locale) {
  const t = await getTranslations({ locale, namespace: "socialCard" });
  return {
    url: locale === routing.defaultLocale ? "/og.png" : `/${locale}/og.png`,
    ...size,
    type: "image/png",
    alt: t("alt"),
  };
}

// Read while building only, so the server needs none of it: without the mark the whole project would be packed with it
const file = (path: string) => readFile(/* turbopackIgnore: true */ join(/* turbopackIgnore: true */ process.cwd(), path));

export async function renderOgImage(locale: Locale) {
  const t = await getTranslations({ locale, namespace: "socialCard" });
  const [barlow, part] = await Promise.all([
    file("node_modules/@fontsource/barlow-semi-condensed/files/barlow-semi-condensed-latin-600-normal.woff"),
    // cadler with a part and its code, from `pnpm sync:cadler`. As PNG: Satori does not read WebP.
    file("lib/og-part.png"),
  ]);
  const picture = `data:image/png;base64,${part.toString("base64")}`;
  const logo = `data:image/svg+xml;base64,${Buffer.from(logoSvg).toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: site.themeColor,
          color: "#e8e7e4",
          padding: "56px 72px 60px",
          fontFamily: "Barlow",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- rendered by Satori, not the browser */}
        <img src={picture} width={716} height={428} alt="" style={{ position: "absolute", right: -36, bottom: -132, border: "2px solid #3d3d42" }} />
        <div style={{ display: "flex", flexDirection: "column", gap: 26 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            {/* eslint-disable-next-line @next/next/no-img-element -- rendered by Satori, not the browser */}
            <img src={logo} width={60} height={60} alt="" />
            <div style={{ fontSize: 44 }}>{site.name}</div>
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 80,
              lineHeight: 0.98,
              letterSpacing: "-0.02em",
              maxWidth: 900,
              textWrap: "balance",
            }}
          >
            {t("title")}
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 30, lineHeight: 1.3, color: "#c8c7c2" }}>
          <span>{t("purpose")}</span>
          <span>{t("openSource")}</span>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Barlow", data: barlow, weight: 600, style: "normal" },
      ],
    },
  );
}
