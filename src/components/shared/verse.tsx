import { useTranslations } from "next-intl";
import { cn } from "@/lib/cn";

/** The verse the platform is named for, in the Scripture typeface. */
export function Verse({ className, referenceClassName }: { className?: string; referenceClassName?: string }) {
  const t = useTranslations("Common.verse");
  return (
    <figure className={className}>
      <blockquote className="font-scripture text-heading-2 font-normal tracking-normal text-balance">{t("text")}</blockquote>
      <figcaption className={cn("mt-3 text-body-sm", referenceClassName)}>{t("reference")}</figcaption>
    </figure>
  );
}
