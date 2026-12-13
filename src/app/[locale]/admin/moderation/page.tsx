import { ShieldX } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { PanelSkeleton } from "@/components/account/account-ui";
import { EmptyState } from "@/components/social/empty-state";
import { ModerationBoard } from "@/components/social/moderation-board";
import { SocialPageHeader } from "@/components/social/page-header";
import { SocialShell } from "@/components/social/social-shell";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { requireAccount } from "@/lib/auth/session";
import { buildPrivatePageMetadata } from "@/lib/metadata";
import { getModerationQueue } from "@/lib/social/queries";
import { socialRoutes } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[locale]/admin/moderation">): Promise<Metadata> {
  const { locale } = await params;
  return buildPrivatePageMetadata({ locale: locale as AppLocale, page: "moderation" });
}

const statuses = ["open", "actioned", "dismissed"] as const;
type Status = (typeof statuses)[number];

async function Moderation({ searchParams }: { searchParams: PageProps<"/[locale]/admin/moderation">["searchParams"] }) {
  const [account, params, t] = await Promise.all([
    requireAccount(socialRoutes.moderation),
    searchParams,
    getTranslations("Social.moderation"),
  ]);
  const status: Status = statuses.includes(params.status as Status) ? (params.status as Status) : "open";
  // The database functions refuse non-staff; a null queue means "not allowed".
  const queue = await getModerationQueue(status);
  if (!queue) {
    return (
      <EmptyState icon={ShieldX} title={t("forbiddenTitle")} tone="error">
        {t("forbiddenText")}
      </EmptyState>
    );
  }
  const isAdmin = account.roles.some((r) => r === "admin" || r === "super_admin");
  return (
    <>
      <nav aria-label={t("statusLabel")} className="mb-6 flex gap-2 overflow-x-auto">
        {statuses.map((s) => (
          <Link
            key={s}
            href={`${socialRoutes.moderation}?status=${s}`}
            aria-current={s === status ? "page" : undefined}
            className="inline-flex h-9 items-center rounded-full border border-line bg-white px-4 font-heading text-sm font-semibold whitespace-nowrap text-slate hover:text-navy aria-[current=page]:border-navy aria-[current=page]:bg-navy aria-[current=page]:text-white"
          >
            {t(`reportStatus.${s}`)}
          </Link>
        ))}
      </nav>
      <ModerationBoard key={status} queue={queue} isAdmin={isAdmin} />
    </>
  );
}

export default async function ModerationPage({ searchParams }: PageProps<"/[locale]/admin/moderation">) {
  const t = await getTranslations("Social.moderation");
  return (
    <SocialShell discovery={false}>
      <SocialPageHeader eyebrow={t("eyebrow")} title={t("title")} description={t("description")} />
      <Suspense fallback={<PanelSkeleton rows={5} />}>
        <Moderation searchParams={searchParams} />
      </Suspense>
    </SocialShell>
  );
}
