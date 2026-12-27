import { useFormatter, useTranslations } from "next-intl";
import { demoNow } from "../data";

const week = 7 * 24 * 3_600_000;

/** "2 hours ago" for the last week, then the date. */
export function PostTime({ at, local, full = false }: { at: string; local?: boolean; full?: boolean }) {
  const t = useTranslations("CommunityApp.post");
  const format = useFormatter();
  const date = new Date(at);
  const age = demoNow.getTime() - date.getTime();
  const text = local || age < 0 ? t("justNow") : full || age > week ? format.dateTime(date, "short") : format.relativeTime(date, demoNow);
  return <time dateTime={at}>{text}</time>;
}
