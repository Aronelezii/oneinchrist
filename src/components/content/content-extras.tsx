import { getLocale, getTranslations } from "next-intl/server";
import { UserAvatar } from "@/components/account/user-avatar";
import { Container } from "@/components/shared/container";
import { Notice } from "@/components/shared/notice";
import { Photo } from "@/components/shared/photo";
import { defaultLocale } from "@/i18n/config";
import { Link } from "@/i18n/navigation";
import { authorPath, categoryPath } from "@/lib/content/paths";
import { getAuthor, getCategories } from "@/lib/content/repository";
import type { Author, ContentItem, ContentKind } from "@/lib/content/types";
import { cn } from "@/lib/utils";
import { ContentGrid } from "./content-card";
import { ContentMeta } from "./content-meta";

/** The author's photo, or initials when there is none. */
export function AuthorImage({ author, size }: { author: Author; size: number }) {
  if (!author.image) return <UserAvatar url={null} name={author.name} size={size} />;
  return (
    <div className="shrink-0" style={{ width: size, height: size }}>
      <Photo id={author.image.photo} decorative sizes={`${size}px`} className="size-full rounded-full" />
    </div>
  );
}

/** Author, date and reading time under a title. */
export async function Byline({ item, className }: { item: ContentItem; className?: string }) {
  const author = await getAuthor(item.author);
  return (
    <div className={cn("flex items-center gap-4", className)}>
      {author && <AuthorImage author={author} size={48} />}
      <div className="text-left">
        {author && (
          <Link href={authorPath(author.slug)} className="font-heading font-bold text-navy hover:underline">
            {author.name}
          </Link>
        )}
        <ContentMeta item={item} className="mt-0.5 text-slate" />
      </div>
    </div>
  );
}

/** The author's short biography at the end of a piece. */
export async function AuthorProfile({ slug }: { slug: string }) {
  const [t, author] = await Promise.all([getTranslations("Content.author"), getAuthor(slug)]);
  if (!author) return null;
  return (
    <section aria-labelledby="author-title" className="flex flex-col gap-5 border-y border-line py-9 sm:flex-row sm:gap-7">
      <AuthorImage author={author} size={72} />
      <div>
        <h2 id="author-title" className="text-xl font-bold text-navy">
          {author.name}
        </h2>
        <p className="mt-2 leading-7 text-slate">{author.bio}</p>
        <Link
          href={authorPath(author.slug)}
          className="mt-3 inline-flex min-h-11 items-center font-heading text-sm font-semibold text-blue underline decoration-gold/60 underline-offset-4"
        >
          {t("more", { name: author.name })}
        </Link>
      </div>
    </section>
  );
}

/** Explains that a piece, list or author is a sample. */
export async function SampleNotice({ subject, className }: { subject: "piece" | "list" | "author"; className?: string }) {
  const [t, tCommon, locale] = await Promise.all([getTranslations("Content.sample"), getTranslations("Common"), getLocale()]);
  return (
    <Notice title={t(`${subject}Title`)} className={className}>
      {t(`${subject}Text`)}
      {locale !== defaultLocale && <p className="mt-2">{tCommon("englishOnly")}</p>}
    </Notice>
  );
}

const chip =
  "inline-flex h-10 items-center gap-2 rounded-full border border-line bg-white px-4 font-heading text-sm font-semibold whitespace-nowrap text-navy transition-colors hover:border-navy/30 aria-[current=page]:border-navy aria-[current=page]:bg-navy aria-[current=page]:text-white";

/** Links to the categories that have something in them. */
export async function CategoryNav({ kind, current }: { kind: ContentKind; current?: string }) {
  const [t, categories] = await Promise.all([getTranslations("Content.categories"), getCategories(kind)]);
  return (
    <nav aria-label={t("title")}>
      <ul className="flex flex-wrap gap-2">
        {categories
          .filter((c) => c.count > 0 || c.slug === current)
          .map((c) => (
            <li key={c.slug}>
              <Link href={categoryPath(kind, c.slug)} aria-current={c.slug === current ? "page" : undefined} className={chip}>
                {c.name}
                <span className="font-normal opacity-65">{c.count}</span>
              </Link>
            </li>
          ))}
      </ul>
    </nav>
  );
}

/** "More to read" below a piece. */
export function RelatedContent({ title, id, items, tone = "canvas" }: { title: string; id: string; items: ContentItem[]; tone?: "canvas" | "white" }) {
  if (items.length === 0) return null;
  return (
    <section aria-labelledby={id} className={cn("py-16 sm:py-20 print:hidden", tone === "canvas" ? "bg-canvas" : "bg-white")}>
      <Container>
        <h2 id={id} className="text-3xl font-extrabold text-navy">
          {title}
        </h2>
        <div className="mt-8">
          <ContentGrid items={items} />
        </div>
      </Container>
    </section>
  );
}
