import type { Metadata } from "next";
import type { AppLocale } from "@/i18n/routing";
import { buildPageMetadata } from "@/lib/metadata";
import { routes } from "@/lib/site";
import { FeedPage } from "./feed-page";

export async function generateMetadata({ params }: PageProps<"/[locale]/community">): Promise<Metadata> {
  const { locale } = await params;
  return buildPageMetadata({ locale: locale as AppLocale, page: "community", href: routes.community });
}

/** "For you" for members; the latest public posts for visitors. */
export default function CommunityPage() {
  return <FeedPage tab="auto" />;
}
