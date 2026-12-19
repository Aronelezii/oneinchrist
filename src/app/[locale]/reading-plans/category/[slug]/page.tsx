import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PlanResults, PlanSampleNotice, PlanSearchForm, ReadingPlanCategories } from "@/components/plans/plans-landing";
import { Container } from "@/components/shared/container";
import { FeedSkeleton } from "@/components/social/feed-skeleton";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { parseSearch } from "@/lib/bible/search-text";
import { buildContentMetadata } from "@/lib/metadata";
import { planCategoryPath, planRoutes } from "@/lib/plans/paths";
import { getPlanCategories, getPlanCategory, getPlansIn } from "@/lib/plans/repository";

type Props = PageProps<"/[locale]/reading-plans/category/[slug]">;

export const generateStaticParams = async () => (await getPlanCategories()).map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const category = await getPlanCategory(slug);
  if (!category) return {};
  return buildContentMetadata({
    locale: locale as AppLocale,
    href: planCategoryPath(slug),
    title: category.name,
    description: category.description,
    index: (await getPlansIn(slug)).some((p) => p.status === "published"),
  });
}

async function SearchBox({ slug, searchParams }: { slug: string; searchParams: Props["searchParams"] }) {
  const { q } = await searchParams;
  return <PlanSearchForm action={planCategoryPath(slug)} defaultValue={parseSearch(q).text} className="max-w-xl" />;
}

export default async function PlanCategoryPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const [t, category] = await Promise.all([getTranslations("Plans"), getPlanCategory(slug)]);
  if (!category) notFound();
  return (
    <div className="bg-canvas pb-20">
      <header className="border-b border-line bg-white">
        <Container className="py-12 sm:py-16">
          <Link href={planRoutes.home} className="font-heading text-sm font-semibold text-blue hover:underline">
            {t("name")}
          </Link>
          <h1 className="mt-3 text-4xl font-extrabold text-navy sm:text-5xl">{category.name}</h1>
          <p className="mt-4 mb-8 max-w-2xl text-lg leading-8 text-slate">{category.description}</p>
          <ReadingPlanCategories current={slug} />
          <div className="mt-6">
            <Suspense fallback={<PlanSearchForm action={planCategoryPath(slug)} className="max-w-xl" />}>
              <SearchBox slug={slug} searchParams={searchParams} />
            </Suspense>
          </div>
        </Container>
      </header>
      <section id="browse" aria-label={category.name} className="scroll-mt-18 pt-10">
        <Container>
          <h2 className="sr-only">{t("name")}</h2>
          <Suspense fallback={<FeedSkeleton count={2} />}>
            <PlanResults category={slug} searchParams={searchParams} />
          </Suspense>
          <PlanSampleNotice subject="list" className="mt-10" />
        </Container>
      </section>
    </div>
  );
}
