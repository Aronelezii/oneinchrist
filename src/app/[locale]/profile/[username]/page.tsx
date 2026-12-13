import { FileText, PencilLine, UserX } from "lucide-react";
import type { Metadata } from "next";
import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { PanelSkeleton } from "@/components/account/account-ui";
import { ProfileView } from "@/components/account/profile-view";
import { ButtonLink } from "@/components/shared/button-link";
import { EmptyState } from "@/components/social/empty-state";
import { FeedSection } from "@/components/social/feed-section";
import { FeedSkeleton } from "@/components/social/feed-skeleton";
import { FollowButton } from "@/components/social/follow-button";
import { ProfileMenu, UnblockButton } from "@/components/social/profile-menu";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { buildPrivatePageMetadata } from "@/lib/metadata";
import { getViewer } from "@/lib/social/viewer";
import { accountRoutes, followListPath, socialRoutes } from "@/lib/site";
import { countryName } from "@/lib/validation/countries";
import { ProfileNotAvailable } from "./not-available";
import { loadProfileCard } from "./profile-data";

export async function generateMetadata({ params }: PageProps<"/[locale]/profile/[username]">): Promise<Metadata> {
  const { locale } = await params;
  // Indexing is decided per profile below, from the owner's privacy settings.
  return buildPrivatePageMetadata({ locale: locale as AppLocale, page: "memberProfile", index: true });
}

/** Visibility is enforced by public.get_profile_card() in the database. */
async function MemberProfile({ params }: { params: PageProps<"/[locale]/profile/[username]">["params"] }) {
  const { username } = await params;
  const [profile, viewer, t, tSocial, format, locale] = await Promise.all([
    loadProfileCard(username),
    getViewer(),
    getTranslations("Account"),
    getTranslations("Social.profile"),
    getFormatter(),
    getLocale(),
  ]);
  if (!profile) return <ProfileNotAvailable />;

  const location = [profile.city, countryName(profile.country, locale)].filter(Boolean).join(", ") || null;
  const stat = (count: number, label: string, href?: string) => {
    const body = (
      <>
        <span className="font-heading text-lg font-extrabold text-navy">{format.number(count)}</span>{" "}
        <span className="text-slate">{label}</span>
      </>
    );
    return href ? (
      <Link href={href} className="rounded-lg hover:underline">
        {body}
      </Link>
    ) : (
      <span>{body}</span>
    );
  };

  return (
    <>
      {!profile.indexable && <meta name="robots" content="noindex, nofollow" />}
      <title>{`${profile.full_name} (@${profile.username}) · One in Christ`}</title>
      {profile.is_owner && (
        <p className="mb-5 rounded-xl bg-white px-4 py-3 text-sm text-slate shadow-soft">
          {profile.visibility === "private" ? t("memberProfile.ownerPrivate") : t("memberProfile.ownerNote")}
        </p>
      )}
      <ProfileView
        name={profile.full_name}
        username={profile.username}
        avatarUrl={profile.avatarUrl}
        avatarAlt={t("avatar.alt", { name: profile.full_name })}
        bio={profile.viewer_blocked ? null : profile.bio}
        location={profile.viewer_blocked ? null : location}
        joined={t("memberProfile.joined", {
          date: format.dateTime(new Date(profile.joined_at), { year: "numeric", month: "long" }),
        })}
        badges={
          profile.follows_viewer && !profile.is_owner ? (
            <span className="rounded-full bg-canvas px-3 py-1 text-sm font-semibold text-navy">{tSocial("followsYou")}</span>
          ) : undefined
        }
        actions={
          profile.is_owner ? (
            <>
              <ButtonLink href={accountRoutes.settingsProfile} variant="outline" size="sm">
                <PencilLine aria-hidden="true" />
                {t("memberProfile.editLink")}
              </ButtonLink>
              <ButtonLink href={socialRoutes.create} size="sm">
                {tSocial("newPost")}
              </ButtonLink>
            </>
          ) : (
            <>
              {!profile.viewer_blocked && profile.visibility !== "private" && (
                <FollowButton
                  userId={profile.id}
                  username={profile.username}
                  name={profile.full_name}
                  initialFollowing={profile.viewer_follows}
                  signedIn={viewer !== null}
                />
              )}
              <ProfileMenu
                userId={profile.id}
                username={profile.username}
                name={profile.full_name}
                muted={profile.viewer_muted}
                blocked={profile.viewer_blocked}
                signedIn={viewer !== null}
              />
            </>
          )
        }
        stats={
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-[0.95rem]">
            {stat(profile.post_count, tSocial("posts", { count: profile.post_count }))}
            {stat(profile.follower_count, tSocial("followers", { count: profile.follower_count }), followListPath(profile.username, "followers"))}
            {stat(profile.following_count, tSocial("followingCount", { count: profile.following_count }), followListPath(profile.username, "following"))}
          </div>
        }
      />

      <section aria-labelledby="profile-posts" className="mt-8">
        <h2 id="profile-posts" className="mb-4 font-heading text-xl font-bold text-navy">
          {profile.is_owner ? tSocial("yourPosts") : tSocial("postsBy", { name: profile.full_name })}
        </h2>
        {profile.viewer_blocked ? (
          <EmptyState icon={UserX} title={tSocial("blockedTitle")} action={<UnblockButton userId={profile.id} name={profile.full_name} />}>
            {tSocial("blockedText")}
          </EmptyState>
        ) : (
          <Suspense fallback={<FeedSkeleton count={2} />}>
            <FeedSection
              request={{ feed: "author", author: profile.username }}
              viewer={viewer}
              headingLevel={3}
              empty={
                <EmptyState
                  icon={FileText}
                  title={profile.is_owner ? tSocial("noOwnPostsTitle") : tSocial("noPostsTitle")}
                  action={
                    profile.is_owner ? (
                      <ButtonLink href={socialRoutes.create} size="default">
                        {tSocial("newPost")}
                      </ButtonLink>
                    ) : undefined
                  }
                >
                  {profile.is_owner ? tSocial("noOwnPostsText") : tSocial("noPostsText")}
                </EmptyState>
              }
            />
          </Suspense>
        )}
      </section>
    </>
  );
}

export default function MemberProfilePage({ params }: PageProps<"/[locale]/profile/[username]">) {
  return (
    <Suspense fallback={<PanelSkeleton rows={3} />}>
      <MemberProfile params={params} />
    </Suspense>
  );
}
