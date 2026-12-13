import { Search } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { getPathname } from "@/i18n/navigation";
import { socialRoutes } from "@/lib/site";
import { cn } from "@/lib/utils";

/**
 * Search box. A plain GET form to the Explore page, so it works without
 * JavaScript.
 */
export function SearchForm({ defaultValue, type, className }: { defaultValue?: string; type?: string; className?: string }) {
  const t = useTranslations("Social.search");
  const locale = useLocale();
  return (
    <form role="search" action={getPathname({ href: socialRoutes.explore, locale })} method="get" className={cn("relative", className)}>
      <label htmlFor={`search-${type ?? "all"}`} className="sr-only">
        {t("label")}
      </label>
      <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-4 size-4.5 -translate-y-1/2 text-slate" />
      <input
        id={`search-${type ?? "all"}`}
        type="search"
        name="q"
        defaultValue={defaultValue}
        maxLength={80}
        placeholder={t("placeholder")}
        className="h-12 w-full rounded-full border border-line bg-white pr-4 pl-11 text-[0.95rem] text-ink shadow-soft outline-none placeholder:text-slate/70 focus-visible:border-blue focus-visible:ring-3 focus-visible:ring-blue/20"
      />
      {type && <input type="hidden" name="type" value={type} />}
    </form>
  );
}
