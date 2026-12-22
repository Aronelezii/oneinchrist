import { BookOpen } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { splitReferenceList } from "@/lib/bible/reference-list";
import { cn } from "@/lib/utils";

/** Small "read for yourself" list of Bible references, linked to the reader. */
export function References({
  label,
  references,
  className,
}: {
  label: string;
  /** References in the interface language, separated by " · ". */
  references: string;
  className?: string;
}) {
  const tBooks = useTranslations("BibleBooks");
  return (
    <div className={cn("flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate", className)}>
      <BookOpen aria-hidden="true" className="size-4 text-gold" />
      <span className="font-heading font-semibold text-navy">{label}</span>
      <ul className="flex flex-wrap gap-x-4 gap-y-1">
        {splitReferenceList(tBooks, references).map(({ text, href }) => (
          <li key={text}>
            {href ? (
              <Link href={href} className="inline-block py-1 text-blue underline decoration-blue/30 underline-offset-4 hover:decoration-blue">
                {text}
              </Link>
            ) : (
              text
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
