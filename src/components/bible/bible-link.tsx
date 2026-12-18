"use client";

import { useLocale, useTranslations } from "next-intl";
import { useEffect, type ComponentProps } from "react";
import { Link } from "@/i18n/navigation";
import type { BookId } from "@/lib/bible/books";
import { savePreferencesAction } from "@/lib/bible/actions";
import { getLanguageName } from "@/lib/bible/languages";
import { passagePath } from "@/lib/bible/reference";
import type { ReaderPreferences } from "@/lib/bible/constants";
import { activeTranslations, plannedTranslationLanguages } from "@/lib/bible/translations";
import { storePreferences, useReaderPreferences } from "./preferences";

/** Link to a book or chapter in the reader's preferred translation. */
export function BibleLink({
  book,
  chapter,
  ...props
}: Omit<ComponentProps<typeof Link>, "href"> & { book: BookId; chapter?: number }) {
  const { translation } = useReaderPreferences();
  return <Link href={passagePath(translation, book, chapter)} {...props} />;
}

/** Choose the translation used when opening books, grouped by language. */
export function TranslationSelect({
  id,
  signedIn,
  saved,
}: {
  id: string;
  signedIn: boolean;
  /** The member's saved preferences; they win over this browser's. */
  saved: ReaderPreferences | null;
}) {
  const t = useTranslations("BibleReader.bar");
  const locale = useLocale();
  const preferences = useReaderPreferences();
  const languages = [...new Set(activeTranslations.map((item) => item.languageCode))];
  useEffect(() => {
    if (saved) storePreferences(saved);
  }, [saved]);
  return (
    <select
      id={id}
      aria-label={t("translation")}
      value={preferences.translation}
      onChange={(event) => {
        const next = { ...preferences, translation: event.target.value };
        storePreferences(next);
        if (signedIn) void savePreferencesAction(next).catch(() => undefined);
      }}
      className="h-11 w-full rounded-xl border border-input bg-white px-4 text-[0.95rem] text-ink outline-none focus-visible:border-blue focus-visible:ring-3 focus-visible:ring-blue/20"
    >
      {languages.map((code) => (
        <optgroup key={code} label={getLanguageName(code, locale)}>
          {activeTranslations
            .filter((item) => item.languageCode === code)
            .map((item) => (
              <option key={item.id} value={item.id}>
                {item.name} ({item.abbreviation})
              </option>
            ))}
        </optgroup>
      ))}
      {plannedTranslationLanguages
        .filter((code) => !languages.includes(code))
        .map((code) => (
          <option key={code} disabled>
            {t("planned", { language: getLanguageName(code, locale) })}
          </option>
        ))}
    </select>
  );
}
