import { HandHeart, Megaphone, Sprout, Users } from "lucide-react";
import { useTranslations } from "next-intl";
import { Container } from "@/components/shared/container";
import { Section } from "@/components/shared/section";
import { SectionHeading } from "@/components/shared/section-heading";
import { PillarCard } from "./pillar-card";

export const pillars = [
  { key: "connect", icon: Users },
  { key: "grow", icon: Sprout },
  { key: "reach", icon: Megaphone },
  { key: "serve", icon: HandHeart },
] as const;

export function PillarsSection() {
  const t = useTranslations("Home.pillars");

  return (
    <Section tone="canvas" aria-labelledby="pillars-title">
      <Container>
        <SectionHeading
          id="pillars-title"
          eyebrow={t("eyebrow")}
          title={t("title")}
          description={t("description")}
        />
        <ul className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {pillars.map(({ key, icon }, index) => (
            <li key={key}>
              <PillarCard
                icon={icon}
                index={index + 1}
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
