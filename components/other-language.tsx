import { useLocale, useTranslations } from "next-intl";
import { LanguageSwitch } from "@/components/language-switch";
import { routing } from "@/i18n/routing";
import { allPaths } from "@/lib/pages";

/** The link to this page in the other language: "EN" in the masthead, "English" in the footer. */
export function OtherLanguage({ text, className }: { text: "short" | "name"; className?: string }) {
  const t = useTranslations("common.otherLanguage");
  const locale = useLocale();
  const other = routing.locales.find((candidate) => candidate !== locale)!;
  return (
    <LanguageSwitch
      language={other}
      label={t("label")}
      paths={allPaths.map((paths) => [paths[locale], paths[other]])}
      className={className}
    >
      {t(text)}
    </LanguageSwitch>
  );
}
