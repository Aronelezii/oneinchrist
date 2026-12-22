import { BarChart3, BookOpenCheck, CalendarDays, MessageCircle, Search, SearchX, Share2, UsersRound, type LucideIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { Pagination } from "@/components/bible/pagination";
import { PlannedFeatureGrid } from "@/components/preview/planned-feature-grid";
import { ButtonLink } from "@/components/shared/button-link";
import { Container } from "@/components/shared/container";
import { Eyebrow } from "@/components/shared/eyebrow";
import { Notice } from "@/components/shared/notice";
import { Photo } from "@/components/shared/photo";
import { EmptyState } from "@/components/social/empty-state";
import { Button } from "@/components/ui/button";
import { defaultLocale } from "@/i18n/config";
import { getPathname, Link } from "@/i18n/navigation";
import { searchLimits } from "@/lib/bible/search-text";
import { pageParam } from "@/lib/bible/validation";
import type { plannedGroupFeatures } from "@/lib/plans/groups";
import { planCategoryPath, planRoutes } from "@/lib/plans/paths";
import { browsePlans, getPlanCategories } from "@/lib/plans/repository";
import { cn } from "@/lib/utils";
import { ReadingPlanGrid } from "./plan-card";

/** Search of plans. A plain GET form, so it works without JavaScript. */
export function PlanSearchForm({
  action = planRoutes.home,
  defaultValue,
  className,
}: {
  /** The landing page, or a category to search within. */
  action?: string;
  defaultValue?: string;
  className?: string;
}) {
  const t = useTranslations("Plans.search");
  const locale = useLocale();
  return (
    <form role="search" action={`${getPathname({ href: action, locale })}#browse`} method="get" className={cn("flex gap-2", className)}>
      <div className="relative min-w-0 flex-1">
        <label htmlFor="plan-search" className="sr-only">
          {t("label")}
        </label>
        <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-4 size-4.5 -translate-y-1/2 text-slate" />
        <input
          key={defaultValue}
          id="plan-search"
          type="search"
          name="q"
          defaultValue={defaultValue}
          maxLength={searchLimits.queryMax}
          placeholder={t("label")}
          className="h-12 w-full rounded-full border border-line bg-white pr-4 pl-11 text-[0.95rem] text-ink shadow-soft outline-none placeholder:text-slate focus-visible:border-blue focus-visible:ring-3 focus-visible:ring-blue/20"
        />
      </div>
      <Button type="submit" className="h-12">
        {t("submit")}
      </Button>
    </form>
  );
}

export function ReadingPlansHero() {
  const t = useTranslations("Plans.hero");
  return (
    <section className="overflow-hidden bg-canvas">
      <Container className="grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[1.1fr_1fr] lg:gap-16 lg:py-20">
        <div>
          <Eyebrow>{t("eyebrow")}</Eyebrow>
          <h1 className="mt-5 text-[2.6rem] leading-[1.08] font-extrabold text-navy sm:text-6xl">{t("title")}</h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-slate">{t("description")}</p>
          <PlanSearchForm className="mt-8 max-w-xl" />
          <div className="mt-5 flex flex-wrap gap-x-6">
            <a href="#browse" className="inline-flex min-h-11 items-center font-heading text-sm font-semibold text-blue underline underline-offset-4">
              {t("browse")}
            </a>
            <Link href={planRoutes.dashboard} className="inline-flex min-h-11 items-center font-heading text-sm font-semibold text-blue underline underline-offset-4">
              {t("mine")}
            </Link>
          </div>
        </div>
        <Photo
          id="reader"
          priority
          sizes="(min-width: 1024px) 45vw, 92vw"
          className="aspect-[4/3] rounded-2xl shadow-lift lg:aspect-[5/4]"
        />
      </Container>
    </section>
  );
}

const chip =
  "inline-flex h-11 items-center gap-2 rounded-full border border-line bg-white px-4 font-heading text-sm font-semibold whitespace-nowrap text-navy transition-colors hover:border-navy/30 aria-[current=page]:border-navy aria-[current=page]:bg-navy aria-[current=page]:text-white";

/** All categories. On small screens they scroll sideways, so the plans stay in view. */
export async function ReadingPlanCategories({ current }: { current?: string }) {
  const [t, categories] = await Promise.all([getTranslations("Plans.categories"), getPlanCategories()]);
  return (
    <nav aria-label={t("label")} className="-mx-5 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:mx-0 sm:overflow-visible sm:p-0">
      <ul className="flex gap-2 sm:flex-wrap">
        <li>
          <Link href={`${planRoutes.home}#browse`} aria-current={current ? undefined : "page"} className={chip}>
            {t("all")}
          </Link>
        </li>
        {categories.map((c) => (
          <li key={c.slug}>
            <Link href={planCategoryPath(c.slug)} aria-current={c.slug === current ? "page" : undefined} className={chip}>
              {c.name}
              <span className="font-normal opacity-65">{c.count}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/** Plans matching the search and category in the address, in pages. */
export async function PlanResults({ category, searchParams }: { category?: string; searchParams: SearchParams }) {
  const [t, params] = await Promise.all([getTranslations("Plans"), searchParams]);
  const result = await browsePlans({ q: params.q, category, page: pageParam(params.page) });
  const path = category ? planCategoryPath(category) : planRoutes.home;
  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-x-6">
        <p role="status" className="text-slate">
          {result.q ? t("search.results", { total: result.total, query: result.q }) : t("search.count", { total: result.total })}
        </p>
        {result.q && (
          <Link href={`${path}#browse`} className="inline-flex min-h-11 items-center font-heading text-sm font-semibold text-blue underline underline-offset-4">
            {t("search.clear")}
          </Link>
        )}
      </div>
      {result.total === 0 ? (
        <EmptyState
          icon={SearchX}
          title={t("search.noneTitle")}
          action={
            <ButtonLink href={`${planRoutes.home}#browse`} size="default" variant="outline">
              {t("categories.all")}
            </ButtonLink>
          }
        >
          {t("search.noneText")}
        </EmptyState>
      ) : (
        <>
          <ReadingPlanGrid plans={result.items} />
          <Pagination page={result.page} pages={result.pages} path={path} query={{ q: result.q }} hash="browse" />
        </>
      )}
    </>
  );
}

/** Says that a plan, or a list of them, has not been checked by an editor. */
export function PlanSampleNotice({ subject, className }: { subject: "plan" | "list"; className?: string }) {
  const t = useTranslations("Plans.sample");
  const tCommon = useTranslations("Common");
  const locale = useLocale();
  return (
    <Notice title={t(`${subject}Title`)} className={className}>
      {t(`${subject}Text`)}
      {locale !== defaultLocale && <p className="mt-2">{tCommon("englishOnly")}</p>}
    </Notice>
  );
}

const groupIcons: Record<(typeof plannedGroupFeatures)[number], LucideIcon> = {
  plan: Share2,
  schedule: CalendarDays,
  progress: BookOpenCheck,
  members: UsersRound,
  reflections: MessageCircle,
  statistics: BarChart3,
};

/** Reading together is planned; see lib/plans/groups.ts. */
export function GroupReadingPreview({ features }: { features: typeof plannedGroupFeatures }) {
  const t = useTranslations("Plans.groups");
  const tCommon = useTranslations("Common");
  return (
    <PlannedFeatureGrid
      badge={tCommon("planned")}
      features={features.map((key) => ({
        key,
        icon: groupIcons[key],
        title: t(`items.${key}.title`),
        description: t(`items.${key}.description`),
      }))}
    />
  );
}
