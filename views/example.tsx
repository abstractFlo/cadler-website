import { useLocale, useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { Breadcrumbs, CodeBlock, NextSteps } from "@/components/page-parts";
import { Lead, Opening, Part, Sheet } from "@/components/sheet";
import { pathsOf } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { exampleRoute, examples, type Example, type ExampleParam } from "@/lib/examples";
import { formatNumber } from "@/lib/format";
import { buildMetadata } from "@/lib/metadata";
import { rich } from "@/lib/rich";

export async function exampleMetadata(locale: Locale, example: Example) {
  const t = await getTranslations({ locale, namespace: "meta.example" });
  const { title, summary } = example.text[locale];
  return buildMetadata(locale, {
    title: t("title", { title }),
    description: t("description", { summary }),
    paths: pathsOf((language) => exampleRoute(example, language)),
  });
}

export function ExampleView({ example }: { example: Example }) {
  const t = useTranslations("examples");
  const common = useTranslations("common");
  const locale = useLocale();
  const text = example.text[locale];
  const rangeOf = ({ value, min, max, step }: ExampleParam) => {
    if (typeof value === "string") return t("parameters.text");
    if (min === undefined || max === undefined) return t("parameters.number");
    const ends = { min: formatNumber(locale, min), max: formatNumber(locale, max) };
    if (step === undefined) return t("parameters.fromTo", ends);
    return t("parameters.fromToStep", { ...ends, step: formatNumber(locale, step) });
  };
  const index = examples.indexOf(example);
  const next = [1, 2].map((offset) => examples[(index + offset) % examples.length]);

  return (
    <Sheet>
      <Breadcrumbs
        trail={[
          { href: "/examples", label: common("pages.examples") },
          { href: exampleRoute(example, locale), label: text.title },
        ]}
      />
      <Opening
        stamp={
          <>
            {t("example")}
            <br />
            {example.file}.cdlr
          </>
        }
        title={text.title}
      >
        <Lead>
          <p>{text.summary}</p>
        </Lead>
        <div className="shot mt-10 max-w-[640px]">
          {/* eslint-disable-next-line @next/next/no-img-element -- static export, pictures are pre-sized */}
          <img
            src={`/examples/${example.file}.webp`}
            alt={t("pictureAlt", { title: text.title })}
            width={480}
            height={320}
          />
        </div>
      </Opening>

      <Part id="code" title={t("code")}>
        <CodeBlock code={example.code} label={`${example.file}.cdlr`} />
        <ol className="grid max-w-[66ch] list-decimal grid-cols-1 gap-2.5 pl-6 marker:font-lettering marker:font-semibold">
          {text.how.map((step) => (
            <li key={step} className="pl-1.5">
              {step}
            </li>
          ))}
        </ol>
      </Part>

      <Part id="parameters" title={t("parameters.title")}>
        {example.params.length > 0 ? (
          <div className="table-scroll">
            <table className="sheet-table">
              <caption>
                {t.rich("parameters.caption", rich)}
              </caption>
              <thead>
                <tr>
                  <th scope="col">{t("parameters.name")}</th>
                  <th scope="col">{t("parameters.inCode")}</th>
                  <th scope="col">{t("parameters.range")}</th>
                </tr>
              </thead>
              <tbody>
                {example.params.map((param) => (
                  <tr key={param.label}>
                    <th scope="row">{param.label}</th>
                    <td className="tabular-nums">{param.value}</td>
                    <td>{rangeOf(param)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="prose">
            <p>{t("parameters.none")}</p>
          </div>
        )}
      </Part>

      <Part id="try" title={t("tries.title")}>
        <div className="table-scroll">
          <table className="sheet-table steps">
            <caption className="sr-only">{t("tries.caption")}</caption>
            <thead>
              <tr>
                <th scope="col">{t("tries.what")}</th>
                <th scope="col">{t("tries.from")}</th>
                <th scope="col">{t("tries.to")}</th>
              </tr>
            </thead>
            <tbody>
              {example.tries.map((change) => (
                <tr key={change.from}>
                  <th scope="row">{change.what[locale]}</th>
                  <td>
                    <code>{change.from}</code>
                  </td>
                  <td data-before={t("tries.to")}>
                    <code>{change.to}</code>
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
            ...next.map((other) => ({
              href: exampleRoute(other, locale),
              label: other.text[locale].title,
              note: other.text[locale].summary,
            })),
            { href: "/examples", label: t("all"), note: t("next.all", { count: examples.length }) },
          ]}
        />
      </Part>
    </Sheet>
  );
}
