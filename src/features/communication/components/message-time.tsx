import { useFormatter, useTranslations } from "next-intl";
import { demoNow } from "@/features/community/data";

const day = 24 * 3_600_000;

/** Whole days between a date and the demo's "now". Messages from this tab count as today. */
function daysAgo(at: string) {
  return Math.max(0, Math.round((Date.parse(demoNow.toISOString().slice(0, 10)) - Date.parse(at.slice(0, 10))) / day));
}

export const isNew = (at: string) => Date.parse(at) > demoNow.getTime();

/** In lists: the time today, then "Yesterday", the weekday, and the date. */
export function ListTime({ at }: { at: string }) {
  const t = useTranslations("Messaging.conversation");
  const format = useFormatter();
  const date = new Date(at);
  const age = daysAgo(at);
  const text = isNew(at)
    ? t("justNow")
    : age === 0
      ? format.dateTime(date, "time")
      : age === 1
        ? t("yesterday")
        : age < 7
          ? format.dateTime(date, { weekday: "short" })
          : format.dateTime(date, { day: "numeric", month: "short" });
  return <time dateTime={at}>{text}</time>;
}

/** Between messages: which day they belong to. */
export function DayLabel({ at }: { at: string }) {
  const t = useTranslations("Messaging.conversation");
  const format = useFormatter();
  const age = daysAgo(at);
  return <time dateTime={at.slice(0, 10)}>{age === 0 ? t("today") : age === 1 ? t("yesterday") : format.dateTime(new Date(at), "long")}</time>;
}

/** Under a message. */
export function ClockTime({ at }: { at: string }) {
  const t = useTranslations("Messaging.conversation");
  const format = useFormatter();
  return <time dateTime={at}>{isNew(at) ? t("justNow") : format.dateTime(new Date(at), "time")}</time>;
}

export function DateText({ at }: { at: string }) {
  const format = useFormatter();
  return <time dateTime={at}>{format.dateTime(new Date(at), "short")}</time>;
}
