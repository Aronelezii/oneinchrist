import { defineRouting } from "next-intl/routing";
import { activeLocales, defaultLocale } from "./config";

export const routing = defineRouting({
  locales: activeLocales,
  defaultLocale,
  // English lives at "/", other languages at "/<code>/...".
  localePrefix: "as-needed",
});
