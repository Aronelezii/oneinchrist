import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ReadingPlanDetails } from "@/components/plans/reading-plan-details";
import type { AppLocale } from "@/i18n/routing";
import { buildContentMetadata } from "@/lib/metadata";
import { planPath } from "@/lib/plans/paths";
import { getPlan, getPlans } from "@/lib/plans/repository";

type Props = PageProps<"/[locale]/reading-plans/[slug]">;

export const generateStaticParams = async () => (await getPlans()).map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const plan = await getPlan(slug);
  if (!plan) return {};
  return buildContentMetadata({
    locale: locale as AppLocale,
    href: planPath(slug),
    title: plan.title,
    description: plan.summary,
    index: plan.status === "published",
  });
}

export default async function ReadingPlanPage({ params }: Props) {
  const plan = await getPlan((await params).slug);
  if (!plan) notFound();
  return <ReadingPlanDetails plan={plan} />;
}
