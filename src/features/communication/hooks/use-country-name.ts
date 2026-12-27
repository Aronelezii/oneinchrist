"use client";

import { useLocale } from "next-intl";
import type { Member } from "@/features/community/types/community";

/** The member's country in the reader's language. */
export function useCountryName({ country }: Member) {
  const locale = useLocale();
  return new Intl.DisplayNames(locale, { type: "region" }).of(country) ?? country;
}
