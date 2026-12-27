import { useTranslations } from "next-intl";
import { ArrowLink } from "@/components/shared/arrow-link";
import { ButtonLink } from "@/components/shared/button-link";
import { Container } from "@/components/shared/container";
import { getDivision, type DivisionKey } from "@/config/divisions";
import { routes } from "@/config/routes";

export type DivisionClosingProps = {
  title: string;
  /** Other divisions this one leads to, and how. */
  links: { division: DivisionKey; text: string }[];
};

/** Ends a division page: its honest status, and where it connects to the others. */
export function DivisionClosing({ title, links }: DivisionClosingProps) {
  const t = useTranslations("Divisions");
  return (
    <section className="border-t bg-surface">
      <Container className="py-20 sm:py-24">
        <h2 className="text-heading-1">{title}</h2>
        <ul className="mt-8 grid gap-x-16 gap-y-8 md:grid-cols-2">
          {links.map(({ division, text }) => (
            <li key={division} className="border-t pt-5">
              <p className="text-body-lg text-ink-muted">{text}</p>
              <ArrowLink href={getDivision(division).href} className="mt-1 text-heading-3 text-primary">
                {t(`items.${division}.title`)}
              </ArrowLink>
            </li>
          ))}
        </ul>
        <div className="mt-12 flex flex-wrap items-center gap-x-6 gap-y-4">
          <ButtonLink href={routes.public.explore} size="lg">
            {t("exploreAction")}
          </ButtonLink>
          <p className="text-body-sm text-ink-muted">{t("status")}</p>
        </div>
      </Container>
    </section>
  );
}
