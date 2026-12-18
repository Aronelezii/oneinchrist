import { Clock } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { readingMinutes } from "@/lib/content/reading-time";
import type { ContentItem } from "@/lib/content/types";
import { cn } from "@/lib/utils";

/** Publication date and reading time. */
export function ContentMeta({ item, className }: { item: ContentItem; className?: string }) {
  const t = useTranslations("Content");
  const format = useFormatter();
  return (
    <p className={cn("flex flex-wrap items-center gap-x-3 gap-y-1 text-sm", className)}>
      <time dateTime={item.publishedAt}>
        {format.dateTime(new Date(`${item.publishedAt}T00:00:00Z`), { dateStyle: "long", timeZone: "UTC" })}
      </time>
      <span className="inline-flex items-center gap-1.5">
        <Clock aria-hidden="true" className="size-3.5" />
        {t("readingTime", { minutes: readingMinutes(item) })}
      </span>
    </p>
  );
}

/** Marks sample content, so it is never mistaken for a reviewed publication. */
export function SampleBadge({ className }: { className?: string }) {
  const t = useTranslations("Content.sample");
  return (
    <span className={cn("inline-flex rounded-full bg-gold-soft px-2.5 py-1 font-heading text-xs font-bold text-[#6b5118]", className)}>
      {t("badge")}
    </span>
  );
}
