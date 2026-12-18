import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { Pagination } from "@/components/bible/pagination";
import { FeedSkeleton } from "@/components/social/feed-skeleton";
import { Container } from "@/components/shared/container";
import { pageParam } from "@/lib/bible/validation";
import { kindRoute } from "@/lib/content/paths";
import { browseContent } from "@/lib/content/repository";
import type { ContentKind } from "@/lib/content/types";
import { cn } from "@/lib/utils";
import { ContentGrid } from "./content-card";

/** A titled part of a landing page. */
export function LandingSection({
  id,
  title,
  description,
  tone = "white",
  className,
  children,
}: {
  id: string;
  title: string;
  description?: string;
  tone?: "white" | "canvas";
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={cn("scroll-mt-18 py-14 sm:py-18", tone === "white" ? "bg-white" : "bg-canvas", className)}>
      <Container>
        <h2 id={`${id}-title`} className="text-[1.75rem] font-extrabold text-navy sm:text-4xl">
          {title}
        </h2>
        {description && <p className="mt-3 max-w-2xl leading-7 text-slate">{description}</p>}
        <div className="mt-8">{children}</div>
      </Container>
    </section>
  );
}

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

async function BrowseResults({ kind, searchParams }: { kind: ContentKind; searchParams: SearchParams }) {
  const { page } = await searchParams;
  const result = await browseContent({ kind, page: pageParam(page) });
  return (
    <>
      <ContentGrid items={result.items} />
      <Pagination page={result.page} pages={result.pages} path={kindRoute(kind)} hash="browse" />
    </>
  );
}

/** Everything of one kind, in pages. */
export async function BrowseAll({ kind, searchParams }: { kind: ContentKind; searchParams: SearchParams }) {
  const t = await getTranslations(`Content.${kind}s`);
  return (
    <LandingSection id="browse" title={t("browse")}>
      <Suspense fallback={<FeedSkeleton count={2} />}>
        <BrowseResults kind={kind} searchParams={searchParams} />
      </Suspense>
    </LandingSection>
  );
}
