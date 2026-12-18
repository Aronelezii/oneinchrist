import { BookX } from "lucide-react";
import { useTranslations } from "next-intl";
import { ButtonLink } from "@/components/shared/button-link";
import { Container } from "@/components/shared/container";
import { EmptyState } from "@/components/social/empty-state";
import type { BookId } from "@/lib/bible/books";
import { referenceLabel } from "@/lib/bible/labels";
import { bibleRoutes } from "@/lib/bible/paths";
import { passagePath } from "@/lib/bible/reference";
import { getDefaultTranslation } from "@/lib/bible/translations";

/** Shown for a translation we do not have or may not publish. */
export function TranslationUnavailable({ book, chapter }: { book?: BookId; chapter?: number }) {
  const t = useTranslations("Bible");
  const tBooks = useTranslations("BibleBooks");
  const { id, name, abbreviation } = getDefaultTranslation();
  return (
    <div className="min-h-[70vh] bg-canvas">
      <Container className="max-w-3xl py-16">
        <h1 className="sr-only">{t("passage.unavailableTitle")}</h1>
        <EmptyState
          icon={BookX}
          title={t("passage.unavailableTitle")}
          action={
            <>
              <ButtonLink href={book ? passagePath(id, book, chapter) : bibleRoutes.books} size="default">
                {book
                  ? t("passage.unavailableCta", { reference: referenceLabel(tBooks, book, chapter), abbreviation })
                  : t("books.allTitle")}
              </ButtonLink>
              <ButtonLink href={bibleRoutes.translations} size="default" variant="outline">
                {t("home.aboutTranslations")}
              </ButtonLink>
            </>
          }
        >
          {t("passage.unavailableText", { translation: name })}
        </EmptyState>
      </Container>
    </div>
  );
}
