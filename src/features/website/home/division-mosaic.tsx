import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { Container } from "@/components/shared/container";
import { Photo } from "@/components/shared/photo";
import { divisions, type DivisionKey } from "@/config/divisions";
import type { PhotoId } from "@/config/photos";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/cn";

/**
 * How each division looks in the mosaic. Every tile has one large round corner,
 * always the one that points away from the middle of its group of four, so
 * each group reads as the four parts of the symbol.
 */
const tiles: Record<DivisionKey, { className: string; photo?: PhotoId }> = {
  community: { className: "sm:rounded-ss-[7rem] lg:col-span-5 text-on-dark bg-forest", photo: "cafe" },
  bible: { className: "sm:rounded-se-[7rem] lg:col-span-7 text-on-dark bg-forest", photo: "turningPage" },
  discipleship: { className: "sm:rounded-es-[7rem] lg:col-span-7 text-forest bg-sage" },
  media: { className: "sm:rounded-ee-[7rem] lg:col-span-5 text-on-dark bg-green" },
  missions: { className: "sm:rounded-ss-[7rem] lg:col-span-7 text-on-dark bg-forest", photo: "volunteers" },
  churches: { className: "sm:rounded-se-[7rem] lg:col-span-5 text-on-dark bg-forest", photo: "churchBuilding" },
  communication: { className: "sm:rounded-es-[7rem] lg:col-span-5 text-forest bg-sage-soft" },
  administration: { className: "sm:rounded-ee-[7rem] lg:col-span-7 text-on-dark bg-forest" },
};

function Tile({ division }: { division: (typeof divisions)[number] }) {
  const t = useTranslations("Divisions");
  const { key, icon: Icon, href } = division;
  const { className, photo } = tiles[key];
  const title = t(`items.${key}.title`);

  return (
    <li className={cn("group reveal relative isolate flex min-h-64 flex-col overflow-hidden rounded-lg p-6 sm:min-h-80 sm:p-9", photo && "on-dark", className)}>
      {photo && (
        <>
          <Photo
            id={photo}
            decorative
            sizes="(min-width: 64rem) 45rem, (min-width: 40rem) 50vw, 100vw"
            className="absolute inset-0 -z-20"
            imageClassName="transition-transform duration-700 ease-out group-hover:scale-104"
          />
          {/* Keeps white text readable on any part of the photo. */}
          <div className="absolute inset-0 -z-10 bg-linear-to-t from-forest from-15% via-forest/75 to-forest/20" />
        </>
      )}
      <div className="mt-auto">
        <Icon aria-hidden="true" strokeWidth={1.5} className="size-8" />
        <h3 className="mt-4 text-heading-2">{title}</h3>
        <p className="mt-2 max-w-sm">{t(`items.${key}.description`)}</p>
        {/* The link covers the whole tile, so any part of it can be clicked. */}
        <Link
          href={href}
          aria-label={t("discoverLabel", { name: title })}
          className="mt-3 inline-flex min-h-11 items-center gap-2 font-medium underline-offset-4 group-hover:underline after:absolute after:inset-0 after:rounded-[inherit] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-6 focus-visible:after:outline-current"
        >
          {t("discover")}
          <ArrowRight aria-hidden="true" className="size-4.5 transition-transform duration-200 group-hover:translate-x-1 rtl:rotate-180" />
        </Link>
      </div>
    </li>
  );
}

export function DivisionMosaic() {
  const t = useTranslations("Home.divisions");
  return (
    <section>
      <Container className="py-20 sm:py-28">
        <div className="grid gap-6 lg:grid-cols-2 lg:items-end lg:gap-16">
          <h2 className="text-title">{t("title")}</h2>
          <p className="max-w-xl text-body-lg text-ink-muted">{t("intro")}</p>
        </div>
        <ul className="mt-12 grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-12">
          {divisions.map((division) => (
            <Tile key={division.key} division={division} />
          ))}
        </ul>
        <p className="mt-6 text-body-sm text-ink-muted">{t("status")}</p>
      </Container>
    </section>
  );
}
