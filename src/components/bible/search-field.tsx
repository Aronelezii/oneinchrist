"use client";

import { BookOpen, Search } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId, useState } from "react";
import { useRouter } from "@/i18n/navigation";
import { getBook } from "@/lib/bible/books";
import { bookLabel, referenceLabel } from "@/lib/bible/labels";
import { passagePath, type Reference } from "@/lib/bible/reference";
import { searchLimits } from "@/lib/bible/search-text";
import { suggestPassages } from "@/lib/bible/suggest";
import { getDefaultTranslation, getTranslation } from "@/lib/bible/translations";
import { fromReference } from "@/lib/bible/versification";
import { cn } from "@/lib/utils";
import { useReaderPreferences } from "./preferences";

/**
 * The search input, with books and passages suggested while typing. Enter
 * still submits the form around it unless a suggestion is highlighted.
 */
export function SearchField({
  label,
  placeholder,
  defaultValue = "",
}: {
  label: string;
  placeholder: string;
  defaultValue?: string;
}) {
  const t = useTranslations("BibleReader.suggestions");
  const tBooks = useTranslations("BibleBooks");
  const router = useRouter();
  const id = useId();
  const preferences = useReaderPreferences();
  const [value, setValue] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);

  const suggestions = open ? suggestPassages(value, (book) => bookLabel(tBooks, book)) : [];
  const expanded = suggestions.length > 0;

  function go({ book, chapter, verse }: Reference) {
    const translation = getTranslation(preferences.translation) ?? getDefaultTranslation();
    const at = chapter && verse ? fromReference(translation.versification, book, { chapter, verse }) : { chapter, verse: null };
    setOpen(false);
    router.push(passagePath(translation.id, book, at.chapter, at.verse));
  }

  function onKeyDown(event: React.KeyboardEvent) {
    if (!expanded || event.nativeEvent.isComposing) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const step = event.key === "ArrowDown" ? 1 : -1;
      // -1 is the input itself, so the arrows pass through it.
      setActive((current) => ((current + 1 + step + suggestions.length + 1) % (suggestions.length + 1)) - 1);
    } else if (event.key === "Enter" && suggestions[active]) {
      event.preventDefault();
      go(suggestions[active]);
    } else if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
    }
  }

  return (
    <div className="relative min-w-0 flex-1">
      <label htmlFor="bible-search" className="sr-only">
        {label}
      </label>
      <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-4 size-4.5 -translate-y-1/2 text-slate" />
      <input
        id="bible-search"
        type="search"
        name="q"
        value={value}
        onChange={(event) => {
          setValue(event.target.value);
          setActive(-1);
          setOpen(true);
        }}
        onKeyDown={onKeyDown}
        onBlur={() => setOpen(false)}
        maxLength={searchLimits.queryMax}
        placeholder={placeholder}
        autoComplete="off"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={expanded}
        aria-controls={`${id}-list`}
        aria-activedescendant={expanded && active >= 0 ? `${id}-${active}` : undefined}
        className="h-12 w-full rounded-full border border-line bg-white pr-4 pl-11 text-[0.95rem] text-ink shadow-soft outline-none placeholder:text-slate focus-visible:border-blue focus-visible:ring-3 focus-visible:ring-blue/20"
      />
      <ul
        id={`${id}-list`}
        role="listbox"
        aria-label={t("label")}
        hidden={!expanded}
        className="absolute inset-x-0 top-full z-20 mt-2 overflow-hidden rounded-2xl border border-line bg-white py-2 shadow-soft"
      >
        {suggestions.map((item, i) => (
          <li
            key={`${item.book}.${item.chapter ?? ""}`}
            id={`${id}-${i}`}
            role="option"
            aria-selected={i === active}
            // Keep focus in the input, so the click arrives before the list closes.
            onMouseDown={(event) => event.preventDefault()}
            onMouseMove={() => setActive(i)}
            onClick={() => go(item)}
            className={cn("flex min-h-11 cursor-pointer items-center gap-3 px-4 py-2", i === active && "bg-canvas")}
          >
            <BookOpen aria-hidden="true" className="size-4.5 shrink-0 text-blue" />
            <span className="min-w-0 flex-1 truncate font-heading font-semibold text-navy">
              {referenceLabel(tBooks, item.book, item.chapter, item.verse, item.endVerse)}
            </span>
            <span className="shrink-0 text-sm text-slate">
              {item.chapter ? t("passage") : t("chapters", { count: getBook(item.book).chapters })}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
