"use client";

import { Minus, Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { preferenceRange, readingThemes, type ReaderPreferences } from "@/lib/bible/constants";

const spacingKeys = ["tight", "normal", "wide"] as const;
const widthKeys = ["narrow", "normal", "wide"] as const;

const groupClass = "flex rounded-full border border-(--reader-line) p-1";
const optionClass =
  "flex h-9 flex-1 cursor-pointer items-center justify-center rounded-full px-3 font-heading text-sm font-semibold whitespace-nowrap text-(--reader-muted) transition-colors has-checked:bg-(--reader-strong) has-checked:text-(--reader-bg) has-focus-visible:ring-3 has-focus-visible:ring-(--reader-accent)/50";
const stepClass =
  "flex size-11 items-center justify-center rounded-full border border-(--reader-line) text-(--reader-strong) transition-colors hover:bg-(--reader-panel) disabled:opacity-40";

function Options<T extends string | number>({
  name,
  legend,
  value,
  options,
  onChange,
}: {
  name: string;
  legend: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 font-heading text-sm font-bold text-(--reader-strong)">{legend}</legend>
      <div className={groupClass}>
        {options.map((option) => (
          <label key={option.value} className={optionClass}>
            <input
              type="radio"
              name={name}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              className="sr-only"
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Text size, spacing, width and theme. Changes show at once. */
export function ReaderSettings({
  id,
  preferences,
  onChange,
  savedToAccount,
}: {
  id: string;
  preferences: ReaderPreferences;
  onChange: (next: ReaderPreferences) => void;
  savedToAccount: boolean;
}) {
  const t = useTranslations("BibleReader.settings");
  const { min, max } = preferenceRange.fontSize;
  const set = (change: Partial<ReaderPreferences>) => onChange({ ...preferences, ...change });

  return (
    <div id={id} className="border-t border-(--reader-line) bg-(--reader-bg) px-4 py-5 sm:px-6">
      <div className="mx-auto grid max-w-4xl gap-5 sm:grid-cols-2">
        <div role="group" aria-label={t("fontSize")}>
          <p aria-hidden="true" className="mb-2 font-heading text-sm font-bold text-(--reader-strong)">
            {t("fontSize")}
          </p>
          <div className="flex items-center gap-3">
            <button
              type="button"
              className={stepClass}
              aria-label={t("smaller")}
              disabled={preferences.fontSize <= min}
              onClick={() => set({ fontSize: preferences.fontSize - 1 })}
            >
              <Minus aria-hidden="true" className="size-4" />
            </button>
            <span aria-live="polite" className="min-w-12 text-center font-heading text-sm font-semibold tabular-nums">
              {preferences.fontSize + 1} / {max + 1}
            </span>
            <button
              type="button"
              className={stepClass}
              aria-label={t("larger")}
              disabled={preferences.fontSize >= max}
              onClick={() => set({ fontSize: preferences.fontSize + 1 })}
            >
              <Plus aria-hidden="true" className="size-4" />
            </button>
          </div>
        </div>
        <Options
          name={`${id}-theme`}
          legend={t("theme")}
          value={preferences.theme}
          options={readingThemes.map((value) => ({ value, label: t(`themes.${value}`) }))}
          onChange={(theme) => set({ theme })}
        />
        <Options
          name={`${id}-spacing`}
          legend={t("lineSpacing")}
          value={preferences.lineSpacing}
          options={spacingKeys.map((key, value) => ({ value, label: t(`spacings.${key}`) }))}
          onChange={(lineSpacing) => set({ lineSpacing })}
        />
        <Options
          name={`${id}-width`}
          legend={t("width")}
          value={preferences.width}
          options={widthKeys.map((key, value) => ({ value, label: t(`widths.${key}`) }))}
          onChange={(width) => set({ width })}
        />
      </div>
      <p className="mx-auto mt-4 max-w-4xl text-sm text-(--reader-muted)">
        {t(savedToAccount ? "savedAccount" : "savedDevice")}
      </p>
    </div>
  );
}
