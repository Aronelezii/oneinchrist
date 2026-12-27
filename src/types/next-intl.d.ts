import type { AppLocale } from "@/i18n/config";
import type { formats } from "@/i18n/formats";
import type messages from "@/messages/en";

declare module "next-intl" {
  interface AppConfig {
    Locale: AppLocale;
    Messages: typeof messages;
    Formats: typeof formats;
  }
}
