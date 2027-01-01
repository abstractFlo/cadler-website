import { useTranslations } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { Logo } from "@/components/logo";
import { OtherLanguage } from "@/components/other-language";
import { Link } from "@/i18n/navigation";
import { formatDate } from "@/lib/format";
import { footerPages } from "@/lib/pages";
import { getRelease } from "@/lib/release/latest";
import { repositoryUrl, site } from "@/lib/site";

/**
 * The footer: the lower end of the sheet, with the title block of a technical
 * drawing. Its cells are separated by a 1px gap over the ink background, so the
 * grid lines stay right at every column count.
 */
export function TitleBlock() {
  const t = useTranslations("common");
  return (
    <footer aria-label={t("footer.label")} className="sheet-end">
      <nav aria-label={t("footer.allPages")} className="border-t border-rule px-[var(--inset)] py-[26px]">
        <ul className="flex flex-wrap gap-x-7 gap-y-1.5 font-lettering font-medium">
          {footerPages.map((page) => (
            <li key={page.name}>
              <Link href={page.href} className="text-ink-2 no-underline hover:text-ink hover:underline">
                {t(`pages.${page.name}`)}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <dl className="title-block">
        <div className="name">
          <dt>{t("footer.name")}</dt>
          <dd>
            <Logo />
            {site.name}
          </dd>
        </div>
        <ReleaseCells />
        <Cell label={t("footer.licence")}>{t("footer.licenceValue")}</Cell>
        <Cell label={t("footer.source")}>
          <a href={repositoryUrl}>GitHub</a>
        </Cell>
        <Cell label={t("footer.scale")}>1 : 1</Cell>
        <Cell label={t("footer.units")}>{t("footer.unitsValue")}</Cell>
        <Cell label={t("footer.orientation")}>{t("footer.orientationValue")}</Cell>
        <Cell label={t("footer.kernel")}>SMLib, Rust</Cell>
        <Cell label={t("footer.sheet")}>1 / 1</Cell>
        <Cell label={t("footer.language")}>
          {t("footer.languageValue")}, <OtherLanguage text="name" />
        </Cell>
        <Cell label={t("footer.legal")} className="law">
          <Link href="/legal-notice">{t("pages.legalNotice")}</Link> {t("footer.and")}{" "}
          <Link href="/privacy">{t("pages.privacy")}</Link>
        </Cell>
      </dl>
    </footer>
  );
}

/** The version of cadler and the day it came out. */
async function ReleaseCells() {
  const { version, date } = await getRelease();
  const t = await getTranslations("common.footer");
  const locale = await getLocale();
  return (
    <>
      <Cell label={t("version")}>{version}</Cell>
      <Cell label={t("date")}>
        <time dateTime={date}>{formatDate(locale, date)}</time>
      </Cell>
    </>
  );
}

function Cell({ label, className, children }: { label: string; className?: string; children: ReactNode }) {
  return (
    <div className={className}>
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}
