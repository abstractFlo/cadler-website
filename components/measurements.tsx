import { useLocale, useTranslations } from "next-intl";
import type { CSSProperties } from "react";
import {
  comparisonDate,
  comparisonRows,
  comparisonSources,
  comparisonTools,
  inLanguage,
  type Rating,
} from "@/lib/comparison";
import { formatDate, formatMs } from "@/lib/format";
import { measuredCommits, measuredName, measuredOn, measuredParts, measuringMachine } from "@/lib/measurements";
import { release } from "@/lib/release";
import { contactEmail } from "@/lib/site";

/** The scale the times are drawn on, in milliseconds. */
const scale = { end: 1000, marks: [0, 250, 500, 750, 1000] };
const onScale = (ms: number) => `${((ms / scale.end) * 100).toFixed(1)}%`;

/** Every measured change of every part as a dimension line, all on one scale, and how it was measured. */
export function MeasurementTable() {
  const t = useTranslations("measurements");
  const locale = useLocale();
  return (
    <>
      <table className="sheet-table times">
        <caption className="sr-only">{t("caption")}</caption>
        <thead>
          <tr>
            <th scope="col">{t("part")}</th>
            <th scope="col">{t("change")}</th>
            <th scope="col" className="scale">
              <span className="sr-only">{t("line")}</span>
              {scale.marks.map((mark) => (
                <i key={mark} aria-hidden="true" style={{ "--at": onScale(mark) } as CSSProperties}>
                  {mark === scale.end ? `${mark} ms` : mark}
                </i>
              ))}
            </th>
            <th scope="col" className="time">
              {t("time")}
            </th>
          </tr>
        </thead>
        {measuredParts.map((part) => (
          <tbody key={part.name}>
            {part.changes.map((change, index) => (
              <tr key={change.name}>
                {index === 0 && (
                  <th scope="rowgroup" rowSpan={part.changes.length}>
                    {measuredName(locale, part.name)}
                  </th>
                )}
                <td className="change">{measuredName(locale, change.name)}</td>
                <td className="scale">
                  <span className="length" style={{ width: onScale(change.ms) }} />
                </td>
                <td className="time">{formatMs(locale, change.ms)}</td>
              </tr>
            ))}
          </tbody>
        ))}
      </table>
      <p className="note mt-4">
        {t.rich("note", {
          machine: measuringMachine,
          date: () => <time dateTime={measuredOn}>{formatDate(locale, measuredOn)}</time>,
          commits: () => measuredCommits.map((commit) => <code key={commit}>{commit}</code>),
        })}
      </p>
    </>
  );
}

/** Feature comparison with other code-CAD tools: marks first, words second. */
export function ComparisonTable() {
  const t = useTranslations("comparison");
  const locale = useLocale();
  return (
    <>
      <div className="table-scroll" tabIndex={0} role="region" aria-label={t("table")}>
        <table className="sheet-table comparison">
          <caption className="sr-only">{t("caption")}</caption>
          <thead>
            <tr>
              <th scope="col">
                <span className="sr-only">{t("feature")}</span>
              </th>
              {comparisonTools.map((tool) => (
                <th key={tool} scope="col">
                  {tool}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {comparisonRows.map((row) => (
              <tr key={inLanguage(row.label, locale)}>
                <th scope="row">{inLanguage(row.label, locale)}</th>
                {row.cells.map(([text, rating], index) => (
                  <td key={comparisonTools[index]}>
                    <span>
                      <Mark rating={rating} />
                      <span>
                        {inLanguage(text, locale)}
                        {rating !== "neutral" && <span className="sr-only"> ({t(`ratings.${rating}`)})</span>}
                      </span>
                    </span>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="mt-[18px] flex flex-wrap gap-x-6 gap-y-1.5 text-s text-ink-2" aria-label={t("legend")}>
        {(["good", "partial", "none"] as const).map((rating) => (
          <li key={rating} className="flex items-baseline gap-2.5">
            <Mark rating={rating} />
            {t(`ratings.${rating}`)}
          </li>
        ))}
      </ul>
      <div className="mt-3 grid gap-3">
        <p className="note">
          {t.rich("note", {
            version: release.version,
            date: formatDate(locale, comparisonDate),
            mail: () => <a href={`mailto:${contactEmail}`}>{contactEmail}</a>,
          })}
        </p>
        <p className="note">
          {t("sources")}:{" "}
          {comparisonSources.map((source, index) => (
            <span key={source.tool}>
              {index > 0 && ". "}
              {source.tool}:{" "}
              {source.links.map((link, position) => (
                <span key={link.url}>
                  {position > 0 && ", "}
                  <a href={link.url} rel="noopener">
                    {inLanguage(link.label, locale)}
                  </a>
                </span>
              ))}
            </span>
          ))}
          .
        </p>
      </div>
    </>
  );
}

function Mark({ rating }: { rating: Rating }) {
  if (rating === "neutral") return <span className="rating" aria-hidden="true" />;
  return (
    <svg viewBox="0 0 10 10" className={`rating ${rating}`} aria-hidden="true" focusable="false">
      <circle cx="5" cy="5" r="4.1" />
      {rating === "partial" && <path d="M5 .9a4.1 4.1 0 0 0 0 8.2z" />}
    </svg>
  );
}
