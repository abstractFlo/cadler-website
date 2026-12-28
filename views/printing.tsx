import { useLocale, useTranslations } from "next-intl";
import { Breadcrumbs, CodeBlock, NextSteps } from "@/components/page-parts";
import { Lead, Opening, Part, Sheet, Terms } from "@/components/sheet";
import { formatNumber } from "@/lib/format";
import { rich } from "@/lib/rich";

/** cadler's kernel builds this code; check that again after a change. */
const printedThread = `const ring = sketch(ground);
ring.circle(0, 0, 40);
const neck = extrude(ring, 14);
thread(neck.round, 40, { pitch: 4, profile: "print", play: 0.3 });`;

/** The levels of the export dialog, with the largest deviation in mm. */
const levels = [
  { key: "small", deviation: 0.03 },
  { key: "fine", deviation: 0.01 },
  { key: "finest", deviation: 0.005 },
] as const;

export function PrintingView() {
  const t = useTranslations("printing");
  const common = useTranslations("common");
  const locale = useLocale();
  return (
    <Sheet>
      <Breadcrumbs trail={[{ href: "/3d-printing", label: common("pages.printing") }]} />
      <Opening stamp={t("stamp")} title={t("title")}>
        <Lead>
          <p>{t.rich("lead", rich)}</p>
        </Lead>
      </Opening>

      <Part id="files" title={t("files.title")}>
        <div className="prose">
          <p>{t("files.text")}</p>
        </div>
        <div className="table-scroll">
          <table className="sheet-table">
            <caption>{t("files.caption")}</caption>
            <thead>
              <tr>
                <th scope="col">{t("files.level")}</th>
                <th scope="col">{t("files.deviation")}</th>
                <th scope="col">{t("files.purpose")}</th>
              </tr>
            </thead>
            <tbody>
              {levels.map(({ key, deviation }) => (
                <tr key={key}>
                  <th scope="row">{t(`files.${key}.name`)}</th>
                  <td>{t("files.atMost", { value: formatNumber(locale, deviation, { maximumFractionDigits: 3 }) })}</td>
                  <td>{t(`files.${key}.purpose`)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Part>

      <Part id="slicer" title={t("slicer.title")}>
        {/* Until the desktop app can be downloaded, this says what is planned. */}
        <div className="prose">
          <p>{t("slicer.plan")}</p>
        </div>
        <Terms
          items={(["found", "window", "colours"] as const).map((key) => ({
            title: t(`slicer.${key}.title`),
            text: t.rich(`slicer.${key}.text`, rich),
          }))}
        />
      </Part>

      <Part id="threads" title={t("threads.title")}>
        <CodeBlock code={printedThread} label={t("threads.code")} />
        <Terms
          items={(["printed", "play", "screws"] as const).map((key) => ({
            title: t(`threads.${key}.title`),
            text: t.rich(`threads.${key}.text`, rich),
          }))}
        />
      </Part>

      <Part id="rules" title={t("rules.title")}>
        <div className="prose">
          <p>{t("rules.intro")}</p>
        </div>
        <Terms
          items={(["overhangs", "bottomEdges", "play", "walls", "horizontalHoles"] as const).map((key) => ({
            title: t(`rules.${key}.title`),
            text: t.rich(`rules.${key}.text`, rich),
          }))}
        />
      </Part>

      <Part id="variants" title={t("variants.title")}>
        <div className="prose">
          <p>{t("variants.text")}</p>
        </div>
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
