import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { getPathname } from "@/i18n/navigation";
import { bibleRoutes } from "@/lib/bible/paths";
import { cn } from "@/lib/utils";
import { SearchField } from "./search-field";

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
      <SearchField key={defaultValue} label={t("label")} placeholder={t("placeholder")} defaultValue={defaultValue} />
      {scope && <input type="hidden" name="in" value={scope} />}
      <Button type="submit" className="h-12">
        {t("submit")}
      </Button>
    </form>
  );
}
