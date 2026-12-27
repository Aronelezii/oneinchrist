import { useTranslations } from "next-intl";
import { cn } from "@/lib/cn";

const verses = ["1", "2", "3", "4", "5"] as const;

/** The opening of John, set like a page of a printed Bible. */
export function BookPage({ className }: { className?: string }) {
  const t = useTranslations("Bible.sample");
  return (
    <figure className={cn("rounded-lg bg-surface px-7 py-10 shadow-raised sm:px-14 sm:py-14", className)}>
      <blockquote className="font-scripture text-body-lg leading-loose">
        <p className="border-b pb-5 text-center text-heading-2 font-normal tracking-normal">{t("book")}</p>
        <p className="mt-7">
          <span aria-hidden="true" className="float-start me-4 text-[4.5rem] leading-[0.95] text-primary">
            {t("chapter")}
          </span>
          {verses.map((verse) => (
            <span key={verse}>
              {verse !== "1" && <sup className="me-1 text-caption text-primary">{verse}</sup>}
              {t(`verses.${verse}`)}{" "}
            </span>
          ))}
        </p>
      </blockquote>
      <figcaption className="mt-7 text-body-sm text-ink-muted">{t("source")}</figcaption>
    </figure>
  );
}
