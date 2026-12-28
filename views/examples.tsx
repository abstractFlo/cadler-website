import { useTranslations } from "next-intl";
import { Breadcrumbs, ExampleList, NextSteps } from "@/components/page-parts";
import { Lead, Opening, Part, Sheet } from "@/components/sheet";
import { examples } from "@/lib/examples";

export function ExamplesView() {
  const t = useTranslations("examples");
  const common = useTranslations("common");
  return (
    <Sheet>
      <Breadcrumbs trail={[{ href: "/examples", label: common("pages.examples") }]} />
      <Opening stamp={t("stamp", { count: examples.length })} title={t("title")}>
        <Lead>
          <p>{t("lead")}</p>
        </Lead>
      </Opening>

      <Part id="all" title={t("all")}>
        <ExampleList isFirst />
      </Part>

      <Part id="next" title={common("next")}>
        <NextSteps
          links={[
            { href: "/getting-started", label: common("pages.gettingStarted"), note: t("next.gettingStarted") },
            { href: "/3d-printing", label: t("next.printingTitle"), note: t("next.printing") },
          ]}
        />
      </Part>
    </Sheet>
  );
}
