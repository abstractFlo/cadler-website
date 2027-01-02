import { useTranslations } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import { Breadcrumbs, NextSteps } from "@/components/page-parts";
import { ReleaseText } from "@/components/release-text";
import { Lead, Opening, Part, Sheet, Terms } from "@/components/sheet";
import { formatDate } from "@/lib/format";
import { getRelease, getReleases } from "@/lib/release/latest";
import type { Changes, Topic } from "@/lib/release/notes";
import { rich } from "@/lib/rich";
import { nightlyUrl, releaseUrl } from "@/lib/site";

/** What is new in cadler: its nightly build, its newest releases, and what was there before them. */
export function ChangelogView() {
  const t = useTranslations("changelog");
  const common = useTranslations("common");
  return (
    <Sheet>
      <Breadcrumbs trail={[{ href: "/changelog", label: common("pages.changelog") }]} />
      <Opening stamp={<ReleaseStamp />} title={t("title")}>
        <Lead>
          <p>{t.rich("lead", rich)}</p>
        </Lead>
      </Opening>

      <NightlyBuild />
      <NewestReleases />

      {/* The app before this one: first commit 2026-10-17, last one 2026-12-11. */}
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

/** What is built but not released yet. Nothing where there is no build since the newest release. */
async function NightlyBuild() {
  const { nightly } = await getReleases();
  if (!nightly) return null;
  const t = await getTranslations("changelog.nightly");
  return (
    <Part id="nightly" title={t("title")}>
      <Day date={nightly.date} />
      <div className="prose">
        <p>{nightly.changes.highlights.length > 0 ? t("text") : t("nothingNew")}</p>
      </div>
      <ChangesByTopic {...nightly.changes} />
      <p>
        <a href={nightlyUrl}>{t("download")}</a>
      </p>
    </Part>
  );
}

async function NewestReleases() {
  const { releases } = await getReleases();
  const t = await getTranslations("changelog");
  return releases.map(({ version, date, summary, changes }) => (
    <Part key={version} id={`version-${version.replaceAll(".", "-")}`} title={`cadler ${version}`}>
      <Day date={date} />
      {summary && (
        <div className="prose">
          <p>
            <ReleaseText>{summary}</ReleaseText>
          </p>
        </div>
      )}
      <ChangesByTopic {...changes} />
      <p>
        <a href={releaseUrl(version)}>{t("onGitHub", { version })}</a>
      </p>
    </Part>
  ));
}

async function Day({ date }: { date: string }) {
  const locale = await getLocale();
  return (
    <p className="font-lettering font-medium text-ink-2">
      <time dateTime={date}>{formatDate(locale, date)}</time>
    </p>
  );
}

/** The highlights, and under them all other changes to unfold. */
async function ChangesByTopic({ highlights, more }: Changes) {
  const t = await getTranslations("changelog");
  const count = more.reduce((sum, { changes }) => sum + changes.length, 0);
  return (
    <>
      <Topics topics={highlights} />
      {count > 0 && (
        <details className="more">
          <summary>{t("more", { count })}</summary>
          <Topics topics={more} />
        </details>
      )}
    </>
  );
}

/** The topics on the left and their changes on the right, or the changes alone where a text has no topics. */
function Topics({ topics }: { topics: Topic[] }) {
  const plain = topics.filter(({ title }) => title === null).flatMap(({ changes }) => changes);
  const titled = topics.flatMap(({ title, changes }) => (title === null ? [] : [{ title, changes }]));
  return (
    <>
      {plain.length > 0 && (
        <ul className="border-t-2 border-ink">
          {plain.map((change) => (
            <li key={change} className="border-b border-rule py-3 text-ink-2">
              <ReleaseText>{change}</ReleaseText>
            </li>
          ))}
        </ul>
      )}
      {titled.length > 0 && (
        <Terms
          items={titled.map(({ title, changes }) => ({
            title: <ReleaseText>{title}</ReleaseText>,
            text: (
              <ul className="grid gap-2">
                {changes.map((change) => (
                  <li key={change}>
                    <ReleaseText>{change}</ReleaseText>
                  </li>
                ))}
              </ul>
            ),
          }))}
        />
      )}
    </>
  );
}
