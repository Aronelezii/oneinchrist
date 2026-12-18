import { ArrowRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Photo } from "@/components/shared/photo";
import { Link } from "@/i18n/navigation";
import { authorPath, categoryPath, contentPath } from "@/lib/content/paths";
import { getAuthor, getCategory } from "@/lib/content/repository";
import type { ContentItem } from "@/lib/content/types";
import { cn } from "@/lib/utils";
import { ContentMeta, SampleBadge } from "./content-meta";

type CardProps = { item: ContentItem; headingLevel?: 2 | 3 };

async function cardData(item: ContentItem) {
  const [t, author, category] = await Promise.all([
    getTranslations("Content"),
    getAuthor(item.author),
    getCategory(item.kind, item.categories[0]),
  ]);
  return { t, author, category };
}

/** The title's link covers the whole card; other links sit above it. */
const coverLink = "after:absolute after:inset-0 after:rounded-2xl hover:text-blue";
const innerLink = "relative z-10 hover:underline";

/** The visible "read" button of a card. The title already links, so it is not announced twice. */
function ReadLabel({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex h-10 w-fit items-center gap-2 rounded-full border border-line px-4 font-heading text-sm font-semibold text-navy transition-colors group-hover:border-navy group-hover:bg-navy group-hover:text-white",
        className,
      )}
    >
      {children}
      <ArrowRight className="size-4" />
    </span>
  );
}

export async function ContentCard({ item, headingLevel = 3 }: CardProps) {
  const { t, author, category } = await cardData(item);
  const Heading = `h${headingLevel}` as const;
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-soft transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-lift">
      <div className="relative">
        <Photo
          id={item.cover.photo}
          decorative
          sizes="(min-width: 1024px) 400px, (min-width: 640px) 46vw, 92vw"
          className="aspect-[3/2]"
          imageClassName="transition-transform duration-500 group-hover:scale-[1.03]"
        />
        {item.status === "demo" && <SampleBadge className="absolute top-3 left-3" />}
      </div>
      <div className="flex flex-1 flex-col p-6">
        {category && (
          <Link href={categoryPath(item.kind, category.slug)} className={cn(innerLink, "w-fit font-heading text-sm font-semibold text-blue")}>
            {category.name}
          </Link>
        )}
        <Heading className={cn("mt-2 text-xl leading-snug font-bold text-navy", item.kind === "devotional" && "font-serif text-[1.35rem] tracking-normal")}>
          <Link href={contentPath(item)} className={coverLink}>
            {item.title}
          </Link>
        </Heading>
        <p className="mt-2 text-[0.95rem] leading-7 text-slate">{item.description}</p>
        <div className="mt-auto pt-5">
          {author && (
            <Link href={authorPath(author.slug)} className={cn(innerLink, "font-heading text-sm font-semibold text-navy")}>
              {author.name}
            </Link>
          )}
          <ContentMeta item={item} className="mt-1 text-slate" />
          <ReadLabel className="mt-5">{t(`read.${item.kind}`)}</ReadLabel>
        </div>
      </div>
    </article>
  );
}

/** The large card at the top of a landing page. */
export async function FeatureCard({ item, label }: { item: ContentItem; label: string }) {
  const { t, author, category } = await cardData(item);
  return (
    <article className="group relative grid overflow-hidden rounded-2xl border border-line bg-white shadow-soft transition-shadow duration-300 hover:shadow-lift lg:grid-cols-2">
      <Photo
        id={item.cover.photo}
        decorative
        sizes="(min-width: 1280px) 610px, (min-width: 1024px) 46vw, 92vw"
        className="aspect-[3/2] lg:aspect-auto lg:min-h-[27rem]"
        imageClassName="transition-transform duration-500 group-hover:scale-[1.02]"
      />
      <div className="flex flex-col justify-center p-7 sm:p-10 lg:p-12">
        <div className="flex flex-wrap items-center gap-3">
          <p className="font-heading text-sm font-semibold text-blue">
            {label}
            {category && (
              <>
                {" · "}
                <Link href={categoryPath(item.kind, category.slug)} className={innerLink}>
                  {category.name}
                </Link>
              </>
            )}
          </p>
          {item.status === "demo" && <SampleBadge />}
        </div>
        <h3 className={cn("mt-4 text-3xl leading-tight font-extrabold text-navy sm:text-4xl", item.kind === "devotional" && "font-serif font-semibold tracking-normal")}>
          <Link href={contentPath(item)} className={coverLink}>
            {item.title}
          </Link>
        </h3>
        <p className="mt-4 text-lg leading-8 text-slate">{item.description}</p>
        {author && (
          <Link href={authorPath(author.slug)} className={cn(innerLink, "mt-6 w-fit font-heading text-sm font-semibold text-navy")}>
            {author.name}
          </Link>
        )}
        <ContentMeta item={item} className="mt-1 text-slate" />
        <ReadLabel className="mt-7 h-11 border-navy bg-navy px-5 text-white group-hover:bg-navy-deep">{t(`read.${item.kind}`)}</ReadLabel>
      </div>
    </article>
  );
}

/** A title with a small photo, for numbered and side lists. */
export async function ContentRow({ item, number }: { item: ContentItem; number?: number }) {
  return (
    <article className="group relative flex items-center gap-5 py-5">
      {number !== undefined && (
        <span aria-hidden="true" className="w-8 shrink-0 text-center font-serif text-3xl text-gold">
          {number}
        </span>
      )}
      <div className="min-w-0 flex-1">
        <h3 className={cn("text-lg leading-snug font-bold text-navy", item.kind === "devotional" && "font-serif tracking-normal")}>
          <Link href={contentPath(item)} className={coverLink}>
            {item.title}
          </Link>
        </h3>
        <ContentMeta item={item} className="mt-1.5 text-slate" />
      </div>
      <Photo id={item.cover.photo} decorative sizes="96px" className="size-20 shrink-0 rounded-xl sm:size-24" />
    </article>
  );
}

export function ContentGrid({ items, headingLevel }: { items: ContentItem[]; headingLevel?: 2 | 3 }) {
  return (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => (
        <li key={`${item.kind}/${item.slug}`}>
          <ContentCard item={item} headingLevel={headingLevel} />
        </li>
      ))}
    </ul>
  );
}
