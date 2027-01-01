import { useLocale, useTranslations } from "next-intl";
import { Breadcrumbs, CodeBlock, NextSteps } from "@/components/page-parts";
import { Lead, Opening, Part, Sheet, Terms } from "@/components/sheet";
import { rich } from "@/lib/rich";

const steps = ["start", "setUp", "new", "sliders", "print"] as const;

/**
 * One part in three steps; `width` is the name of its slider. cadler's kernel
 * builds each at 40, 80 and 120; check that again after a change.
 */
const lessonsOf = (width: string) =>
  [
    {
      key: "plate",
      code: `const width = param(80, { min: 40, max: 120, label: "${width}" });
const base = sketch(ground);
base.rectangle(0, 0, width, 60);
const plate = extrude(base, 6);`,
    },
    {
      key: "holes",
      code: `const places = sketch(plate.top);
places.grid(places.point(8, 8), 2, 2, width - 16, 44);
hole(places, "M4", { head: "countersunk" });`,
    },
    {
      key: "corners",
      code: `fillet(6, [plate.left, plate.front], [plate.left, plate.back],
  [plate.right, plate.front], [plate.right, plate.back]);`,
    },
  ] as const;

const questions = ["programming", "ai", "account", "browser", "licence"] as const;

export function GettingStartedView() {
  const t = useTranslations("firstSteps");
  const common = useTranslations("common");
  const locale = useLocale();
  const faq = questions.map((key) => ({
    question: t(`faq.${key}.question`),
    answer: t.rich(`faq.${key}.answer`, rich),
    // The same words for search engines, without the link
    text: t.markup(`faq.${key}.answer`, { toRepository: (chunks) => chunks }),
  }));
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage: locale,
    mainEntity: faq.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.text },
    })),
  };
  return (
    <Sheet>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c") }}
      />
      <Breadcrumbs trail={[{ href: "/getting-started", label: common("pages.gettingStarted") }]} />
      <Opening stamp={t("stamp")} title={t("title")}>
        <Lead>
          <p>{t("lead")}</p>
        </Lead>
      </Opening>

      <Part id="steps" title={t("steps.title")}>
        <ol className="border-t-2 border-ink">
          {steps.map((key, index) => (
            <li key={key} className="grid grid-cols-[2.25rem_minmax(0,1fr)] border-b border-rule py-3.5">
              <span className="font-lettering text-[1.25rem] leading-snug font-semibold tabular-nums" aria-hidden="true">
                {index + 1}
              </span>
              <div className="grid max-w-[66ch] gap-1">
                <h3 className="font-lettering text-[1.25rem] leading-snug font-semibold">{t(`steps.${key}.title`)}</h3>
                <p className="text-ink-2">{t.rich(`steps.${key}.text`, rich)}</p>
              </div>
            </li>
          ))}
        </ol>
      </Part>

      <Part id="plate" title={t("lessons.title")}>
        <div className="prose">
          <p>{t("lessons.intro")}</p>
        </div>
        {lessonsOf(t("lessons.widthLabel")).map(({ key, code }) => (
          <div key={key} className="grid grid-cols-1 gap-3">
            <h3 className="font-lettering text-[1.25rem] leading-snug font-semibold">{t(`lessons.${key}.title`)}</h3>
            <p className="max-w-[64ch] text-ink-2">{t.rich(`lessons.${key}.text`, rich)}</p>
            <CodeBlock code={code} label={t("lessons.file")} />
          </div>
        ))}
        <div className="prose">
          <p>{t("lessons.after")}</p>
        </div>
      </Part>

      <Part id="questions" title={t("faq.title")}>
        <Terms items={faq.map((item) => ({ title: item.question, text: item.answer }))} />
      </Part>

      <Part id="next" title={common("next")}>
        <NextSteps
          links={[
            { href: "/ai", label: t("next.aiTitle"), note: t("next.ai") },
            { href: "/openscad-alternative", label: t("next.openscadTitle"), note: t("next.openscad") },
          ]}
        />
      </Part>
    </Sheet>
  );
}
