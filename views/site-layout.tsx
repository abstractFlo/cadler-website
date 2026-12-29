import { useTranslations } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import type { ReactNode } from "react";
import { fontVariables } from "@/app/fonts";
import { LogoSprite } from "@/components/logo";
import { Masthead } from "@/components/masthead";
import { TitleBlock } from "@/components/title-block";
import type { Locale } from "@/i18n/routing";
import "@/app/globals.css";

/** The page around every page, from <html> on. Both languages have it as their root layout. */
export function SiteLayout({ locale, children }: { locale: Locale; children: ReactNode }) {
  setRequestLocale(locale);
  const t = useTranslations("common");
  return (
    <html lang={locale} className={fontVariables}>
      <body>
        <LogoSprite />
        <a
          href="#content"
          className="sr-only z-10 bg-ink px-4 py-2 font-lettering text-paper focus:not-sr-only focus:absolute focus:top-2 focus:left-2"
        >
          {t("skipToContent")}
        </a>
        <Masthead />
        <main id="content">{children}</main>
        <TitleBlock />
        {/*
          Consent and tracking: nothing is loaded here on purpose. Analytics or
          ad conversion scripts need a consent banner first (GDPR, TDDDG § 25).
        */}
      </body>
    </html>
  );
}
