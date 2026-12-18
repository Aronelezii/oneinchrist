import { Search } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { getPathname } from "@/i18n/navigation";
import { bibleRoutes } from "@/lib/bible/paths";
import { searchLimits } from "@/lib/bible/search-text";
import { cn } from "@/lib/utils";

/** Scripture search box. A plain GET form, so it works without JavaScript. */
export function BibleSearchForm({
  defaultValue,
  scope,
  className,
}: {
  defaultValue?: string;
  scope?: "old" | "new";
  className?: string;
}) {
  const t = useTranslations("Bible.search");
  const locale = useLocale();
  return (
    <form
      role="search"
      action={getPathname({ href: bibleRoutes.search, locale })}
      method="get"
      className={cn("flex gap-2", className)}
    >
      <div className="relative min-w-0 flex-1">
        <label htmlFor="bible-search" className="sr-only">
          {t("label")}
        </label>
        <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-4 size-4.5 -translate-y-1/2 text-slate" />
        <input
          id="bible-search"
          type="search"
          name="q"
          defaultValue={defaultValue}
          maxLength={searchLimits.queryMax}
          placeholder={t("placeholder")}
          className="h-12 w-full rounded-full border border-line bg-white pr-4 pl-11 text-[0.95rem] text-ink shadow-soft outline-none placeholder:text-slate focus-visible:border-blue focus-visible:ring-3 focus-visible:ring-blue/20"
        />
      </div>
      {scope && <input type="hidden" name="in" value={scope} />}
      <Button type="submit" className="h-12">
        {t("submit")}
      </Button>
    </form>
  );
}
