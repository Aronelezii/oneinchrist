import { isValidTimeZone } from "@/lib/validation/auth";

export type TimeZoneOption = { value: string; label: string };

function offsetLabel(zone: string, at: Date) {
  try {
    const part = new Intl.DateTimeFormat("en", { timeZone: zone, timeZoneName: "longOffset" })
      .formatToParts(at)
      .find((p) => p.type === "timeZoneName")?.value;
    return part === "GMT" ? "GMT+00:00" : (part ?? "");
  } catch {
    return "";
  }
}

/**
 * Every IANA time zone this runtime knows, labelled with its current UTC
 * offset. Built on the server so labels match between server and browser.
 * `current` is kept in the list even if it is an alias Intl does not list.
 */
export function timeZoneOptions(current?: string, at = new Date()): TimeZoneOption[] {
  const zones = new Set<string>(["UTC", ...Intl.supportedValuesOf("timeZone")]);
  if (current && isValidTimeZone(current)) zones.add(current);
  return [...zones]
    .map((zone) => ({ value: zone, label: `${zone.replaceAll("_", " ")} (${offsetLabel(zone, at)})` }))
    .sort((a, b) => a.value.localeCompare(b.value));
}

/** The current local time in `zone`, for the hint under the selector. */
export function localTime(zone: string, locale: string, at = new Date()) {
  try {
    return new Intl.DateTimeFormat(locale, { timeZone: zone, hour: "2-digit", minute: "2-digit" }).format(at);
  } catch {
    return "";
  }
}
