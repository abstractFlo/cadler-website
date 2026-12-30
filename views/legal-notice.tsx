import { useTranslations } from "next-intl";
import { Opening, Part, Sheet, Terms } from "@/components/sheet";
import { Link } from "@/i18n/navigation";
import { rich } from "@/lib/rich";
import { contactEmail, provider } from "@/lib/site";

export function LegalNoticeView() {
  const t = useTranslations("legalNotice");
  const common = useTranslations("common");
  return (
    <Sheet>
      <Opening stamp={t("stamp")} title={t("title")} />
      <Part id="provider" title={t("provider.title")}>
        <Terms
          items={[
            {
              title: t("provider.name"),
              text: (
                <>
                  {provider.name}
                  <br />
                  {provider.business} (<a href={provider.businessUrl}>flowcreate.de</a>)
                </>
              ),
            },
            {
              title: t("provider.address"),
              text: (
                <address className="not-italic">
                  {provider.street}
                  <br />
                  {provider.city}
                  <br />
                  {t("provider.country")}
                </address>
              ),
            },
            { title: t("provider.email"), text: <a href={`mailto:${contactEmail}`}>{contactEmail}</a> },
            { title: t("provider.contact"), text: <Link href="/contact">{common("pages.contact")}</Link> },
            { title: t("provider.vatId"), text: `${provider.vatId} (§ 27a UStG)` },
          ]}
        />
      </Part>
      <Part id="scope" title={t("scope.title")}>
        <div className="prose">
          <p>{t.rich("scope.text", rich)}</p>
        </div>
      </Part>
      <Part id="responsible" title={t("responsible.title")}>
        <div className="prose">
          <p>{t("responsible.text", { name: provider.name, address: `${provider.street}, ${provider.city}` })}</p>
        </div>
      </Part>
      <Part id="disputes" title={t("disputes.title")}>
        <div className="prose">
          <p>{t("disputes.text")}</p>
        </div>
      </Part>
    </Sheet>
  );
}
