import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ConversationSkeleton } from "@/features/communication/components/conversation-skeleton";
import { getMember } from "@/features/community/data";
import { currentMemberId, demoMembers } from "@/features/community/data/demo-members";
import { ConversationPage } from "@/features/communication/views/conversation-page";

type Props = PageProps<"/[locale]/messages/[id]">;

export function generateStaticParams() {
  return demoMembers.filter(({ id }) => id !== currentMemberId).map(({ id }) => ({ id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const t = await getTranslations("Messaging.inbox");
  return { title: getMember(id)?.name ?? t("title") };
}

async function Content({ params }: Pick<Props, "params">) {
  const { id } = await params;
  if (!getMember(id) || id === currentMemberId) notFound();
  return <ConversationPage key={id} id={id} kind="direct" />;
}

/** The outline shows at once while the address is read. */
export default function Page({ params }: Props) {
  return (
    <Suspense fallback={<ConversationSkeleton />}>
      <Content params={params} />
    </Suspense>
  );
}
