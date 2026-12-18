import type { Metadata } from "next";
import { CategoryView, categoryMetadata } from "@/components/content/category-view";
import { getCategories } from "@/lib/content/repository";

type Props = PageProps<"/[locale]/devotionals/category/[slug]">;

export const generateStaticParams = async () => (await getCategories("devotional")).map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  return categoryMetadata("devotional", locale, slug);
}

export default async function DevotionalCategoryPage({ params, searchParams }: Props) {
  const { slug } = await params;
  return <CategoryView kind="devotional" slug={slug} searchParams={searchParams} />;
}
