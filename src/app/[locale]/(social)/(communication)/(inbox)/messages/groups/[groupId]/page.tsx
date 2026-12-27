import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ConversationSkeleton } from "@/features/communication/components/conversation-skeleton";
import { demoGroups } from "@/features/communication/data/demo-groups";
import { ConversationPage } from "@/features/communication/views/conversation-page";

type Props = PageProps<"/[locale]/messages/groups/[groupId]">;

export function generateStaticParams() {
  return demoGroups.map(({ id }) => ({ groupId: id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { groupId } = await params;
  const t = await getTranslations("Messaging.inbox");
  return { title: demoGroups.find(({ id }) => id === groupId)?.name ?? t("title") };
}

async function Content({ params }: Pick<Props, "params">) {
  const { groupId } = await params;
  // Groups made in this tab exist only in the visitor's memory, so the page looks for them there.
  if (!groupId.startsWith("local-") && !demoGroups.some(({ id }) => id === groupId)) notFound();
  return <ConversationPage key={groupId} id={groupId} kind="group" />;
}

/** The outline shows at once while the address is read. */
export default function Page({ params }: Props) {
  return (
    <Suspense fallback={<ConversationSkeleton />}>
      <Content params={params} />
    </Suspense>
  );
}
