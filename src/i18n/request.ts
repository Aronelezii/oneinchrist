import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { locale as rootLocale } from "next/root-params";
import { mergeMessages, type Messages } from "./merge-messages";
import { routing } from "./routing";

export default getRequestConfig(async ({ locale: override }) => {
  const candidate = override ?? (await rootLocale());
  const locale = hasLocale(routing.locales, candidate)
    ? candidate
    : routing.defaultLocale;

  // English is complete. Other languages may be partial while they are
  // translated (Albanian and Swedish currently cover sign-in and account
  // creation): anything missing falls back to English.
  const english = (await import("../messages/en.json")).default as Messages;
  const messages =
    locale === routing.defaultLocale
      ? english
      : mergeMessages(english, (await import(`../messages/${locale}.json`)).default as Messages);

  return {
    locale,
    timeZone: "UTC",
    messages,
  };
});
