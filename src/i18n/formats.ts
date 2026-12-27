import type { Formats } from "next-intl";

/** Named formats, so dates and numbers look the same everywhere in a language. */
export const formats = {
  dateTime: {
    short: { day: "numeric", month: "short", year: "numeric" },
    long: { weekday: "long", day: "numeric", month: "long", year: "numeric" },
    time: { hour: "numeric", minute: "2-digit" },
  },
  number: {
    compact: { notation: "compact", maximumFractionDigits: 1 },
    percent: { style: "percent", maximumFractionDigits: 0 },
  },
} satisfies Formats;
