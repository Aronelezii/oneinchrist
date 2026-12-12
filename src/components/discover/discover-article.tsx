import { useTranslations } from "next-intl";
import { References } from "@/components/shared/references";
import { ScriptureQuote } from "@/components/shared/scripture-quote";
import { discoverScripture, type DiscoverSectionKey } from "@/lib/discover";

type DiscoverArticleProps = {
  sectionKey: DiscoverSectionKey;
  slug: string;
  number: number;
};

/** One question-and-answer section of the Discover Jesus guide. */
export function DiscoverArticle({ sectionKey, slug, number }: DiscoverArticleProps) {
  const t = useTranslations("Discover");
  const paragraphs = t.raw(`sections.${sectionKey}.paragraphs`) as string[];
  const verse = discoverScripture[sectionKey];

  return (
    <article id={slug} aria-labelledby={`${slug}-title`} className="scroll-mt-28 border-t border-line pt-14 first:border-t-0 first:pt-0">
      <p className="font-heading text-sm font-bold text-gold tabular-nums">
        {String(number).padStart(2, "0")}
      </p>
      <h2 id={`${slug}-title`} className="mt-2 text-3xl leading-tight font-extrabold text-navy sm:text-4xl">
        {t(`sections.${sectionKey}.title`)}
      </h2>
      <div className="mt-6 space-y-5 text-[1.0625rem] leading-8 text-ink/85">
        {paragraphs.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>
      {verse && (
        <div className="mt-8 rounded-2xl border-l-4 border-gold bg-white px-6 py-6 shadow-soft sm:px-8">
          <ScriptureQuote verse={verse} />
        </div>
      )}
      <References
        className="mt-6"
        label={t("readThePassage")}
        references={t(`sections.${sectionKey}.references`)}
      />
    </article>
  );
}
