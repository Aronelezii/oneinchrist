import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { referenceLabel } from "@/lib/bible/labels";
import { getQuotation } from "@/lib/bible/quote";
import { encodePassage } from "@/lib/bible/reference";
import { scripturePath, splitCitations } from "@/lib/content/scripture";
import type { ContentBlock, ScriptureReference } from "@/lib/content/types";
import { cn } from "@/lib/utils";
import { CopyButton } from "./reading-area";

/** Link to a passage in the Bible reader, with its name. */
export function ScriptureLink({ reference, className }: { reference: ScriptureReference; className?: string }) {
  const tBooks = useTranslations("BibleBooks");
  const { book, chapter, verse, endVerse } = reference;
  return (
    <Link href={scripturePath(reference)} className={className}>
      {referenceLabel(tBooks, book, chapter, verse, endVerse)}
    </Link>
  );
}

/** Text whose [[citations]] are links to the Bible reader. */
export function CitedText({ children }: { children: string }) {
  return splitCitations(children).map((part, i) =>
    "reference" in part ? <ScriptureLink key={i} reference={part.reference} className="whitespace-nowrap" /> : <span key={i}>{part.text}</span>,
  );
}

/**
 * A passage quoted from the Bible text that is licensed for this site. If it
 * cannot be loaded, the reference is shown without any words.
 */
export function ScripturePassage({ reference, large = false }: { reference: ScriptureReference; large?: boolean }) {
  const t = useTranslations("Content");
  const tBooks = useTranslations("BibleBooks");
  const { book, chapter, verse, endVerse } = reference;
  const label = referenceLabel(tBooks, book, chapter, verse, endVerse);
  const quotation = verse ? getQuotation(encodePassage(book, chapter, verse, endVerse)) : null;
  return (
    <figure className={cn("my-9 border-l-[3px] border-gold pl-5 sm:pl-7", large && "my-0 rounded-r-2xl bg-gold-soft/30 py-7 pr-6 sm:py-9 sm:pr-9")}>
      {quotation ? (
        <blockquote lang={quotation.translation.languageCode} className={cn("reading-scripture text-navy", large && "reading-scripture-lg")}>
          <p>{quotation.text}</p>
        </blockquote>
      ) : (
        verse && <p className="leading-7 text-slate">{t("passageUnavailable")}</p>
      )}
      <figcaption className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <span>
          <ScriptureLink reference={reference} className="font-heading font-bold text-navy hover:underline" />
          {quotation && <span className="block text-sm text-slate">{quotation.translation.attribution}</span>}
        </span>
        {quotation && (
          <CopyButton
            label={t("copyPassage")}
            text={`${quotation.text}\n${label} (${quotation.translation.abbreviation})`}
          />
        )}
      </figcaption>
    </figure>
  );
}

export function ContentBlocks({ blocks }: { blocks: ContentBlock[] }) {
  return blocks.map((block, i) => {
    if (block.type === "scripture") return <ScripturePassage key={i} reference={block.reference} />;
    if (block.type === "list") {
      return (
        <ul key={i}>
          {block.items.map((item) => (
            <li key={item}>
              <CitedText>{item}</CitedText>
            </li>
          ))}
        </ul>
      );
    }
    return (
      <p key={i}>
        <CitedText>{block.text}</CitedText>
      </p>
    );
  });
}

/** References as small links to the Bible reader. */
export function ReferenceList({ references }: { references: ScriptureReference[] }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {references.map((reference) => (
        <li key={scripturePath(reference) + (reference.endVerse ?? "")}>
          <ScriptureLink
            reference={reference}
            className="inline-flex h-10 items-center rounded-full border border-line bg-white px-4 font-heading text-sm font-semibold text-navy transition-colors hover:border-navy/30"
          />
        </li>
      ))}
    </ul>
  );
}
