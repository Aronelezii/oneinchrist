import { useFormatter, useTranslations } from "next-intl";
import { Container } from "@/components/shared/container";

export type LegalPageProps = {
  title: string;
  intro: string;
  updated: Date;
  sections: { id: string; title: string; body: string }[];
};

/** Layout for long, plain documents: contents beside the text. */
export function LegalPage({ title, intro, updated, sections }: LegalPageProps) {
  const t = useTranslations("Legal");
  const format = useFormatter();
  return (
    <Container className="py-16 sm:py-24">
      <header className="max-w-3xl">
        <h1 className="text-title">{title}</h1>
        <p className="mt-4 text-body-sm text-ink-muted">{t("updated", { date: format.dateTime(updated, { dateStyle: "long" }) })}</p>
        <p className="mt-6 text-body-lg">{intro}</p>
      </header>
      <div className="mt-14 grid gap-12 border-t pt-12 lg:grid-cols-[16rem_1fr] lg:gap-20">
        <nav aria-labelledby="contents" className="self-start lg:sticky lg:top-28">
          <h2 id="contents" className="text-body-sm text-ink-muted">
            {t("contents")}
          </h2>
          <ul className="mt-2">
            {sections.map((section) => (
              <li key={section.id}>
                <a href={`#${section.id}`} className="inline-flex min-h-11 items-center text-body-sm font-medium underline-offset-4 hover:underline lg:min-h-9">
                  {section.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="grid max-w-reading gap-10">
          {sections.map((section) => (
            <section key={section.id} id={section.id}>
              <h2 className="text-heading-3">{section.title}</h2>
              <p className="mt-2">{section.body}</p>
            </section>
          ))}
        </div>
      </div>
    </Container>
  );
}
