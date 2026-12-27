import { useTranslations } from "next-intl";
import { cn } from "@/lib/cn";
import type scriptureMessages from "@/messages/en/scripture.json";

export type VerseName = keyof typeof scriptureMessages;

export type VerseProps = {
  /** Key in the Scripture messages. The default is the verse the platform is named for. */
  name?: VerseName;
  className?: string;
  /** Sets the size of the quotation. */
  textClassName?: string;
  referenceClassName?: string;
};

/** A Bible quotation, in the typeface reserved for Scripture. */
export function Verse({ name = "unity", className, textClassName, referenceClassName }: VerseProps) {
  const t = useTranslations("Scripture");
  return (
    <figure className={className}>
      <blockquote className={cn("font-scripture text-heading-2 font-normal tracking-normal text-balance", textClassName)}>
        {t(`${name}.text`)}
      </blockquote>
      <figcaption className={cn("mt-3 text-body-sm", referenceClassName)}>{t(`${name}.reference`)}</figcaption>
    </figure>
  );
}
