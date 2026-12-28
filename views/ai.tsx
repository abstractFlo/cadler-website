import { useTranslations } from "next-intl";
import { Breadcrumbs, CodeBlock, NextSteps } from "@/components/page-parts";
import { Lead, Opening, Part, Sheet, Terms } from "@/components/sheet";
import { rich } from "@/lib/rich";

/** cadler's kernel builds this code; check that again after a change. */
const soapDish = `const length = param(100, { min: 80, max: 130, label: "Length" });
const base = sketch(ground);
const frame = base.rectangle(0, 0, length, 70);
base.fillet(12, frame);
const dish = extrude(base, 18);
const tray = shell(2.4, [dish.top]);

const drain = sketch(tray.floor);
drain.grid(drain.circle(length / 2 - 25, 25, 8), 3, 2, 25, 20);
extrude(drain, { cut: through });`;

export function AiView() {
  const t = useTranslations("ai");
  const common = useTranslations("common");
  return (
    <Sheet>
      <Breadcrumbs trail={[{ href: "/ai", label: common("pages.ai") }]} />
      <Opening stamp={t("stamp")} title={t("title")}>
        <Lead>
          <p>{t("lead")}</p>
        </Lead>
      </Opening>

      {/* Until the desktop app can be downloaded, this page says what is planned. */}
      <Part id="today" title={t("today.title")}>
        <div className="prose">
          <p>{t.rich("today.text", rich)}</p>
          <p>{t("today.plan")}</p>
        </div>
      </Part>

      <Part id="connect" title={t("connect.title")}>
        <Terms
          items={(["choose", "go", "other"] as const).map((key) => ({
            title: t(`connect.${key}.title`),
            text: t.rich(`connect.${key}.text`, rich),
          }))}
        />
      </Part>

      <Part id="example" title={t("example.title")}>
        <div className="prose">
          <p>{t("example.prompt")}</p>
        </div>
        <CodeBlock code={soapDish} label={t("example.code")} />
        <div className="prose">
          <p>{t("example.after")}</p>
        </div>
      </Part>

      <Part id="tools" title={t("tools.title")}>
        <div className="prose">
          <p>{t("tools.intro")}</p>
        </div>
        <Terms
          items={[
            { title: <code>read_part</code>, text: t("tools.read") },
            { title: <code>build_part</code>, text: t("tools.build") },
          ]}
        />
      </Part>

      <Part id="control" title={t("control.title")}>
        <Terms
          items={(["undo", "unseen", "whole", "sandbox"] as const).map((key) => ({
            title: t(`control.${key}.title`),
            text: t.rich(`control.${key}.text`, rich),
          }))}
        />
      </Part>

      <Part id="without" title={t("without.title")}>
        <div className="prose">
          <p>{t("without.text")}</p>
          <p className="quiet">{t.rich("without.origin", rich)}</p>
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
