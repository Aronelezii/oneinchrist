import type { Metadata } from "next";
import type { AppLocale } from "@/i18n/routing";
import { buildPrivatePageMetadata } from "@/lib/metadata";
import { FeedPage } from "../feed-page";

export async function generateMetadata({ params }: PageProps<"/[locale]/community/latest">): Promise<Metadata> {
  const { locale } = await params;
  return buildPrivatePageMetadata({ locale: locale as AppLocale, page: "feed", index: true });
}

export default function LatestPage() {
  return <FeedPage tab="latest" />;
}
