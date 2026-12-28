import { useLocale, useTranslations } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { Film } from "@/components/film";
import { ComparisonTable, MeasurementTable } from "@/components/measurements";
import { ExampleList } from "@/components/page-parts";
import { type Choice, Picker } from "@/components/picker";
import { Actions, Part, Sheet, Terms } from "@/components/sheet";
import { StageOpening } from "@/components/stage/stage";
import { Link, pathOf } from "@/i18n/navigation";
import { examples } from "@/lib/examples";
import { formatMs } from "@/lib/format";
import { rangeOf } from "@/lib/measurements";
import { ogImageOf } from "@/lib/og-image";
import { release } from "@/lib/release";
import { rich } from "@/lib/rich";
import { site, siteUrl } from "@/lib/site";

export function HomeView() {
  const t = useTranslations("home");
  const locale = useLocale();
  return (
    <>
      <StructuredData />
      <StageOpening />

      <Sheet>
        <Part id="why" title={t("why.title")}>
          <Terms
            items={(["oneText", "readable", "noGuessing", "fast", "local"] as const).map((key) => ({
              title: t(`why.${key}.title`),
              text: t.rich(`why.${key}.text`, {
                ...rich,
                time: formatMs(locale, rangeOf("Gehäuse mit 735 Flächen").to),
              }),
            }))}
          />
        </Part>

        <Part
          id="code-and-mouse"
          title={t("codeAndMouse.title")}
          wide={
            <div className="grid grid-cols-1 gap-10 min-[1360px]:grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)] min-[1360px]:items-start">
              <Film
                name="by-mouse"
                label={t("codeAndMouse.film.label")}
                actions={{
                  play: t("codeAndMouse.film.play"),
                  pause: t("codeAndMouse.film.pause"),
                  resume: t("codeAndMouse.film.resume"),
                  again: t("codeAndMouse.film.again"),
                }}
              >
                <Figure number={1}>{t("codeAndMouse.film.caption")}</Figure>
              </Film>
              <SameSteps />
            </div>
          }
        >
          <div className="prose">
            <p>{t("codeAndMouse.text")}</p>
          </div>
        </Part>

        <Part id="features" title={t("features.title")} wide={<Pictures />}>
          <Terms
            items={(["sketches", "bodies", "variants"] as const).map((key) => ({
              title: t(`features.${key}.title`),
              text: t(`features.${key}.text`),
            }))}
          />
        </Part>

        <Part id="measurements" title={t("measurements.title")} wide={<MeasurementTable />}>
          <div className="prose">
            <p>{t("measurements.text")}</p>
          </div>
        </Part>

        <Part id="comparison" title={t("comparison.title")} wide={<ComparisonTable />}>
          <div className="prose">
            <p>{t.rich("comparison.text", rich)}</p>
          </div>
        </Part>

        <Part id="examples" title={t("examples.title")}>
          <div className="prose">
            <p>{t("examples.text", { count: examples.length })}</p>
          </div>
          <ExampleList />
        </Part>

        <Part id="ai" title={t("ai.title")}>
          <div className="columns-two">
            <div className="prose">
              <p>{t.rich("ai.text", rich)}</p>
              <p className="quiet">{t.rich("ai.note", rich)}</p>
            </div>
            <pre
              tabIndex={0}
              className="overflow-x-auto border-2 border-ink px-[26px] py-[22px] font-mono text-[0.9375rem] leading-[1.8]"
            >
              <span className="mb-3.5 block border-b border-rule pb-3.5 font-semibold whitespace-normal">
                {t("ai.prompt")}
              </span>
              {builtByAi}
            </pre>
          </div>
        </Part>

        <Part id="formats" title={t("formats.title")}>
          <Formats />
        </Part>

        <Part id="origin" title={t("origin.title")}>
          <div className="columns-two">
            <div className="prose">
              <p>{t("origin.text1")}</p>
              <p>{t("origin.text2")}</p>
              <p>{t.rich("origin.text3", rich)}</p>
            </div>
            <figure className="grid content-start gap-4">
              <blockquote className="prose">
                <p>{t("origin.quote1")}</p>
                <p>{t("origin.quote2")}</p>
              </blockquote>
              <figcaption className="grid font-lettering leading-snug">
                <span className="font-semibold">{t("origin.author")}</span>
                <span className="font-medium text-ink-2">{t("origin.withClaude")}</span>
              </figcaption>
            </figure>
          </div>
        </Part>

        <Part id="limits" title={t("limits.title")}>
          <Terms
            items={(["printCheck", "estimates", "profiles", "chat", "strength"] as const).map((key) => ({
              title: t(`limits.${key}.title`),
              text: t(`limits.${key}.text`),
            }))}
          />
        </Part>

        <Part id="get-started" title={t("getStarted.title")}>
          <div className="columns-two">
            <div>
              <p>{t("getStarted.text1")}</p>
              <Actions>
                <Link className="button" href="/getting-started">
                  {t("getStarted.button")}
                </Link>
              </Actions>
            </div>
            <div className="prose">
              {/* TODO: link the repository and its readme once it is public. */}
              <p>{t.rich("getStarted.text2", rich)}</p>
              <p className="quiet">{t("getStarted.licence")}</p>
            </div>
          </div>
        </Part>
      </Sheet>
    </>
  );
}

/** What search engines read: the site and the app, in the language of the page. */
async function StructuredData() {
  const t = await getTranslations("home.structuredData");
  const meta = await getTranslations("meta.home");
  const locale = await getLocale();
  const url = `${siteUrl}${pathOf(locale, "/")}`;
  const image = await ogImageOf(locale);
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebSite", "@id": `${url}#website`, name: site.name, url, inLanguage: locale },
      {
        "@type": "SoftwareApplication",
        name: site.name,
        url,
        description: meta("description"),
        inLanguage: ["de", "en"],
        applicationCategory: "DesignApplication",
        applicationSubCategory: "CAD",
        operatingSystem: `Windows, Linux, ${t("browser")}`,
        softwareVersion: release.version,
        isAccessibleForFree: true,
        license: ["https://opensource.org/license/mit", "https://www.apache.org/licenses/LICENSE-2.0"],
        image: `${siteUrl}${image.url}`,
        featureList: (["code", "mouse", "kernel", "threads", "files", "ai"] as const).map((key) => t(key)),
        offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
      },
    ],
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

/** The caption of a figure with its number, "Abb. 1". */
function Figure({ number, children }: { number: number; children: ReactNode }) {
  const t = useTranslations("common");
  return (
    <>
      <b>{t("figure", { number })}</b>
      {children}
    </>
  );
}

/** cadler's kernel builds this code; check that again after a change. */
const builtByAi = `build_part
  const foot = sketch(ground);
  foot.polygon(0, 0, 6, 70);
  const holder = extrude(foot,
    { add: 90, twist: 45 });
  shell(2.4, [holder.top]);`;

const pictures = [
  { key: "threads", file: "threaded-screw", size: [1600, 1000] },
  { key: "shapes", file: "twisted-vase", size: [1600, 1000] },
  { key: "themes", file: "theme-blueprint", size: [1200, 750] },
] as const;

function Pictures() {
  const t = useTranslations("home.features.pictures");
  const choices = pictures.map(({ key, file, size }, index): Choice => ({
    name: t(`${key}.name`),
    file,
    size: [...size],
    alt: t(`${key}.alt`),
    caption: <Figure number={index + 2}>{t(`${key}.caption`)}</Figure>,
  }));
  return <Picker choices={choices} />;
}

const tasks = [
  { key: "slider", code: "param(80, { min: 40, max: 120 })" },
  { key: "extrude", code: "extrude(base, 6)" },
  { key: "fillet", code: "fillet(2, [plate.top, plate.front])" },
  { key: "shell", code: "shell(2, [box.top])" },
  { key: "hole", code: 'hole(places, "M4")' },
  { key: "thread", code: 'thread(post.round, "M8")' },
] as const;

function SameSteps() {
  const t = useTranslations("home.codeAndMouse");
  return (
    <div className="table-scroll">
      <table className="sheet-table steps">
        <caption className="sr-only">{t("table")}</caption>
        <thead>
          <tr>
            <th scope="col">{t("task")}</th>
            <th scope="col">{t("inCode")}</th>
            <th scope="col">{t("byMouse")}</th>
          </tr>
        </thead>
        <tbody>
          {tasks.map(({ key, code }) => (
            <tr key={key}>
              <th scope="row">{t(`tasks.${key}.task`)}</th>
              <td>
                <code className="text-[0.8125rem]">{code}</code>
              </td>
              <td>{t(`tasks.${key}.mouse`)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const formats = [
  { name: "3MF", direction: "out", note: "3mf" },
  { name: "STL", direction: "out", note: "stl" },
  { name: "STEP", direction: "both", note: "step" },
  { name: "SVG, DXF", direction: "in", note: "drawings" },
  { name: ".cdlr", direction: "own", note: "cdlr" },
] as const;

function Formats() {
  const t = useTranslations("home.formats");
  return (
    <div className="table-scroll">
      <table className="sheet-table steps">
        <caption className="sr-only">{t("table")}</caption>
        <thead>
          <tr>
            <th scope="col">{t("format")}</th>
            <th scope="col">{t("direction")}</th>
            <th scope="col">{t("note")}</th>
          </tr>
        </thead>
        <tbody>
          {formats.map(({ name, direction, note }) => (
            <tr key={name}>
              <th scope="row" className="whitespace-nowrap">
                {name}
              </th>
              <td className="whitespace-nowrap">{t(direction)}</td>
              <td>{t.rich(note, rich)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
