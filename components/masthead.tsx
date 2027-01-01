import { useLocale, useTranslations } from "next-intl";
import { Floating } from "@/components/floating";
import { LogoLink } from "@/components/logo-link";
import { Menu } from "@/components/menu";
import { OtherLanguage } from "@/components/other-language";
import { Link, pathOf } from "@/i18n/navigation";
import { mainSections } from "@/lib/pages";
import { repositoryUrl, webAppUrl } from "@/lib/site";

export function Masthead() {
  const t = useTranslations("common");
  const locale = useLocale();
  // Only one of the two is there at a time, see .masthead in globals.css.
  const navigation = (
    <nav aria-label={t("mainNavigation")}>
      <ul>
        {mainSections.map((section) => (
          <li key={section.name}>
            <Link href={section.href} hash={"hash" in section ? section.hash : undefined}>
              {t(`sections.${section.name}`)}
            </Link>
          </li>
        ))}
        <li>
          <a href={webAppUrl} className="web-app">
            {t("webApp.name")}
          </a>
        </li>
      </ul>
    </nav>
  );
  return (
    <Floating>
      <LogoLink href={pathOf(locale, "/")} hint={t("toHome")} />
      {navigation}
      <a href={repositoryUrl} className="repository">
        GitHub
      </a>
      <OtherLanguage text="short" className="language" />
      <Menu label={t("menu")}>{navigation}</Menu>
    </Floating>
  );
}
