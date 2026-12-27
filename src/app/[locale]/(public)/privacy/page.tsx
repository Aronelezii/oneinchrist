import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { routes } from "@/config/routes";
import { LegalPage } from "@/features/website/legal/legal-page";
import { createPageMetadata } from "@/lib/metadata";

const sections = ["collect", "contact", "cookies", "hosting", "media", "children", "changes", "questions"] as const;

/** Change this whenever the text changes. */
const updated = new Date("2026-12-27");

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Legal.privacy");
  return createPageMetadata({ title: t("metaTitle"), description: t("metaDescription"), path: routes.public.privacy });
}

export default function PrivacyPage() {
  const t = useTranslations("Legal.privacy");
  return (
    <LegalPage
      title={t("title")}
      intro={t("intro")}
      updated={updated}
      sections={sections.map((id) => ({ id, title: t(`sections.${id}.title`), body: t(`sections.${id}.body`) }))}
    />
  );
}
