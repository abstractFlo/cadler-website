import { useLocale, useTranslations } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { Code } from "@/components/code";
import { Film } from "@/components/film";
import { ComparisonTable, MeasurementTable } from "@/components/measurements";
import { type Choice, Picker } from "@/components/picker";
import { CodeBlock } from "@/components/page-parts";
import { Part, Sheet, Terms } from "@/components/sheet";
import { pathOf } from "@/i18n/navigation";
import { formatMs } from "@/lib/format";
import { rangeOf } from "@/lib/measurements";
import { ogImageOf } from "@/lib/og-image";
import { getRelease } from "@/lib/release/latest";
import { rich } from "@/lib/rich";
import { site, siteUrl, webAppUrl } from "@/lib/site";

export function HomeView() {
  const t = useTranslations("home");
  const locale = useLocale();
  return (
    <>
      <StructuredData />
      <Sheet>
        <HomeOpening />

        <Part id="code" title={t("code.title")} wide={<Views />}>
          <div className="grid grid-cols-1 content-start gap-x-12 gap-y-8 min-[1100px]:grid-cols-[minmax(0,1fr)_minmax(0,1.75fr)]">
            <div className="prose">
              <p>{t("code.text")}</p>
              <p>{t.rich("code.sliders", rich)}</p>
            </div>
            <CodeBlock label={t("code.label")} code={housing} />
          </div>
        </Part>

        <Part id="why" title={t("why.title")}>
          <Terms
            items={(["oneText", "readable", "noGuessing", "exact", "fast", "local"] as const).map((key) => ({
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
                <Figure number={4}>{t("codeAndMouse.film.caption")}</Figure>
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
              <Code code={builtByAi} />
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
      </Sheet>
    </>
  );
}

/** The top of the home page: what cadler is, and cadler itself with a part and its code. */
function HomeOpening() {
  const t = useTranslations("home.opening");
  const common = useTranslations("common");
  return (
    <section aria-labelledby="page-title" className="home-opening sheet-field">
      <h1 id="page-title">{t("title")}</h1>
      <div className="lead">
        <p>{t("lead")}</p>
        <a className="button" href={webAppUrl}>
          {common("webApp.open")}
        </a>
        <p className="note">{t("preview")}</p>
      </div>
      <figure>
        <picture className="shot">
          {/* On phones only the part: the whole window would be too small to read. */}
          <source media="(max-width: 600px)" srcSet="/pictures/volume-control-part.webp" width={760} height={740} />
          <img src="/pictures/volume-control.webp" alt={t("alt")} width={1600} height={1000} fetchPriority="high" />
        </picture>
        <figcaption className="figure-caption">
          <span>
            <Figure number={1}>{t("caption")}</Figure>
          </span>
        </figcaption>
      </figure>
    </section>
  );
}

/** The first lines of the part in the opening, as in its picture. cadler's kernel builds them; check that again after a change. */
const housing = `const width = param(96, { min: 80, max: 140, label: "Width" });
const depth = param(64, { min: 56, max: 90, label: "Depth" });
const height = param(26, { min: 20, max: 40, label: "Height" });
const wall = 2.4;

const outline = sketch(ground);
const frame = outline.rectangle(0, 0, width, depth);
outline.fillet(10, frame);
const housing = extrude(outline, height);
const tray = shell(wall, [housing.top]);`;

/** The same part taken apart and cut open. */
function Views() {
  const t = useTranslations("home.code");
  return (
    <div className="columns-two">
      {(["exploded", "section"] as const).map((view, index) => (
        <figure key={view}>
          <div className="shot">
            {/* eslint-disable-next-line @next/next/no-img-element -- pictures are pre-sized */}
            <img
              src={`/pictures/${view}-view.webp`}
              alt={t(`${view}.alt`)}
              width={1000}
              height={700}
              loading="lazy"
              decoding="async"
            />
          </div>
          <figcaption className="figure-caption">
            <span>
              <Figure number={index + 2}>
                <b>{t(`${view}.title`)}.</b>
                {t(`${view}.text`)}
              </Figure>
            </span>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

/** What search engines read: the site and the app, in the language of the page. */
async function StructuredData() {
  const t = await getTranslations("home.structuredData");
  const meta = await getTranslations("meta.home");
  const locale = await getLocale();
  const url = `${siteUrl}${pathOf(locale, "/")}`;
  const image = await ogImageOf(locale);
  const release = await getRelease();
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
        operatingSystem: `Windows, macOS, Linux, ${t("browser")}`,
        softwareVersion: release.version,
        isAccessibleForFree: true,
        license: ["https://opensource.org/license/mit", "https://www.apache.org/licenses/LICENSE-2.0"],
        image: `${siteUrl}${image.url}`,
        featureList: (["code", "mouse", "kernel", "threads", "files"] as const).map((key) => t(key)),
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
    caption: <Figure number={index + 5}>{t(`${key}.caption`)}</Figure>,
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
                <code className="text-[0.8125rem]">
                  <Code code={code} />
                </code>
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
