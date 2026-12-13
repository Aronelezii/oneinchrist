import type { Metadata } from "next";
import { Suspense } from "react";
import { PanelSkeleton } from "@/components/account/account-ui";
import type { AppLocale } from "@/i18n/routing";
import { buildPrivatePageMetadata } from "@/lib/metadata";
import { FollowList } from "../follow-list";

export async function generateMetadata({ params }: PageProps<"/[locale]/profile/[username]/following">): Promise<Metadata> {
  const { locale } = await params;
  return buildPrivatePageMetadata({ locale: locale as AppLocale, page: "followingList" });
}

async function List({ params, searchParams }: PageProps<"/[locale]/profile/[username]/following">) {
  const [{ username }, query] = await Promise.all([params, searchParams]);
  return <FollowList username={username} kind="following" before={typeof query.before === "string" ? query.before : undefined} />;
}

export default function Page(props: PageProps<"/[locale]/profile/[username]/following">) {
  return (
    <Suspense fallback={<PanelSkeleton rows={4} />}>
      <List {...props} />
    </Suspense>
  );
}
