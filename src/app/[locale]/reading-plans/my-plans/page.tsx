import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { AccountPage } from "@/components/account/account-ui";
import { ReadingPlanDashboard } from "@/components/plans/reading-plan-dashboard";
import { ReadingReminderSettings } from "@/components/plans/reading-reminder-settings";
import { ButtonLink } from "@/components/shared/button-link";
import type { AppLocale } from "@/i18n/routing";
import { buildPrivatePageMetadata } from "@/lib/metadata";
import { planRoutes } from "@/lib/plans/paths";
import { getPlans } from "@/lib/plans/repository";
import { summaryOf } from "@/lib/plans/types";

export async function generateMetadata({ params }: PageProps<"/[locale]/reading-plans/my-plans">): Promise<Metadata> {
  const { locale } = await params;
  return buildPrivatePageMetadata({ locale: locale as AppLocale, page: "myReadingPlans" });
}

/** Open to everyone while plans are kept in the browser. With accounts, add it to the protected paths. */
export default async function MyReadingPlansPage() {
  const [t, plans] = await Promise.all([getTranslations("Plans.mine"), getPlans()]);
  return (
    <AccountPage
      eyebrow={t("eyebrow")}
      title={t("title")}
      description={t("description")}
      actions={
        <ButtonLink href={planRoutes.home} size="default" variant="outline">
          {t("all")}
        </ButtonLink>
      }
    >
      <ReadingPlanDashboard plans={plans.map(summaryOf)} />
      <div className="mt-10 max-w-3xl">
        <ReadingReminderSettings />
      </div>
    </AccountPage>
  );
}
