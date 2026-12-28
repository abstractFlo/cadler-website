import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { LogoSprite } from "@/components/logo";
import { LogoLink } from "@/components/logo-link";
import { Actions, Lead, Opening, Sheet } from "@/components/sheet";
import { pathOf } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { layoutMetadata } from "@/lib/metadata";
import { mainSections } from "@/lib/pages";
import { site } from "@/lib/site";
import { fontVariables } from "./fonts";
import "./globals.css";

export { viewport } from "@/lib/metadata";

// Rendered for every unknown URL. The static export writes it to 404.html, one
// file for both languages; the host has to serve it with status 404.
// Next.js adds <meta name="robots" content="noindex"> to it by itself.
export async function generateMetadata(): Promise<Metadata> {
  const titles = await Promise.all(
    routing.locales.map(async (locale) => (await getTranslations({ locale, namespace: "notFound" }))("metaTitle")),
  );
  return { ...layoutMetadata, title: `${titles.join(" / ")} · ${site.name}` };
}

/** Shows only the language of the address (globals.css, .only-de). Without scripts both stay, German first. */
const languageScript = `var l=/^\\/en(\\/|$)/.test(location.pathname)?"en":"de";document.documentElement.lang=l;document.documentElement.dataset.language=l`;

export default function NotFound() {
  return (
    <html lang={routing.defaultLocale} className={fontVariables} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: languageScript }} />
        <LogoSprite />
        {routing.locales.map((locale) => (
          <NotFoundIn key={locale} locale={locale} />
        ))}
      </body>
    </html>
  );
}

async function NotFoundIn({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "notFound" });
  const common = await getTranslations({ locale, namespace: "common" });
  return (
    <div lang={locale} className={`only-${locale}`}>
      <header className="masthead">
        <LogoLink href={pathOf(locale, "/")} hint={common("toHome")} />
      </header>
      <main>
        <Sheet isWhole>
          <Opening
            titleId={`page-title-${locale}`}
            stamp={
              <>
                {t("error")}
                <br />
                {t("stamp")}
              </>
            }
            title={t("title")}
          >
            <Lead>
              <p>{t("text")}</p>
            </Lead>
            <Actions>
              <a className="button" href={pathOf(locale, "/")}>
                {t("toHome")}
              </a>
            </Actions>
            <nav aria-label={t("sections")} className="mt-12 max-w-[64ch]">
              <h2 className="border-b-2 border-ink pb-2 font-lettering text-[1.1875rem] font-semibold">
                {t("sections")}
              </h2>
              <ul>
                {mainSections.map((section) => (
                  <li key={section.name} className="border-b border-rule py-3">
                    <a href={pathOf(locale, section.href, "hash" in section ? section.hash : undefined)}>
                      {common(`sections.${section.name}`)}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </Opening>
        </Sheet>
      </main>
    </div>
  );
}
