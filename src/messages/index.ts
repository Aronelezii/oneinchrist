import type { AppLocale } from "@/i18n/config";
import { mergeMessages, type MessageTree } from "@/i18n/merge-messages";
import en from "./en";

/** One loader per translated language. English is the source and the fallback. */
export const translations: Partial<Record<AppLocale, () => Promise<{ default: MessageTree }>>> = {
  // sq: () => import("./sq"),
};

export async function loadMessages(locale: AppLocale): Promise<typeof en> {
  const load = translations[locale];
  if (!load) return en;
  return mergeMessages(en, (await load()).default) as typeof en;
}
