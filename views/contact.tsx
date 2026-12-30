import { useTranslations } from "next-intl";
import { ContactForm } from "@/components/contact-form";
import { Breadcrumbs } from "@/components/page-parts";
import { Lead, Opening, Part, Sheet } from "@/components/sheet";
import { Link } from "@/i18n/navigation";
import { contactEmail } from "@/lib/site";

export function ContactView() {
  const t = useTranslations("contact");
  const common = useTranslations("common");
  const mail = () => <a href={`mailto:${contactEmail}`}>{contactEmail}</a>;
  return (
    <Sheet>
      <Breadcrumbs trail={[{ href: "/contact", label: common("pages.contact") }]} />
      <Opening stamp={t("stamp")} title={t("title")}>
        <Lead>
          <p>{t.rich("lead", { mail })}</p>
        </Lead>
      </Opening>
      <Part id="form" title={t("form.title")}>
        <ContactForm
          words={{
            email: t("form.email"),
            message: t("form.message"),
            honeypot: t("form.honeypot"),
            send: t("form.send"),
            sending: t("form.sending"),
            sent: t("form.sent"),
            problems: {
              emailMissing: t("form.problems.emailMissing"),
              emailInvalid: t("form.problems.emailInvalid"),
              messageMissing: t("form.problems.messageMissing"),
              messageTooLong: t("form.problems.messageTooLong"),
            },
          }}
          failures={{ failed: t.rich("form.failed", { mail }), tooOften: t("form.tooOften") }}
        />
        <p className="mt-6 text-s text-ink-2">
          {t.rich("form.privacy", { toPrivacy: (children) => <Link href="/privacy" hash="email">{children}</Link> })}
        </p>
      </Part>
    </Sheet>
  );
}
