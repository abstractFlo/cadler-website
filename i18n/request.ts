import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import de from "@/messages/de";
import en from "@/messages/en";
import { routing } from "./routing";

const messages = { de, en };

/** The texts of a request. Its language is set by `setRequestLocale` in each layout and page. */
export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;
  return {
    locale,
    messages: messages[locale],
    timeZone: "UTC",
    // A text that is missing or wrong ends the build instead of reaching the site.
    onError(error) {
      throw error;
    },
  };
});
