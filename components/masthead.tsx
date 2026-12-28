import { useLocale, useTranslations } from "next-intl";
import { LogoLink } from "@/components/logo-link";
import { Menu } from "@/components/menu";
import { OtherLanguage } from "@/components/other-language";
import { Link, pathOf } from "@/i18n/navigation";
import { mainSections } from "@/lib/pages";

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
      </ul>
    </nav>
  );
  return (
    <header className="masthead">
      <LogoLink href={pathOf(locale, "/")} hint={t("toHome")} />
      {navigation}
      <OtherLanguage text="short" className="language" />
      <Menu label={t("menu")}>{navigation}</Menu>
    </header>
  );
}
