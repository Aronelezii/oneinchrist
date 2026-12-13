import { UserAvatar } from "@/components/account/user-avatar";
import { Link } from "@/i18n/navigation";
import type { PersonView } from "@/lib/social/types";
import { memberProfilePath } from "@/lib/site";
import { FollowButton } from "./follow-button";

/** A member in a list (search results, followers, suggestions). */
export function PersonRow({
  person,
  viewerId,
  compact = false,
  showBio = true,
}: {
  person: PersonView;
  viewerId: string | null;
  compact?: boolean;
  showBio?: boolean;
}) {
  const href = memberProfilePath(person.username);
  return (
    <div className="flex items-center gap-3">
      <Link href={href} tabIndex={-1} aria-hidden="true" className="shrink-0">
        <UserAvatar url={person.avatarUrl} name={person.name} size={compact ? 40 : 48} />
      </Link>
      <div className="min-w-0 flex-1">
        <Link href={href} className="block truncate font-heading font-bold text-navy hover:underline">
          {person.name}
        </Link>
        <p className="truncate text-sm text-slate">@{person.username}</p>
        {showBio && person.bio && !compact && <p className="mt-1 line-clamp-2 text-sm leading-6 text-ink/80">{person.bio}</p>}
      </div>
      {viewerId !== person.id && (
        <FollowButton
          userId={person.id}
          username={person.username}
          name={person.name}
          initialFollowing={person.viewerFollows}
          signedIn={viewerId !== null}
        />
      )}
    </div>
  );
}
