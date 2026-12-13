import { HandHeart, MessagesSquare, Quote, Sparkles, UsersRound } from "lucide-react";
import { useTranslations } from "next-intl";
import { ButtonLink } from "@/components/shared/button-link";
import { Container } from "@/components/shared/container";
import { Photo } from "@/components/shared/photo";
import { Section } from "@/components/shared/section";
import { SectionHeading } from "@/components/shared/section-heading";
import { routes } from "@/lib/site";
import { CommunityPreview } from "./community-preview";

const features = [
  { key: "conversations", icon: MessagesSquare },
  { key: "testimonies", icon: Quote },
  { key: "encouragement", icon: Sparkles },
  { key: "groups", icon: UsersRound },
  { key: "prayer", icon: HandHeart },
] as const;

export function CommunitySection() {
  const t = useTranslations("Home.community");

  return (
    <Section id="community" tone="white" aria-labelledby="community-title" className="overflow-hidden">
      <Container className="grid gap-14 lg:grid-cols-12 lg:items-center lg:gap-12">
        <div className="lg:col-span-5">
          <SectionHeading
            id="community-title"
            eyebrow={t("eyebrow")}
            title={t("title")}
            description={t("description")}
          />
          <ul className="mt-9 grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            {features.map(({ key, icon: Icon }) => (
              <li
                key={key}
                className="flex items-center gap-3 rounded-2xl border border-line bg-canvas/70 px-4 py-3.5"
              >
                <Icon aria-hidden="true" className="size-5 shrink-0 text-blue" />
                <span className="font-heading text-[0.95rem] font-semibold text-navy">
                  {t(`features.${key}`)}
                </span>
              </li>
            ))}
          </ul>
          <ButtonLink href={routes.community} variant="outline" arrow className="mt-8">
            {t("cta")}
          </ButtonLink>
          <Photo
            id="community"
            sizes="(min-width: 1024px) 38vw, 92vw"
            className="mt-9 hidden aspect-[16/9] rounded-2xl lg:block"
          />
        </div>

        <div className="lg:col-span-7">
          <CommunityPreview />
        </div>
      </Container>
    </Section>
  );
}
