import { HandHeart, Megaphone, Sprout, Users } from "lucide-react";
import { useTranslations } from "next-intl";
import { Container } from "@/components/shared/container";
import { Section } from "@/components/shared/section";
import { SectionHeading } from "@/components/shared/section-heading";
import { routes } from "@/lib/site";
import { PillarTile } from "./pillar-tile";

/** Icons for the pillar cards on the About page. */
export const pillars = [
  { key: "connect", icon: Users },
  { key: "grow", icon: Sprout },
  { key: "reach", icon: Megaphone },
  { key: "serve", icon: HandHeart },
] as const;

const tiles = [
  { key: "connect", photo: "group", href: routes.community },
  { key: "grow", photo: "study", href: routes.grow },
  { key: "reach", photo: "worship", href: routes.mission },
  { key: "serve", photo: "serve", href: routes.churches },
] as const;

export function PillarsSection() {
  const t = useTranslations("Home.pillars");

  return (
    <Section tone="white" aria-labelledby="pillars-title">
      <Container>
        <SectionHeading
          id="pillars-title"
          eyebrow={t("eyebrow")}
          title={t("title")}
          description={t("description")}
        />
        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {tiles.map(({ key, photo, href }) => (
            <li key={key}>
              <PillarTile
                href={href}
                photo={photo}
                name={t(`${key}.name`)}
                title={t(`${key}.title`)}
                description={t(`${key}.description`)}
              />
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  );
}
