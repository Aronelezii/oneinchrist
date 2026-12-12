import { Building2, Church, HelpCircle, MessageSquare, Wrench } from "lucide-react";
import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { ContactForm } from "@/components/contact/contact-form";
import { ButtonLink } from "@/components/shared/button-link";
import { Container } from "@/components/shared/container";
import { PageHero } from "@/components/shared/page-hero";
import type { AppLocale } from "@/i18n/routing";
import { inquiryTopics } from "@/lib/contact";
import { buildPageMetadata } from "@/lib/metadata";
import { routes } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[locale]/contact">): Promise<Metadata> {
  const { locale } = await params;
  return buildPageMetadata({ locale: locale as AppLocale, page: "contact", href: routes.contact });
}

const topicIcons = {
  general: MessageSquare,
  church: Church,
  ministry: Building2,
  support: Wrench,
  other: HelpCircle,
} as const;

export default function ContactPage() {
  const t = useTranslations("Contact");

  return (
    <>
      <PageHero eyebrow={t("hero.eyebrow")} title={t("hero.title")} description={t("hero.description")} />

      <div className="bg-canvas py-16 sm:py-20 lg:py-24">
        <Container className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7 xl:col-span-8">
            <div className="rounded-[2rem] border border-line bg-white p-6 shadow-soft sm:p-10">
              <h2 className="text-2xl font-extrabold text-navy sm:text-3xl">{t("form.title")}</h2>
              <div className="mt-6">
                <ContactForm />
              </div>
            </div>
          </div>

          <aside className="space-y-6 lg:col-span-5 xl:col-span-4">
            <section aria-labelledby="topics-title" className="rounded-[2rem] border border-line bg-white p-7 shadow-soft">
              <h2 id="topics-title" className="text-xl font-bold text-navy">
                {t("topics.title")}
              </h2>
              <ul className="mt-5 space-y-4">
                {inquiryTopics.map((topic) => {
                  const Icon = topicIcons[topic];
                  return (
                    <li key={topic} className="flex gap-3.5">
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-canvas text-blue">
                        <Icon aria-hidden="true" className="size-4.5" />
                      </span>
                      <span>
                        <span className="block font-heading font-semibold text-navy">{t(`topics.${topic}.title`)}</span>
                        <span className="block text-sm leading-6 text-slate">{t(`topics.${topic}.description`)}</span>
                      </span>
                    </li>
                  );
                })}
              </ul>
            </section>

            <section aria-labelledby="before-title" className="rounded-[2rem] bg-navy-deep p-7 text-white">
              <h2 id="before-title" className="text-eyebrow text-gold">
                {t("aside.title")}
              </h2>
              <h3 className="mt-5 text-lg font-bold">{t("aside.faithTitle")}</h3>
              <p className="mt-1 text-sm leading-6 text-white/70">{t("aside.faithDescription")}</p>
              <ButtonLink href={routes.discoverJesus} variant="gold" size="sm" arrow className="mt-4">
                {t("aside.faithCta")}
              </ButtonLink>
              <h3 className="mt-7 text-lg font-bold">{t("aside.partnerTitle")}</h3>
              <p className="mt-1 text-sm leading-6 text-white/70">{t("aside.partnerDescription")}</p>
              <h3 className="mt-7 text-lg font-bold">{t("aside.responseTitle")}</h3>
              <p className="mt-1 text-sm leading-6 text-white/70">{t("aside.responseDescription")}</p>
            </section>
          </aside>
        </Container>
      </div>
    </>
  );
}
