import { useLocale, useTranslations } from "next-intl";
import { Breadcrumbs, CodeBlock, NextSteps } from "@/components/page-parts";
import { Lead, Opening, Part, Sheet, Terms } from "@/components/sheet";
import { comparisonDate, comparisonRows, inLanguage } from "@/lib/comparison";
import { formatDate } from "@/lib/format";
import { release } from "@/lib/release";
import { rich } from "@/lib/rich";

/** cadler (column 0) and OpenSCAD (column 2) from the comparison table. */
const rows = comparisonRows.map((row) => ({ label: row.label, cadler: row.cells[0], openscad: row.cells[2] }));
const better = rows.filter((row) => row.cadler[1] === "good" && row.openscad[1] !== "good");
const worse = rows.filter((row) => row.openscad[1] === "good" && row.cadler[1] !== "good");

/** The same plate twice. cadler's kernel builds the second; check that again after a change. */
const openScadPlate = `width = 80; // [40:120]

difference() {
  cube([width, 60, 6]);
  for (i = [0:3])
    translate([10 + i * 20, 30, -1])
      cylinder(d = 5, h = 8, $fn = 48);
}`;
const cadlerPlate = `const width = param(80, { min: 40, max: 120 });
const base = sketch(ground);
base.rectangle(0, 0, width, 60);
const plate = extrude(base, 6);

const pattern = sketch(plate.top);
for (let i = 0; i < 4; i++) pattern.circle(10 + i * 20, 30, 5);
extrude(pattern, { cut: through });`;

export function OpenScadView() {
  const t = useTranslations("openscad");
  const common = useTranslations("common");
  const locale = useLocale();
  return (
    <Sheet>
      <Breadcrumbs trail={[{ href: "/openscad-alternative", label: common("pages.openscad") }]} />
      <Opening stamp={t("stamp")} title={t("title")}>
        <Lead>
          <p>{t("lead")}</p>
        </Lead>
      </Opening>

      <Part
        id="code"
        title={t("code.title")}
        wide={
          <figure>
            <div className="grid min-w-0 grid-cols-1 gap-5 min-[960px]:grid-cols-2 min-[960px]:items-start">
              <CodeBlock code={openScadPlate} label="OpenSCAD" />
              <CodeBlock code={cadlerPlate} label="cadler" />
            </div>
            <figcaption className="figure-caption">
              <span>
                <b>{common("figure", { number: 1 })}</b>
                {t("code.caption")}
              </span>
            </figcaption>
          </figure>
        }
      >
        <div className="prose">
          <p>{t.rich("code.text", rich)}</p>
        </div>
      </Part>

      <Part id="same" title={t("same.title")}>
        <Terms
          items={(["code", "sliders", "local"] as const).map((key) => ({
            title: t(`same.${key}.title`),
            text: t.rich(`same.${key}.text`, rich),
          }))}
        />
      </Part>

      <Part id="different" title={t("different.title")}>
        <Terms
          items={(["exact", "step", "mouse", "sketches", "javascript"] as const).map((key) => ({
            title: t(`different.${key}.title`),
            text: t.rich(`different.${key}.text`, rich),
          }))}
        />
      </Part>

      <Part id="ahead" title={t("ahead.title")}>
        <Terms
          items={(["maturity", "download", "spread"] as const).map((key) => ({
            title: t(`ahead.${key}.title`),
            text: t.rich(`ahead.${key}.text`, rich),
          }))}
        />
        <div className="prose">
          <p className="quiet">{t("ahead.note")}</p>
        </div>
      </Part>

      <Part id="table" title={t("table.title")}>
        <div className="table-scroll">
          <table className="sheet-table">
            <caption>
              {t("table.caption", {
                version: release.version,
                date: formatDate(locale, comparisonDate),
                better: better.length,
                worse: worse.length,
              })}
            </caption>
            <thead>
              <tr>
                <th scope="col">
                  <span className="sr-only">{t("table.feature")}</span>
                </th>
                <th scope="col">cadler</th>
                <th scope="col">OpenSCAD</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={inLanguage(row.label, locale)}>
                  <th scope="row">{inLanguage(row.label, locale)}</th>
                  <td className={better.includes(row) ? "font-semibold text-ink!" : undefined}>
                    {inLanguage(row.cadler[0], locale)}
                  </td>
                  <td className={worse.includes(row) ? "font-semibold text-ink!" : undefined}>
                    {inLanguage(row.openscad[0], locale)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Part>

      <Part id="next" title={common("next")}>
        <NextSteps
          links={[
            { href: "/", hash: "comparison", label: t("next.comparisonTitle"), note: t("next.comparison") },
            { href: "/examples", label: t("next.examplesTitle"), note: t("next.examples") },
            { href: "/getting-started", label: common("pages.gettingStarted"), note: t("next.gettingStarted") },
          ]}
        />
      </Part>
    </Sheet>
  );
}
