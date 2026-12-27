import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { FeedSkeleton } from "@/features/community/components/feed-skeleton";
import { allDemoPosts } from "@/features/community/data";
import { PostPage } from "@/features/community/views/post-page";

const demoPosts = allDemoPosts.filter((post) => post.kind === "testimony");

export function generateStaticParams() {
  return demoPosts.map(({ id }) => ({ id }));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/community/testimonies/[id]">): Promise<Metadata> {
  const { id } = await params;
  const t = await getTranslations("CommunityApp");
  const post = demoPosts.find((item) => item.id === id);
  return { title: post && "title" in post ? post.title : t("testimonies.title") };
}

async function Content({ params }: Pick<PageProps<"/[locale]/community/testimonies/[id]">, "params">) {
  const { id } = await params;
  // Posts written in the browser are unknown here; the view looks them up.
  if (!id.startsWith("local-") && !demoPosts.some((post) => post.id === id)) notFound();
  return <PostPage id={id} />;
}

/** The outline shows at once while the address is read. */
export default function Page({ params }: PageProps<"/[locale]/community/testimonies/[id]">) {
  return (
    <Suspense fallback={<FeedSkeleton />}>
      <Content params={params} />
    </Suspense>
  );
}
