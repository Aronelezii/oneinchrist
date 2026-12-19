import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { DailyReadingPage } from "@/components/plans/daily-reading-page";
import type { AppLocale } from "@/i18n/routing";
import { buildContentMetadata } from "@/lib/metadata";
import { dayLabel } from "@/lib/plans/passages";
import { planDayPath } from "@/lib/plans/paths";
import { getPlan, getPlans, parseDay } from "@/lib/plans/repository";

type Props = PageProps<"/[locale]/reading-plans/[slug]/day/[day]">;

/** Days are rendered on their first visit, so the page waits for its address. */
export const instant = false;

/** The first day of each plan is ready beforehand. All days together would be about 1,100 pages. */
export const generateStaticParams = async () => (await getPlans()).map(({ slug }) => ({ slug, day: "1" }));

async function findDay({ params }: Props) {
  const { slug, day } = await params;
  const plan = await getPlan(slug);
  const number = plan && parseDay(plan, day);
  return plan && number ? { plan, reading: plan.days[number - 1] } : null;
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const [{ locale }, found] = await Promise.all([props.params, findDay(props)]);
  if (!found) return {};
  const { plan, reading } = found;
  const [t, tBooks] = await Promise.all([getTranslations("Plans.daily"), getTranslations("BibleBooks")]);
  const values = { day: reading.day, plan: plan.title, passages: dayLabel(tBooks, reading) };
  return buildContentMetadata({
    locale: locale as AppLocale,
    href: planDayPath(plan.slug, reading.day),
    title: t("metaTitle", values),
    description: t("metaDescription", values),
    // A day is a step in a plan; search engines should lead to the plan itself.
    index: false,
  });
}

export default async function ReadingDayPage(props: Props) {
  const found = await findDay(props);
  if (!found) notFound();
  return <DailyReadingPage plan={found.plan} reading={found.reading} />;
}
