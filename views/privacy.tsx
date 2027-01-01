import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { Breadcrumbs } from "@/components/page-parts";
import { Opening, Part, Sheet } from "@/components/sheet";
import { rich } from "@/lib/rich";
import { contactEmail, hosting, provider } from "@/lib/site";

/** The sections after the address, each with its paragraphs, in the order of the page. */
const sections = [
  { key: "hosting", texts: ["server", "logs", "purpose"] },
  { key: "webApp", texts: ["storage", "purpose", "report", "github"] },
  { key: "desktopApp", texts: ["update"] },
  { key: "email", texts: ["text", "form"] },
  { key: "links", texts: ["text"] },
  { key: "rights", texts: ["text", "complaint"] },
] as const;

export function PrivacyView() {
  const t = useTranslations("privacy");
  const common = useTranslations("common");
  const mail = <a href={`mailto:${contactEmail}`}>{contactEmail}</a>;
  const values = {
    ...rich,
    host: hosting.name,
    hostAddress: hosting.address,
    logLimit: hosting.logLimit,
    mail: () => mail,
    toHost: (children: ReactNode) => <a href={hosting.privacyUrl}>{children}</a>,
    toAuthority: (children: ReactNode) => <a href="https://www.lda.bayern.de">{children}</a>,
  };
  return (
    <Sheet>
      <Breadcrumbs trail={[{ href: "/privacy", label: common("pages.privacy") }]} />
      <Opening stamp={t("stamp")} title={t("title")} />

      <Part id="summary" title={t("summary.title")}>
        <div className="prose">
          <p>{t("summary.text")}</p>
        </div>
      </Part>

      <Part id="responsible" title={t("responsible.title")}>
        <div className="prose">
          <p>
            {provider.name}, {provider.business}
            <br />
            {provider.street}, {provider.city}
            <br />
            {t("responsible.email")} {mail}
          </p>
        </div>
      </Part>

      {sections.map(({ key, texts }) => (
        <Part key={key} id={key} title={t(`${key}.title`)}>
          <div className="prose">
            {texts.map((text) => (
              // Every section has its own texts, which this pairing cannot tell the types.
              <p key={text}>{t.rich(`${key}.${text}` as "email.text", values)}</p>
            ))}
          </div>
        </Part>
      ))}
    </Sheet>
  );
}
