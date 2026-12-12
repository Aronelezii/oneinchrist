import type { Metadata } from "next";
import { LegalDocument } from "@/components/shared/legal-document";
import type { AppLocale } from "@/i18n/routing";
import { buildPageMetadata } from "@/lib/metadata";
import { routes } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[locale]/privacy">): Promise<Metadata> {
  const { locale } = await params;
  return buildPageMetadata({ locale: locale as AppLocale, page: "privacy", href: routes.privacy });
}

export default function Page() {
  return <LegalDocument doc="privacy" />;
}
