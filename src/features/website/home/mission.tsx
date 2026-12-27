import { useTranslations } from "next-intl";
import { ArrowLink } from "@/components/shared/arrow-link";
import { Container } from "@/components/shared/container";
import { Photo } from "@/components/shared/photo";
import { routes } from "@/config/routes";

const items = ["serving", "teams", "partnerships", "local", "international"] as const;

export function Mission() {
  const t = useTranslations("Home.mission");
  return (
    <section>
      <Container className="py-20 sm:py-28">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.3fr] lg:items-end lg:gap-20">
          <div>
            <h2 className="text-title">{t("title")}</h2>
            <p className="mt-6 text-body-lg text-ink-muted">{t("intro")}</p>
            <ArrowLink href={routes.public.missions} className="mt-5 text-primary">
              {t("action")}
            </ArrowLink>
          </div>
          <Photo id="painting" sizes="(min-width: 64rem) 44rem, 100vw" className="aspect-3/2 rounded-lg" />
        </div>
        <ul className="mt-14 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-5">
          {items.map((item) => (
            <li key={item} className="reveal border-t-2 border-primary pt-4">
              <h3 className="text-heading-4">{t(`items.${item}.title`)}</h3>
              <p className="mt-1.5 text-body-sm text-ink-muted">{t(`items.${item}.description`)}</p>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
