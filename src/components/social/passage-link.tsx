"use client";

import { BookOpen } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { referenceLabel } from "@/lib/bible/labels";
import { parseReference, passagePath, translationInReference } from "@/lib/bible/reference";
import { getDefaultTranslation } from "@/lib/bible/translations";
import { fromReference } from "@/lib/bible/versification";

/**
 * Opens the passage a post refers to. Members type references freely, so
 * nothing is shown unless the passage exists. If the post names one of our
 * translations, its credit line is shown too.
 */
export function PassageLink({ reference }: { reference: string }) {
  const t = useTranslations("Social.post");
  const tBooks = useTranslations("BibleBooks");
  const ref = parseReference(reference);
  if (!ref?.chapter) return null;
  const named = translationInReference(reference);
  const translation = named ?? getDefaultTranslation();
  const at = ref.verse
    ? fromReference(translation.versification, ref.book, { chapter: ref.chapter, verse: ref.verse })
    : { chapter: ref.chapter, verse: null };
  const endVerse = ref.endVerse && at.verse ? at.verse + ref.endVerse - ref.verse! : null;
  return (
    <div className="mt-1.5 text-sm">
      <Link
        href={passagePath(translation.id, ref.book, at.chapter, at.verse)}
        className="inline-flex items-center gap-1.5 font-heading font-semibold text-blue underline-offset-2 hover:underline"
      >
        <BookOpen aria-hidden="true" className="size-4" />
        {t("openPassage", { reference: referenceLabel(tBooks, ref.book, at.chapter, at.verse, endVerse) })}
      </Link>
      {named && <p className="mt-0.5 text-slate">{t("quotedFrom", { attribution: named.attribution })}</p>}
    </div>
  );
}
