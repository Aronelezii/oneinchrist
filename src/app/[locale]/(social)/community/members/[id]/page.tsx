import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ConnectionActions } from "@/features/communication/components/connection-actions";
import { FeedSkeleton } from "@/features/community/components/feed-skeleton";
import { getMember } from "@/features/community/data";
import { demoMembers } from "@/features/community/data/demo-members";
import { MemberProfilePage } from "@/features/community/views/member-profile-page";

export function generateStaticParams() {
  return demoMembers.map(({ id }) => ({ id }));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/community/members/[id]">): Promise<Metadata> {
  const { id } = await params;
  return { title: getMember(id)?.name };
}

async function Content({ params }: Pick<PageProps<"/[locale]/community/members/[id]">, "params">) {
  const { id } = await params;
  const member = getMember(id);
  if (!member) notFound();
  return <MemberProfilePage member={member} actions={<ConnectionActions member={member} withMessage withReport />} />;
}

/** The outline shows at once while the address is read. */
export default function Page({ params }: PageProps<"/[locale]/community/members/[id]">) {
  return (
    <Suspense fallback={<FeedSkeleton />}>
      <Content params={params} />
    </Suspense>
  );
}
