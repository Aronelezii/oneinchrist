import { useLocale, useTranslations } from "next-intl";
import { quotedTranslation } from "@/lib/scripture-quotes";
import { cn } from "@/lib/utils";

export type VerseKey =
  | "john3_16"
  | "romans3_23"
  | "romans6_23"
  | "romans5_8"
  | "ephesians2_8_9"
  | "john14_6"
  | "matthew11_28"
  | "corinthians15_3_4"
  | "romans10_9"
  | "galatians3_28"
  | "psalm119_105"
  | "hebrews10_24_25"
  | "luke19_10"
  | "john1_9"
  | "corinthians5_17";

type ScriptureQuoteProps = {
  verse: VerseKey;
  tone?: "dark" | "light";
  size?: "md" | "lg";
  className?: string;
};

/**
 * Displays a verified Scripture passage with its reference and translation.
 * Verse texts live in the translation files (namespace `Scripture`) and must
 * be copied exactly from the cited translation.
 */
export function ScriptureQuote({
  verse,
  tone = "dark",
  size = "md",
  className,
}: ScriptureQuoteProps) {
  const t = useTranslations("Scripture");
  const tCommon = useTranslations("Common");
  const quoted = quotedTranslation[useLocale()];

  return (
    <figure className={cn("relative", className)}>
      <blockquote
        lang={quoted.language}
        className={cn(
          "font-serif leading-relaxed text-pretty italic",
          size === "lg" ? "text-xl sm:text-2xl lg:text-[1.7rem]" : "text-lg sm:text-xl",
          tone === "dark" ? "text-navy" : "text-white",
        )}
      >
        <p>{t(`${verse}.text`)}</p>
      </blockquote>
      <figcaption
        className={cn(
          "mt-4 flex items-center gap-3 font-heading text-sm font-semibold",
          tone === "dark" ? "text-blue" : "text-gold",
        )}
      >
        <span aria-hidden="true" className="h-px w-8 bg-gold" />
        <cite className="not-italic">
          {t(`${verse}.reference`)}{" "}
          <abbr
            title={quoted.name}
            className={cn("font-medium no-underline", tone === "dark" ? "text-slate" : "text-white/60")}
          >
            ({tCommon("translationAbbr")})
          </abbr>
        </cite>
      </figcaption>
    </figure>
  );
}
