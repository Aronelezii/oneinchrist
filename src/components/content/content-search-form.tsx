import { Search } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { getPathname } from "@/i18n/navigation";
import { searchLimits } from "@/lib/bible/search-text";
import { contentRoutes } from "@/lib/content/paths";
import type { ContentKind } from "@/lib/content/types";
import { cn } from "@/lib/utils";

/** Search of devotionals and articles. A plain GET form, so it works without JavaScript. */
export function ContentSearchForm({
  kind,
  category,
  defaultValue,
  className,
}: {
  kind?: ContentKind;
  category?: string;
  defaultValue?: string;
  className?: string;
}) {
  const t = useTranslations("Content.search");
  const locale = useLocale();
  return (
    <form role="search" action={getPathname({ href: contentRoutes.search, locale })} method="get" className={cn("flex gap-2", className)}>
      <div className="relative min-w-0 flex-1">
        <label htmlFor="content-search" className="sr-only">
          {t(`label.${kind ?? "all"}`)}
        </label>
        <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-4 size-4.5 -translate-y-1/2 text-slate" />
        <input
          key={defaultValue}
          id="content-search"
          type="search"
          name="q"
          defaultValue={defaultValue}
          maxLength={searchLimits.queryMax}
          placeholder={t(`label.${kind ?? "all"}`)}
          className="h-12 w-full rounded-full border border-line bg-white pr-4 pl-11 text-[0.95rem] text-ink shadow-soft outline-none placeholder:text-slate focus-visible:border-blue focus-visible:ring-3 focus-visible:ring-blue/20"
        />
      </div>
      {kind && <input type="hidden" name="type" value={kind} />}
      {category && <input type="hidden" name="category" value={category} />}
      <Button type="submit" className="h-12">
        {t("submit")}
      </Button>
    </form>
  );
}
