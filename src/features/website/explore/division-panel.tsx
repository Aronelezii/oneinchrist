import { useTranslations } from "next-intl";
import { ArrowLink } from "@/components/shared/arrow-link";
import { Container } from "@/components/shared/container";
import { Photo } from "@/components/shared/photo";
import { Verse, type VerseName } from "@/components/shared/verse";
import type { Division, DivisionKey } from "@/config/divisions";
import type { PhotoId } from "@/config/photos";
import { cn } from "@/lib/cn";

type Look = {
  /** Colour of the band. */
  tone?: "canvas" | "surface" | "forest" | "sage";
  /** What stands beside the text. Without either, the text fills the band. */
  photo?: { id: PhotoId; className: string };
  verse?: VerseName;
  /** Puts the text after the photo on wide screens. */
  textLast?: boolean;
  /** Column widths on wide screens, in reading order. */
  columns?: string;
};

const looks: Record<DivisionKey, Look> = {
  community: {
    tone: "surface",
    photo: { id: "bench", className: "aspect-4/3 rounded-lg" },
    textLast: true,
    columns: "lg:grid-cols-[1.35fr_1fr]",
  },
  bible: { tone: "forest", verse: "lamp", columns: "lg:grid-cols-2" },
  discipleship: {
    photo: { id: "journal", className: "aspect-4/5 max-h-160 w-full rounded-lg" },
    columns: "lg:grid-cols-[1.4fr_1fr]",
  },
  media: {
    tone: "sage",
    photo: { id: "filming", className: "aspect-square rounded-lg sm:aspect-video" },
    textLast: true,
    columns: "lg:grid-cols-[1.35fr_1fr]",
  },
  missions: {
    photo: { id: "volunteers", className: "aspect-4/3 rounded-lg" },
    columns: "lg:grid-cols-[1fr_1.2fr]",
  },
  churches: {
    tone: "surface",
    photo: { id: "churchBuilding", className: "aspect-4/5 max-h-160 w-full rounded-lg rounded-t-full" },
    textLast: true,
    columns: "lg:grid-cols-[1fr_1.7fr]",
  },
  communication: { tone: "sage" },
  administration: { tone: "forest" },
};

const tones = {
  canvas: { band: "", muted: "text-ink-muted", icon: "text-primary", link: "text-primary" },
  surface: { band: "bg-surface", muted: "text-ink-muted", icon: "text-primary", link: "text-primary" },
  forest: { band: "on-dark bg-forest text-on-dark", muted: "text-on-dark-muted", icon: "text-sage", link: "" },
  sage: { band: "bg-sage-soft text-forest", muted: "", icon: "", link: "" },
};

/** One division on the Explore page. Each has its own colour and arrangement. */
export function DivisionPanel({ division: { key, icon: Icon, href } }: { division: Division }) {
  const t = useTranslations("Explore");
  const title = useTranslations("Divisions")(`items.${key}.title`);
  const { tone = "canvas", photo, verse, textLast, columns } = looks[key];
  const styles = tones[tone];
  const hasOwnPage = !href.endsWith(`#${key}`);

  return (
    <section id={key} className={styles.band}>
      <Container
        className={cn("grid gap-10 py-16 sm:py-24 lg:items-center lg:gap-20", columns ?? "lg:grid-cols-[1fr_1.4fr] lg:items-start")}
      >
        {columns ? (
          <div className={cn(textLast && "lg:order-last")}>
            <Icon aria-hidden="true" strokeWidth={1.5} className={cn("size-9", styles.icon)} />
            <h2 className="mt-5 text-title">{title}</h2>
            <p className={cn("mt-5 max-w-xl text-body-lg", styles.muted)}>{t(`items.${key}`)}</p>
            {hasOwnPage && (
              <ArrowLink href={href} className={cn("mt-4", styles.link)}>
                {t("learnMore", { name: title })}
              </ArrowLink>
            )}
          </div>
        ) : (
          <>
            <div>
              <Icon aria-hidden="true" strokeWidth={1.5} className={cn("size-9", styles.icon)} />
              <h2 className="mt-5 text-title">{title}</h2>
            </div>
            <p className="max-w-reading text-heading-2 font-normal tracking-normal lg:pt-14">{t(`items.${key}`)}</p>
          </>
        )}
        {photo && <Photo id={photo.id} sizes="(min-width: 64rem) 44rem, 100vw" className={photo.className} />}
        {verse && (
          <Verse name={verse} textClassName="text-title leading-tight tracking-tight" referenceClassName={cn("mt-5", styles.muted)} />
        )}
      </Container>
    </section>
  );
}
