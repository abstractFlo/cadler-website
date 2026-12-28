import { setRequestLocale } from "next-intl/server";
import type { ComponentType } from "react";
import type { Locale } from "@/i18n/routing";
import { pageMetadata } from "@/lib/metadata";
import type { PageName } from "@/lib/pages";

/** What a page.tsx exports: a view in one language, and its metadata. */
export function staticPage(locale: Locale, name: PageName, View: ComponentType) {
  return {
    generateMetadata: () => pageMetadata(locale, name),
    Page: function Page() {
      setRequestLocale(locale);
      return <View />;
    },
  };
}
