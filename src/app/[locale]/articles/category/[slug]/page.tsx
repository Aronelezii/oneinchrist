import type { Metadata } from "next";
import { CategoryView, categoryMetadata } from "@/components/content/category-view";
import { getCategories } from "@/lib/content/repository";

type Props = PageProps<"/[locale]/articles/category/[slug]">;

export const generateStaticParams = async () => (await getCategories("article")).map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  return categoryMetadata("article", locale, slug);
}

export default async function ArticleCategoryPage({ params, searchParams }: Props) {
  const { slug } = await params;
  return <CategoryView kind="article" slug={slug} searchParams={searchParams} />;
}
