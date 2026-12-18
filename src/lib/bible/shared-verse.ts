import "server-only";
import { getTranslations } from "next-intl/server";
import { referenceLabel } from "./labels";
import { getPassageText } from "./provider";
import { decodePassage } from "./reference";
import { getTranslation } from "./translations";

/**
 * The verse named in the address of the post form, with its text read on the
 * server. Null unless the passage exists and its license allows sharing.
 */
export async function getSharedVerse(passage: unknown, translationId: unknown) {
  const ref = decodePassage(passage);
  const translation = getTranslation(translationId);
  if (!ref || !translation?.permissions.share) return null;
  const text = getPassageText(translation, ref.book, ref.chapter, ref.verse, ref.endVerse);
  if (!text) return null;
  const t = await getTranslations("BibleBooks");
  return {
    reference: `${referenceLabel(t, ref.book, ref.chapter, ref.verse, ref.endVerse)} (${translation.abbreviation})`,
    text,
  };
}
