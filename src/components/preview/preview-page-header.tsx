import { useTranslations } from "next-intl";
import { Container } from "@/components/shared/container";
import { Notice } from "@/components/shared/notice";
import { PageHero } from "@/components/shared/page-hero";
import { StatusBadge } from "@/components/shared/status-badge";
import type { PhotoId } from "@/lib/images";

type PreviewNamespace = "CommunityPage" | "GrowPage" | "ChurchesPage";

/** Hero plus a prominent "planned feature" notice for preview pages. */
export function PreviewPageHeader({
  namespace,
  photo,
  badge,
}: {
  namespace: PreviewNamespace;
  photo: PhotoId;
  /** Replaces "Planned feature", for a page where some of it is available. */
  badge?: string;
}) {
  const t = useTranslations(namespace);
  const tCommon = useTranslations("Common");

  return (
    <>
      <PageHero
        eyebrow={t("hero.eyebrow")}
        title={t("hero.title")}
        description={t("hero.description")}
        photo={photo}
      >
        <StatusBadge tone="light">{badge ?? tCommon("plannedFeature")}</StatusBadge>
      </PageHero>
      <div className="bg-white pt-12 sm:pt-16">
        <Container>
          <Notice title={t("status.title")} role="status">
            {t("status.body")}
          </Notice>
        </Container>
      </div>
    </>
  );
}
