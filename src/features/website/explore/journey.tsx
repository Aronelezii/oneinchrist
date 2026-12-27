import { useTranslations } from "next-intl";
import { Container } from "@/components/shared/container";

const steps = ["church", "group", "read", "serve"] as const;

/** A made-up story, labelled as one, that shows the divisions working together. */
export function Journey() {
  const t = useTranslations("Explore.together");
  return (
    <section>
      <Container className="py-20 sm:py-28">
        <h2 className="text-title">{t("title")}</h2>
        <p className="mt-4 text-body-lg text-ink-muted">{t("intro")}</p>
        <ol className="mt-12 grid gap-x-8 md:grid-cols-4">
          {steps.map((step) => (
            <li
              key={step}
              // The line runs through every step and stops at the last one.
              className="relative border-s-2 border-primary ps-7 pb-10 last:border-transparent last:pb-0 md:border-s-0 md:border-t-2 md:ps-0 md:pt-8 md:pb-0 md:not-last:-me-8 md:not-last:pe-8 md:last:border-t-2"
            >
              <span aria-hidden="true" className="absolute start-0 top-0.5 size-4 -translate-x-[calc(50%+1px)] rounded-full bg-primary md:-top-2.25 md:translate-x-0 rtl:translate-x-[calc(50%+1px)] md:rtl:translate-x-0" />
              <h3 className="text-heading-3">{t(`steps.${step}.title`)}</h3>
              <p className="mt-2 text-ink-muted">{t(`steps.${step}.body`)}</p>
              <p className="mt-3 text-body-sm font-medium text-primary">{t(`steps.${step}.area`)}</p>
            </li>
          ))}
        </ol>
        <p className="mt-14 max-w-3xl text-heading-2">{t("closing")}</p>
      </Container>
    </section>
  );
}
