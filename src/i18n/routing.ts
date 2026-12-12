import { defineRouting } from "next-intl/routing";
import { activeLocales, defaultLocale } from "./config";

export const routing = defineRouting({
  locales: activeLocales,
  defaultLocale,
  // The default language lives at "/" and other languages at "/<code>/…".
  localePrefix: "as-needed",
});

export type AppLocale = (typeof routing.locales)[number];
