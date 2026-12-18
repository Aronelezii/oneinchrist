import { FileText } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Pagination } from "@/components/bible/pagination";
import { ButtonLink } from "@/components/shared/button-link";
import { Container } from "@/components/shared/container";
import { EmptyState } from "@/components/social/empty-state";
import { FeedSkeleton } from "@/components/social/feed-skeleton";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { pageParam } from "@/lib/bible/validation";
import { categoryPath, kindRoute } from "@/lib/content/paths";
import { browseContent, getCategory } from "@/lib/content/repository";
import type { ContentKind } from "@/lib/content/types";
import { buildContentMetadata } from "@/lib/metadata";
import { cn } from "@/lib/utils";
import { ContentGrid } from "./content-card";
import { CategoryNav, SampleNotice } from "./content-extras";
import { ContentSearchForm } from "./content-search-form";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export async function categoryMetadata(kind: ContentKind, locale: string, slug: string): Promise<Metadata> {
  const category = await getCategory(kind, slug);
  if (!category) return {};
  const [t, { items }] = await Promise.all([
    getTranslations({ locale: locale as AppLocale, namespace: "Content" }),
    browseContent({ kind, category: slug, pageSize: 1000 }),
  ]);
  return buildContentMetadata({
    locale: locale as AppLocale,
    href: categoryPath(kind, slug),
    title: t(`${kind}s.categoryTitle`, { category: category.name }),
    description: category.description,
    index: items.some((i) => i.status === "published"),
  });
}

async function CategoryResults({ kind, slug, searchParams }: { kind: ContentKind; slug: string; searchParams: SearchParams }) {
  const [t, { page }] = await Promise.all([getTranslations("Content"), searchParams]);
  const result = await browseContent({ kind, category: slug, page: pageParam(page) });
  if (result.total === 0) {
    return (
      <EmptyState
        icon={FileText}
        title={t("categories.emptyTitle")}
        action={
          <ButtonLink href={kindRoute(kind)} size="default" variant="outline">
            {t(`${kind}s.all`)}
          </ButtonLink>
        }
      >
        {t("categories.emptyText")}
      </EmptyState>
    );
  }
  return (
    <>
      <p className="mb-5 text-slate">{t(`${kind}s.count`, { count: result.total })}</p>
      <ContentGrid items={result.items} headingLevel={2} />
      <Pagination page={result.page} pages={result.pages} path={categoryPath(kind, slug)} />
      {result.items.some((i) => i.status === "demo") && <SampleNotice subject="list" className="mt-10" />}
    </>
  );
}

/** Devotionals or articles of one category. */
export async function CategoryView({ kind, slug, searchParams }: { kind: ContentKind; slug: string; searchParams: SearchParams }) {
  const category = await getCategory(kind, slug);
  if (!category) notFound();
  const t = await getTranslations("Content");
  return (
    <div className="bg-canvas pb-20">
      <header className="border-b border-line bg-white">
        <Container className="py-12 sm:py-16">
          <Link href={kindRoute(kind)} className="font-heading text-sm font-semibold text-blue hover:underline">
            {t(`${kind}s.name`)}
          </Link>
          <h1 className={cn("mt-3 text-4xl font-extrabold text-navy sm:text-5xl", kind === "devotional" && "font-serif font-semibold tracking-normal")}>
            {category.name}
          </h1>
          <p className="mt-4 max-w-2xl text-lg leading-8 text-slate">{category.description}</p>
          <div className="mt-8">
            <CategoryNav kind={kind} current={slug} />
          </div>
          <ContentSearchForm kind={kind} className="mt-6 max-w-xl" />
        </Container>
      </header>
      <Container className="pt-10">
        <Suspense fallback={<FeedSkeleton count={2} />}>
          <CategoryResults kind={kind} slug={slug} searchParams={searchParams} />
        </Suspense>
      </Container>
    </div>
  );
}
