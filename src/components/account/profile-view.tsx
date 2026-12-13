import { CalendarDays, MapPin } from "lucide-react";
import { UserAvatar } from "./user-avatar";

/** Profile header card shared by "My profile" and public member pages. */
export function ProfileView({
  name,
  username,
  avatarUrl,
  avatarAlt,
  bio,
  location,
  joined,
  emptyBio,
  badges,
  actions,
  stats,
  headingLevel = 1,
}: {
  name: string;
  username: string | null;
  avatarUrl: string | null;
  avatarAlt: string;
  bio: string | null;
  location: string | null;
  joined: string;
  emptyBio?: React.ReactNode;
  badges?: React.ReactNode;
  actions?: React.ReactNode;
  /** Follower, following and post counts. */
  stats?: React.ReactNode;
  headingLevel?: 1 | 2;
}) {
  const Heading = `h${headingLevel}` as const;
  return (
    <article className="overflow-hidden rounded-2xl border border-line bg-white shadow-soft">
      <div aria-hidden="true" className="relative h-28 overflow-hidden bg-navy sm:h-36">
        <div className="absolute inset-0 bg-grain opacity-50" />
        <div className="absolute -top-16 -right-10 size-56 rounded-full border border-white/10" />
        <div className="absolute -top-6 right-16 size-28 rounded-full border border-gold/25" />
      </div>
      <div className="px-6 pb-8 sm:px-10">
        <div className="relative -mt-12 flex flex-col gap-5 sm:-mt-14 sm:flex-row sm:items-end sm:justify-between">
          <UserAvatar
            url={avatarUrl}
            name={name}
            alt={avatarAlt}
            size={112}
            className="border-4 border-white shadow-soft"
          />
          {actions && <div className="flex flex-wrap gap-2 sm:pb-1">{actions}</div>}
        </div>
        <Heading className="mt-5 text-3xl font-extrabold text-navy">{name}</Heading>
        {username && <p className="mt-1 font-medium text-slate">@{username}</p>}
        {badges && <div className="mt-4 flex flex-wrap gap-2">{badges}</div>}
        <div className="mt-6 max-w-2xl">
          {bio ? (
            <p className="text-lg leading-8 whitespace-pre-line text-ink/85">{bio}</p>
          ) : (
            emptyBio && <p className="leading-7 text-slate italic">{emptyBio}</p>
          )}
        </div>
        <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-[0.95rem] text-slate">
          {location && (
            <li className="flex items-center gap-2">
              <MapPin aria-hidden="true" className="size-4" />
              {location}
            </li>
          )}
          <li className="flex items-center gap-2">
            <CalendarDays aria-hidden="true" className="size-4" />
            {joined}
          </li>
        </ul>
        {stats && <div className="mt-6 border-t border-line pt-5">{stats}</div>}
      </div>
    </article>
  );
}
