import type { Locale as SiteLocale } from "@/i18n/routing";
import type { Messages as SiteMessages } from "@/messages";

declare module "next-intl" {
  interface AppConfig {
    Locale: SiteLocale;
    Messages: SiteMessages;
  }
}
