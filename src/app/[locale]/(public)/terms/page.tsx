import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { routes } from "@/config/routes";
import { LegalPage } from "@/features/website/legal/legal-page";
import { createPageMetadata } from "@/lib/metadata";

const sections = ["website", "use", "content", "scripture", "guidance", "links", "availability", "changes"] as const;

/** Change this whenever the text changes. */
const updated = new Date("2026-12-27");

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Legal.terms");
  return createPageMetadata({ title: t("metaTitle"), description: t("metaDescription"), path: routes.public.terms });
}

export default function TermsPage() {
  const t = useTranslations("Legal.terms");
  return (
    <LegalPage
      title={t("title")}
      intro={t("intro")}
      updated={updated}
      sections={sections.map((id) => ({ id, title: t(`sections.${id}.title`), body: t(`sections.${id}.body`) }))}
    />
  );
}
