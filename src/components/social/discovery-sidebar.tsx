import { Hash, ShieldCheck } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { popularHashtags, suggestPeople } from "@/lib/social/queries";
import { getViewer } from "@/lib/social/viewer";
import { hashtagPath, socialRoutes } from "@/lib/site";
import { PersonRow } from "./person-row";
import { SearchForm } from "./search-form";

/** Right-hand column: search, hashtags used this week, members to discover. */
export async function DiscoverySidebar() {
  const t = await getTranslations("Social.discovery");
  const [viewer, tags, people] = await Promise.all([getViewer(), popularHashtags(7, 8), suggestPeople(4)]);
  return (
    <>
      <SearchForm />
      {tags.length > 0 && (
        <section aria-labelledby="discovery-tags" className="rounded-2xl border border-line bg-white p-5 shadow-soft">
          <h2 id="discovery-tags" className="font-heading font-bold text-navy">
            {t("tagsTitle")}
          </h2>
          <p className="mt-1 text-xs leading-5 text-slate">{t("tagsHint")}</p>
          <ul className="mt-3 space-y-1">
            {tags.map((tag) => (
              <li key={tag.name}>
                <Link href={hashtagPath(tag.name)} className="-mx-2 flex items-center gap-2 rounded-xl px-2 py-1.5 hover:bg-canvas">
                  <Hash aria-hidden="true" className="size-4 text-gold" />
                  <span className="min-w-0 flex-1 truncate font-heading text-sm font-semibold text-navy">{tag.name}</span>
                  <span className="text-xs text-slate">{t("posts", { count: tag.postCount })}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      {people.length > 0 && (
        <section aria-labelledby="discovery-people" className="rounded-2xl border border-line bg-white p-5 shadow-soft">
          <h2 id="discovery-people" className="font-heading font-bold text-navy">
            {t("peopleTitle")}
          </h2>
          <p className="mt-1 text-xs leading-5 text-slate">{t("peopleHint")}</p>
          <ul className="mt-4 space-y-4">
            {people.map((person) => (
              <li key={person.id}>
                <PersonRow person={person} viewerId={viewer?.id ?? null} compact />
              </li>
            ))}
          </ul>
        </section>
      )}
      <Link
        href={socialRoutes.guidelines}
        className="flex items-start gap-3 rounded-2xl border border-gold/40 bg-gold-soft/40 p-5 transition-colors hover:bg-gold-soft/60"
      >
        <ShieldCheck aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-[#7a5f22]" />
        <span>
          <span className="block font-heading text-sm font-bold text-navy">{t("guidelinesTitle")}</span>
          <span className="mt-1 block text-sm leading-6 text-ink/75">{t("guidelinesText")}</span>
        </span>
      </Link>
    </>
  );
}

export function DiscoverySidebarSkeleton() {
  return (
    <div aria-hidden="true" className="space-y-5">
      <div className="h-12 animate-pulse rounded-full bg-white motion-reduce:animate-none" />
      <div className="h-56 animate-pulse rounded-2xl bg-white motion-reduce:animate-none" />
    </div>
  );
}
