import type { Metadata } from "next";
import { useMessages, useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { Container } from "@/components/shared/container";
import { routes } from "@/config/routes";
import { ContactForm } from "@/features/contact/contact-form";
import { createPageMetadata } from "@/lib/metadata";

const topics = ["questions", "churches", "ideas"] as const;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Contact");
  return createPageMetadata({ title: t("metaTitle"), description: t("metaDescription"), path: routes.public.contact });
}

export default function ContactPage() {
  const t = useTranslations("Contact");
  const { form } = useMessages().Contact;
  return (
    <Container className="grid gap-14 py-16 sm:py-24 lg:grid-cols-[1fr_1.15fr] lg:gap-20">
      <div>
        <h1 className="text-display">{t("title")}</h1>
        <p className="mt-6 max-w-lg text-body-lg text-ink-muted">{t("intro")}</p>
        <h2 className="mt-12 text-heading-3">{t("about.title")}</h2>
        <ul className="mt-3 max-w-lg border-b">
          {topics.map((key) => (
            <li key={key} className="border-t py-3 text-ink-muted">
              {t(`about.items.${key}`)}
            </li>
          ))}
        </ul>
        <h2 className="mt-10 text-heading-3">{t("details.title")}</h2>
        <p className="mt-2 max-w-lg text-ink-muted">{t("details.body")}</p>
      </div>
      <div className="self-start rounded-lg border bg-surface p-6 sm:p-10">
        <ContactForm text={form} />
      </div>
    </Container>
  );
}
