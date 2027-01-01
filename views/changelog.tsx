import { useLocale, useTranslations } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import { Breadcrumbs, NextSteps } from "@/components/page-parts";
import { Lead, Opening, Part, Sheet } from "@/components/sheet";
import { Link, pathsOf } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { changelogPages, changelogRoute } from "@/lib/changelog";
import { formatDate } from "@/lib/format";
import { buildMetadata } from "@/lib/metadata";
import { getRelease } from "@/lib/release/latest";
import { rich } from "@/lib/rich";

/** The metadata of the pages from 2 on; the first one has its own texts, like every page. */
export async function changelogMetadata(locale: Locale, page: number) {
  const t = await getTranslations({ locale, namespace: "meta.changelogPage" });
  return buildMetadata(locale, {
    title: t("title", { page }),
    description: t("description", { page, count: changelogPages.length }),
    paths: pathsOf(() => changelogRoute(page)),
  });
}

/** One page of the changelog, counted from 1. The last one ends with the groundwork. */
export function ChangelogView({ page = 1 }: { page?: number }) {
  const t = useTranslations("changelog");
  const common = useTranslations("common");
  const locale = useLocale();
  const count = changelogPages.length;
  return (
    <Sheet>
      <Breadcrumbs
        trail={[
          { href: "/changelog", label: common("pages.changelog") },
          ...(page > 1 ? [{ href: changelogRoute(page), label: t("pagination.page", { page }) }] : []),
        ]}
      />
      <Opening
        stamp={<ReleaseStamp />}
        title={page > 1 ? t("titlePage", { page }) : t("title")}
      >
        <Lead>
          <p>{t.rich("lead", rich)}</p>
        </Lead>
      </Opening>

      {changelogPages[page - 1].map((day) => (
        <Part key={day.date} id={`day-${day.date}`} title={day.text[locale].title}>
          <p className="font-lettering font-medium text-ink-2">
            <time dateTime={day.date}>{formatDate(locale, day.date)}</time>
          </p>
          <ul className="border-t-2 border-ink">
            {day.text[locale].entries.map((entry) => (
              <li key={entry} className="border-b border-rule py-3 text-ink-2">
                {entry}
              </li>
            ))}
          </ul>
        </Part>
      ))}

      {/* The app before this one: first commit 2026-10-17, last one 2026-12-11. */}
      {page === count && (
        <Part id="groundwork" title={t("groundwork.title")}>
          <p className="font-lettering font-medium text-ink-2">
            {t.rich("groundwork.time", {
              from: (month) => <time dateTime="2026-10">{month}</time>,
              to: (month) => <time dateTime="2026-12">{month}</time>,
            })}
          </p>
          <div className="prose">
            <p>{t("groundwork.text")}</p>
          </div>
          <ul className="border-t-2 border-ink">
            {(["analysis", "kernel", "mouse", "ai", "browser"] as const).map((key) => (
              <li key={key} className="border-b border-rule py-3 text-ink-2">
                {t.rich(`groundwork.${key}`, rich)}
              </li>
            ))}
          </ul>
        </Part>
      )}

      {count > 1 && <Pagination page={page} count={count} />}

      <Part id="next" title={common("next")}>
        <NextSteps
          links={[
            { href: "/getting-started", label: common("pages.gettingStarted"), note: t("next.gettingStarted") },
          ]}
        />
      </Part>
    </Sheet>
  );
}

/** The newest version of cadler and the day it came out. */
async function ReleaseStamp() {
  const { version, date } = await getRelease();
  const t = await getTranslations("changelog");
  const locale = await getLocale();
  return (
    <>
      {t("stamp", { version })}
      <br />
      {formatDate(locale, date)}
    </>
  );
}

/** The way to the other pages, across the sheet between two parts. */
function Pagination({ page, count }: { page: number; count: number }) {
  const t = useTranslations("changelog.pagination");
  return (
    <nav aria-label={t("label")} className="pagination">
      {page > 1 && (
        <Link href={changelogRoute(page - 1)} rel="prev">
          {t("newer")}
        </Link>
      )}
      <ol>
        {changelogPages.map((_, index) => {
          const number = index + 1;
          return (
            <li key={number}>
              <Link
                href={changelogRoute(number)}
                aria-label={t("page", { page: number })}
                aria-current={number === page ? "page" : undefined}
              >
                {number}
              </Link>
            </li>
          );
        })}
      </ol>
      {page < count && (
        <Link href={changelogRoute(page + 1)} rel="next">
          {t("older")}
        </Link>
      )}
    </nav>
  );
}
