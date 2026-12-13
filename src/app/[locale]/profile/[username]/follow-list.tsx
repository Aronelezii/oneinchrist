import { ArrowLeft, UsersRound } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { EmptyState } from "@/components/social/empty-state";
import { PersonRow } from "@/components/social/person-row";
import { RemoveFollowerButton } from "@/components/social/remove-follower-button";
import { SocialPageHeader } from "@/components/social/page-header";
import { Link } from "@/i18n/navigation";
import { getFollowList } from "@/lib/social/queries";
import { getViewer } from "@/lib/social/viewer";
import { followListPath, memberProfilePath } from "@/lib/site";
import { ProfileNotAvailable } from "./not-available";
import { loadProfileCard } from "./profile-data";

/** Followers or following of a member. Private profiles are never listed. */
export async function FollowList({ username: raw, kind, before }: { username: string; kind: "followers" | "following"; before?: string }) {
  const [profile, viewer, t] = await Promise.all([loadProfileCard(raw), getViewer(), getTranslations("Social.profile")]);
  if (!profile) return <ProfileNotAvailable />;
  const list = await getFollowList(profile.username, kind, before);
  const ownFollowers = profile.is_owner && kind === "followers";

  return (
    <>
      <title>{t(`${kind}Title`, { name: profile.full_name })}</title>
      <meta name="robots" content="noindex, follow" />
      <Link
        href={memberProfilePath(profile.username)}
        className="mb-4 inline-flex items-center gap-2 rounded-full px-3 py-2 font-heading text-sm font-semibold text-navy hover:bg-white"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        {t("backToProfile", { name: profile.full_name })}
      </Link>
      <SocialPageHeader title={t(`${kind}Title`, { name: profile.full_name })} description={t(`${kind}Hint`)} />
      <nav aria-label={t("listsLabel")} className="mb-5 flex gap-2">
        {(["followers", "following"] as const).map((k) => (
          <Link
            key={k}
            href={followListPath(profile.username, k)}
            aria-current={k === kind ? "page" : undefined}
            className="inline-flex h-9 items-center rounded-full border border-line bg-white px-4 font-heading text-sm font-semibold text-slate hover:text-navy aria-[current=page]:border-navy aria-[current=page]:bg-navy aria-[current=page]:text-white"
          >
            {t(k === "followers" ? "followers" : "followingCount", {
              count: k === "followers" ? profile.follower_count : profile.following_count,
            })}
          </Link>
        ))}
      </nav>
      {list.people.length === 0 ? (
        <EmptyState icon={UsersRound} title={t(`${kind}Empty`)} />
      ) : (
        <ul className="divide-y divide-line rounded-2xl border border-line bg-white shadow-soft">
          {list.people.map((person) => (
            <li key={person.id} className="flex flex-col gap-2 p-4 sm:p-5">
              <PersonRow person={person} viewerId={viewer?.id ?? null} />
              {ownFollowers && (
                <div className="flex justify-end">
                  <RemoveFollowerButton userId={person.id} name={person.name} />
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
      {list.nextCursor && (
        <div className="mt-6 text-center">
          <Link
            href={`${followListPath(profile.username, kind)}?before=${encodeURIComponent(list.nextCursor)}`}
            className="inline-flex h-11 items-center rounded-full border border-line bg-white px-5 font-heading text-sm font-semibold text-navy hover:bg-canvas"
          >
            {t("older")}
          </Link>
        </div>
      )}
    </>
  );
}
