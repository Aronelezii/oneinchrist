import { useFormatter, useTranslations } from "next-intl";
import { Container } from "./container";
import { Notice } from "./notice";
import { PageHero } from "./page-hero";

/** Date the current legal drafts were prepared. Update when they change. */
const DRAFT_DATE = new Date("2026-12-13T00:00:00Z");

export function LegalDocument({ doc }: { doc: "privacy" | "terms" }) {
  const t = useTranslations("Legal");
  const format = useFormatter();
  const sections = t.raw(`${doc}.sections`) as { title: string; body: string }[];

  return (
    <>
      <PageHero
        eyebrow={t(`${doc}.eyebrow`)}
        title={t(`${doc}.title`)}
        description={t("lastUpdated", { date: format.dateTime(DRAFT_DATE, { dateStyle: "long" }) })}
      />
      <div className="bg-canvas py-16 sm:py-20">
        <Container className="max-w-3xl">
          <Notice title={t("draftTitle")}>{t("draftBody")}</Notice>
          <div className="prose-oic mt-6">
            {sections.map((s) => (
              <section key={s.title}>
                <h2>{s.title}</h2>
                <p>{s.body}</p>
              </section>
            ))}
          </div>
        </Container>
      </div>
    </>
  );
}
