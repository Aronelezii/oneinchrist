import type { AppLocale } from "@/i18n/routing";

/**
 * The Bible translation behind the short quotations in `messages/*.json`
 * (`Scripture`), per interface language. Albanian pages quote the English text
 * until there is an Albanian translation the site may publish.
 */
export const quotedTranslation: Record<AppLocale, { name: string; language: string }> = {
  en: { name: "World English Bible", language: "en" },
  sq: { name: "World English Bible", language: "en" },
  sv: { name: "Bibeln, 1917 års översättning", language: "sv" },
};
