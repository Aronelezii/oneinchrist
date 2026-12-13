import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { FeedTab } from "@/lib/social/constants";
import { socialRoutes } from "@/lib/site";
import { cn } from "@/lib/utils";

const hrefs: Record<FeedTab, string> = {
  for_you: socialRoutes.feed,
  following: socialRoutes.following,
  latest: `${socialRoutes.feed}/latest`,
};

/** For you / Following / Latest. Plain links, so each feed has its own URL. */
export function FeedTabs({ current }: { current: FeedTab }) {
  const t = useTranslations("Social.tabs");
  return (
    <nav aria-label={t("label")} className="mb-5">
      <ul className="flex gap-1 rounded-full border border-line bg-white p-1 shadow-soft">
        {(Object.keys(hrefs) as FeedTab[]).map((tab) => (
          <li key={tab} className="flex-1">
            <Link
              href={hrefs[tab]}
              aria-current={tab === current ? "page" : undefined}
              className={cn(
                "flex h-10 items-center justify-center rounded-full font-heading text-sm font-semibold text-slate transition-colors hover:text-navy",
                tab === current && "bg-navy text-white hover:text-white",
              )}
            >
              {t(tab)}
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-2.5 px-2 text-sm text-slate">{t(`${current}Hint`)}</p>
    </nav>
  );
}
