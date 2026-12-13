import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { PanelSkeleton } from "@/components/account/account-ui";
import { NotificationList } from "@/components/social/notification-list";
import { SocialPageHeader } from "@/components/social/page-header";
import type { AppLocale } from "@/i18n/routing";
import { requireUser } from "@/lib/auth/session";
import { buildPrivatePageMetadata } from "@/lib/metadata";
import { getNotifications } from "@/lib/social/queries";
import { accountRoutes, socialRoutes } from "@/lib/site";
import { Link } from "@/i18n/navigation";

export async function generateMetadata({ params }: PageProps<"/[locale]/notifications">): Promise<Metadata> {
  const { locale } = await params;
  return buildPrivatePageMetadata({ locale: locale as AppLocale, page: "notifications" });
}

async function Notifications() {
  await requireUser(socialRoutes.notifications);
  const initial = await getNotifications();
  return <NotificationList initial={initial} />;
}

export default async function NotificationsPage() {
  const t = await getTranslations("Social.notifications");
  return (
    <div className="mx-auto max-w-2xl">
      <SocialPageHeader
        title={t("title")}
        description={t.rich("description", {
          link: (chunks) => (
            <Link href={accountRoutes.settingsNotifications} className="font-medium text-blue underline underline-offset-2">
              {chunks}
            </Link>
          ),
        })}
      />
      <Suspense fallback={<PanelSkeleton rows={5} />}>
        <Notifications />
      </Suspense>
    </div>
  );
}
