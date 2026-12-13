import { ButtonLink } from "./button-link";
import { Container } from "./container";
import { Section } from "./section";

type CtaLink = { href: string; label: string };

/** Closing call-to-action band used at the end of inner pages. */
export function CtaBand({
  title,
  description,
  primary,
  secondary,
}: {
  title: string;
  description: string;
  primary: CtaLink;
  secondary?: CtaLink;
}) {
  return (
    <Section tone="navy" spacing="compact" className="overflow-hidden">
      <div aria-hidden="true" className="absolute inset-0 bg-grain opacity-50" />
      <Container className="relative flex flex-col gap-8 py-8 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-extrabold sm:text-4xl">{title}</h2>
          <p className="mt-3 text-lg leading-8 text-white/70">{description}</p>
        </div>
        <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
          <ButtonLink href={primary.href} variant="gold" arrow>
            {primary.label}
          </ButtonLink>
          {secondary && (
            <ButtonLink href={secondary.href} variant="outline-inverse">
              {secondary.label}
            </ButtonLink>
          )}
        </div>
      </Container>
    </Section>
  );
}
