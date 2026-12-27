import { ChevronDown } from "lucide-react";
import { useTranslations } from "next-intl";
import { Container } from "@/components/shared/container";
import { photos, type PhotoId } from "@/config/photos";

export function PhotoCredits() {
  const t = useTranslations("About.credits");
  const tPhotos = useTranslations("Photos");
  return (
    <section id="photo-credits" className="border-t">
      <Container className="py-8">
        <details className="group">
          <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 font-medium [&::-webkit-details-marker]:hidden">
            <h2 className="text-body">{t("title")}</h2>
            <ChevronDown aria-hidden="true" className="size-4.5 transition-transform duration-200 group-open:rotate-180" />
          </summary>
          <p className="mt-2 max-w-reading text-body-sm text-ink-muted">{t("intro")}</p>
          <ul className="mt-4 grid gap-x-10 text-body-sm sm:grid-cols-2">
            {(Object.keys(photos) as PhotoId[]).map((id) => (
              <li key={id}>
                <a href={photos[id].source} className="inline-block py-2.5 underline-offset-4 hover:underline">
                  {t("item", { photographer: photos[id].photographer, description: tPhotos(id) })}
                </a>
              </li>
            ))}
          </ul>
        </details>
      </Container>
    </section>
  );
}
