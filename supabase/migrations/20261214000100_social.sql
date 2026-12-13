-- =============================================================================
-- One in Christ — Phase 4: Christian social network
-- =============================================================================
-- Builds on Phase 3 (profiles, user_settings, user_roles, notifications).
--
-- Security model
--   * Every table has Row Level Security. anon/authenticated get no table
--     privileges by default; only the columns users may write are granted.
--   * Who may see a post is decided in ONE place: public.post_visible_to().
--     It combines the post's status and visibility, the author's profile
--     visibility, follows and blocks. RLS policies, storage policies and the
--     read functions all call it.
--   * Counters, hashtags, notifications and moderation records are written by
--     triggers and security-definer functions, never directly by clients.
--   * Moderation goes through public.moderate_content(), which checks the
--     caller's roles in the database and writes an audit record.
--   * Rate limits and duplicate checks live in the database so they hold
--     across every server instance.
-- =============================================================================

create extension if not exists pg_trgm with schema extensions;

-- -----------------------------------------------------------------------------
-- Types
-- -----------------------------------------------------------------------------
create type public.post_category as enum (
  'faith',
  'testimonies',
  'bible_verses',
  'encouragement',
  'prayer_encouragement',
  'bible_study',
  'worship',
  'christian_living',
  'evangelism',
  'questions'
);

create type public.post_type as enum ('text', 'image', 'bible_verse', 'testimony');

-- public:    anyone allowed to see the author's profile
-- followers: the author's followers
-- private:   only the author
create type public.post_visibility as enum ('public', 'followers', 'private');

create type public.content_status as enum ('published', 'pending_review', 'hidden', 'removed');

create type public.report_target as enum ('post', 'comment', 'profile');

create type public.report_reason as enum (
  'harassment',
  'hate',
  'spam',
  'impersonation',
  'sexual',
  'misinformation',
  'scam',
  'other'
);

create type public.report_status as enum ('open', 'dismissed', 'actioned');

create type public.moderation_action_type as enum (
  'dismiss_report',
  'hide_post',
  'remove_post',
  'restore_post',
  'hide_comment',
  'remove_comment',
  'restore_comment',
  'restrict_account',
  'lift_restriction'
);

create type public.appeal_status as enum ('open', 'upheld', 'reversed');

-- -----------------------------------------------------------------------------
-- Profiles: counters and account restriction (not writable by users)
-- -----------------------------------------------------------------------------
alter table public.profiles
  add column follower_count integer not null default 0,
  add column following_count integer not null default 0,
  add column post_count integer not null default 0,
  -- Set by administrators through moderate_content('restrict_account').
  -- While in the future, the account cannot publish posts or comments.
  add column restricted_until timestamptz;

create index profiles_username_trgm_idx
  on public.profiles using gin (username extensions.gin_trgm_ops);
create index profiles_full_name_trgm_idx
  on public.profiles using gin (lower(full_name) extensions.gin_trgm_ops);

-- -----------------------------------------------------------------------------
-- posts
-- -----------------------------------------------------------------------------
create table public.posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  content text not null default '',
  category public.post_category not null,
  post_type public.post_type not null default 'text',
  visibility public.post_visibility not null default 'public',
  status public.content_status not null default 'published',
  -- Scripture reference for Bible verse posts, e.g. "John 3:16".
  verse_reference text,
  like_count integer not null default 0,
  comment_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  edited_at timestamptz,
  search tsvector generated always as (
    to_tsvector('simple', coalesce(verse_reference, '') || ' ' || content)
  ) stored,

  constraint posts_content_length check (char_length(content) <= 3000),
  constraint posts_not_empty check (post_type = 'image' or char_length(btrim(content)) > 0),
  constraint posts_verse_reference_length
    check (verse_reference is null or char_length(btrim(verse_reference)) between 1 and 80),
  constraint posts_bible_verse_reference
    check (post_type <> 'bible_verse' or verse_reference is not null)
);

create index posts_feed_idx on public.posts (created_at desc, id desc) where status = 'published';
create index posts_author_idx on public.posts (user_id, created_at desc, id desc);
create index posts_category_idx on public.posts (category, created_at desc, id desc) where status = 'published';
create index posts_popular_idx on public.posts (created_at, like_count) where status = 'published' and visibility = 'public';
create index posts_search_idx on public.posts using gin (search);

create trigger posts_set_updated_at
  before update on public.posts
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- post_media: images attached to a post (files live in the post-media bucket)
-- -----------------------------------------------------------------------------
create table public.post_media (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  storage_path text not null unique,
  media_type text not null,
  alt_text text,
  width integer,
  height integer,
  position smallint not null default 0,
  created_at timestamptz not null default now(),

  constraint post_media_type check (media_type in ('image/webp', 'image/jpeg', 'image/png')),
  constraint post_media_alt_length check (alt_text is null or char_length(alt_text) <= 300),
  constraint post_media_position check (position between 0 and 3),
  constraint post_media_dimensions check (
    (width is null or width between 1 and 10000) and (height is null or height between 1 and 10000)
  ),
  constraint post_media_path check (
    storage_path ~ (
      '^' || user_id::text || '/' || post_id::text || '/[A-Za-z0-9_-]{8,64}\.(webp|jpg|png)$'
    )
  ),
  constraint post_media_unique_position unique (post_id, position)
);

create index post_media_post_idx on public.post_media (post_id, position);

-- -----------------------------------------------------------------------------
-- likes: one per user per post
-- -----------------------------------------------------------------------------
create table public.likes (
  id bigint generated always as identity primary key,
  post_id uuid not null references public.posts (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),

  constraint likes_unique unique (post_id, user_id)
);

create index likes_user_idx on public.likes (user_id, created_at desc);

-- -----------------------------------------------------------------------------
-- comments: one level of replies
-- -----------------------------------------------------------------------------
create table public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  parent_comment_id uuid references public.comments (id) on delete cascade,
  content text not null,
  status public.content_status not null default 'published',
  reply_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  edited_at timestamptz,

  constraint comments_content_length check (char_length(btrim(content)) between 1 and 1000)
);

create index comments_thread_idx on public.comments (post_id, parent_comment_id, created_at, id);
create index comments_parent_idx on public.comments (parent_comment_id, created_at, id)
  where parent_comment_id is not null;
create index comments_user_idx on public.comments (user_id, created_at desc);

create trigger comments_set_updated_at
  before update on public.comments
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- follows
-- -----------------------------------------------------------------------------
create table public.follows (
  id bigint generated always as identity primary key,
  follower_id uuid not null references public.profiles (id) on delete cascade,
  following_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),

  constraint follows_unique unique (follower_id, following_id),
  constraint follows_not_self check (follower_id <> following_id)
);

create index follows_following_idx on public.follows (following_id, created_at desc);
create index follows_follower_idx on public.follows (follower_id, created_at desc);

-- -----------------------------------------------------------------------------
-- bookmarks: private to their owner
-- -----------------------------------------------------------------------------
create table public.bookmarks (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  post_id uuid not null references public.posts (id) on delete cascade,
  created_at timestamptz not null default now(),

  constraint bookmarks_unique unique (user_id, post_id)
);

create index bookmarks_user_idx on public.bookmarks (user_id, created_at desc, post_id);

-- -----------------------------------------------------------------------------
-- hashtags (maintained by a trigger on posts)
-- -----------------------------------------------------------------------------
create table public.hashtags (
  id bigint generated always as identity primary key,
  name text not null unique,
  created_at timestamptz not null default now(),

  constraint hashtags_name_format check (name ~ '^[[:alnum:]_]{1,50}$' and name = lower(name))
);

create index hashtags_name_trgm_idx on public.hashtags using gin (name extensions.gin_trgm_ops);

create table public.post_hashtags (
  post_id uuid not null references public.posts (id) on delete cascade,
  hashtag_id bigint not null references public.hashtags (id) on delete cascade,
  primary key (post_id, hashtag_id)
);

create index post_hashtags_hashtag_idx on public.post_hashtags (hashtag_id, post_id);

-- -----------------------------------------------------------------------------
-- blocks and mutes
-- -----------------------------------------------------------------------------
create table public.blocks (
  blocker_id uuid not null references public.profiles (id) on delete cascade,
  blocked_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  constraint blocks_not_self check (blocker_id <> blocked_id)
);

create index blocks_blocked_idx on public.blocks (blocked_id, blocker_id);

create table public.mutes (
  muter_id uuid not null references public.profiles (id) on delete cascade,
  muted_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (muter_id, muted_id),
  constraint mutes_not_self check (muter_id <> muted_id)
);

-- -----------------------------------------------------------------------------
-- reports, moderation_actions, moderation_appeals
-- -----------------------------------------------------------------------------
create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid references public.profiles (id) on delete set null,
  target_type public.report_target not null,
  target_id uuid not null,
  -- Owner of the reported content; filled in by a trigger.
  target_user_id uuid references public.profiles (id) on delete set null,
  reason public.report_reason not null,
  details text,
  status public.report_status not null default 'open',
  assigned_moderator_id uuid references public.profiles (id) on delete set null,
  resolution_note text,
  created_at timestamptz not null default now(),
  resolved_at timestamptz,

  constraint reports_details_length check (details is null or char_length(details) <= 1000),
  constraint reports_resolution_length check (resolution_note is null or char_length(resolution_note) <= 1000)
);

-- One open report per person per item: no unlimited duplicates.
create unique index reports_one_open_per_reporter
  on public.reports (reporter_id, target_type, target_id) where status = 'open';
create index reports_queue_idx on public.reports (status, created_at);
create index reports_target_idx on public.reports (target_type, target_id);
create index reports_reporter_idx on public.reports (reporter_id, created_at desc);

create table public.moderation_actions (
  id uuid primary key default gen_random_uuid(),
  moderator_id uuid references public.profiles (id) on delete set null,
  target_type public.report_target not null,
  target_id uuid not null,
  target_user_id uuid references public.profiles (id) on delete set null,
  action public.moderation_action_type not null,
  reason text,
  report_id uuid references public.reports (id) on delete set null,
  created_at timestamptz not null default now(),

  constraint moderation_actions_reason_length check (reason is null or char_length(reason) <= 1000)
);

create index moderation_actions_created_idx on public.moderation_actions (created_at desc);
create index moderation_actions_target_idx on public.moderation_actions (target_type, target_id);
create index moderation_actions_user_idx on public.moderation_actions (target_user_id, created_at desc);

create table public.moderation_appeals (
  id uuid primary key default gen_random_uuid(),
  action_id uuid not null unique references public.moderation_actions (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  message text not null,
  status public.appeal_status not null default 'open',
  reviewed_by uuid references public.profiles (id) on delete set null,
  resolution_note text,
  created_at timestamptz not null default now(),
  resolved_at timestamptz,

  constraint appeals_message_length check (char_length(btrim(message)) between 1 and 1000),
  constraint appeals_resolution_length check (resolution_note is null or char_length(resolution_note) <= 1000)
);

create index moderation_appeals_status_idx on public.moderation_appeals (status, created_at);

-- -----------------------------------------------------------------------------
-- notifications: extend the Phase 3 table with typed social notifications
-- -----------------------------------------------------------------------------
-- Social notifications store references (actor, post, comment, action) and are
-- rendered from translation files, so `title` becomes optional.
alter table public.notifications
  alter column title drop not null,
  drop constraint notifications_title_length,
  add constraint notifications_title_length
    check (title is null or char_length(title) between 1 and 200),
  add column actor_id uuid references public.profiles (id) on delete cascade,
  add column post_id uuid references public.posts (id) on delete cascade,
  add column comment_id uuid references public.comments (id) on delete cascade,
  add column action_id uuid references public.moderation_actions (id) on delete cascade;

-- No duplicate like or follow notifications (e.g. after unlike and like again).
create unique index notifications_like_once
  on public.notifications (user_id, actor_id, post_id) where type = 'post_like';
create unique index notifications_follow_once
  on public.notifications (user_id, actor_id) where type = 'new_follower';

-- =============================================================================
-- Access helpers (security definer, so they can read settings, follows and
-- blocks that the caller cannot read directly)
-- =============================================================================
create function public.is_blocked_between(p_a uuid, p_b uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select p_a is not null and p_b is not null and exists (
    select 1 from public.blocks b
    where (b.blocker_id = p_a and b.blocked_id = p_b)
       or (b.blocker_id = p_b and b.blocked_id = p_a)
  );
$$;

create function public.is_restricted(p_user uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = p_user and p.restricted_until is not null and p.restricted_until > now()
  );
$$;

-- Whether p_viewer may see p_owner's profile (and therefore their name and
-- photo next to content). Private profiles are visible only to their owner.
-- If the owner blocked the viewer, the profile is hidden from the viewer.
create function public.profile_visible_to(p_owner uuid, p_viewer uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select case
    when p_viewer is not null and p_owner = p_viewer then true
    else exists (
      select 1 from public.user_settings s
      where s.user_id = p_owner
        and (s.profile_visibility = 'public'
             or (s.profile_visibility = 'members' and p_viewer is not null))
    )
    and not exists (
      select 1 from public.blocks b where b.blocker_id = p_owner and b.blocked_id = p_viewer
    )
  end;
$$;

-- THE visibility rule for posts:
--   * the author always sees their own posts (including moderated ones);
--   * everyone else sees only published posts,
--     whose author's profile they may see,
--     with no block between them,
--     and: public posts, or followers-only posts if they follow the author.
--   * private posts are visible only to the author.
create function public.post_visible_to(
  p_author uuid,
  p_visibility public.post_visibility,
  p_status public.content_status,
  p_viewer uuid
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select case
    when p_viewer is not null and p_author = p_viewer then true
    when p_status <> 'published' then false
    when p_visibility = 'private' then false
    else public.profile_visible_to(p_author, p_viewer)
      and not public.is_blocked_between(p_author, p_viewer)
      and (
        p_visibility = 'public'
        or (p_viewer is not null and exists (
          select 1 from public.follows f
          where f.follower_id = p_viewer and f.following_id = p_author
        ))
      )
  end;
$$;

create function public.can_view_post(p_post_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.posts p
    where p.id = p_post_id
      and public.post_visible_to(p.user_id, p.visibility, p.status, auth.uid())
  );
$$;

create function public.comment_visible_to(
  p_post_id uuid,
  p_author uuid,
  p_status public.content_status,
  p_viewer uuid
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select
    (p_status = 'published' or (p_viewer is not null and p_author = p_viewer))
    and not public.is_blocked_between(p_author, p_viewer)
    and exists (
      select 1 from public.posts p
      where p.id = p_post_id
        and public.post_visible_to(p.user_id, p.visibility, p.status, p_viewer)
    );
$$;

-- Storage helper: may the current user read this post-media object?
create function public.can_view_post_media(p_name text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.post_media m
    join public.posts p on p.id = m.post_id
    where m.storage_path = p_name
      and public.post_visible_to(p.user_id, p.visibility, p.status, auth.uid())
  );
$$;

-- Whether a member can be followed: their profile is not private.
create function public.profile_accepts_follows(p_user uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.user_settings s
    where s.user_id = p_user and s.profile_visibility <> 'private'
  );
$$;

-- Whether the current user may appeal a moderation action: it must concern
-- their own content or account, and be an action that can be reversed.
create function public.can_appeal_action(p_action uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.moderation_actions ma
    where ma.id = p_action
      and ma.target_user_id = auth.uid()
      and ma.action in ('hide_post', 'remove_post', 'hide_comment', 'remove_comment', 'restrict_account')
  );
$$;

-- Interests chosen in onboarding, mapped to post categories for "For You".
create function public.interest_categories(p_interests text[])
returns public.post_category[]
language sql
immutable
set search_path = ''
as $$
  select coalesce(array_agg(distinct c), '{}')
  from unnest(p_interests) as i(interest)
  cross join lateral unnest(case i.interest
    when 'bible_study' then array['bible_study', 'bible_verses']::public.post_category[]
    when 'prayer' then array['prayer_encouragement', 'encouragement']::public.post_category[]
    when 'community' then array['questions', 'christian_living']::public.post_category[]
    when 'discipleship' then array['faith', 'christian_living']::public.post_category[]
    when 'evangelism' then array['evangelism', 'testimonies']::public.post_category[]
    when 'videos' then array['worship']::public.post_category[]
    when 'church_ministry' then array['christian_living', 'faith']::public.post_category[]
    else array[]::public.post_category[]
  end) as c;
$$;

-- =============================================================================
-- Integrity, rate-limit and counter triggers
-- =============================================================================

-- Posts: rate limit, duplicate check, edit timestamp
create function public.posts_before_write()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    if (select count(*) from public.posts p
        where p.user_id = new.user_id and p.created_at > now() - interval '10 minutes') >= 10 then
      raise exception 'oic:rate_limited' using errcode = 'P0001';
    end if;
    if btrim(new.content) <> '' and exists (
      select 1 from public.posts p
      where p.user_id = new.user_id
        and p.content = new.content
        and p.created_at > now() - interval '1 hour'
    ) then
      raise exception 'oic:duplicate_post' using errcode = 'P0001';
    end if;
  elsif tg_op = 'UPDATE' then
    if new.content is distinct from old.content
       or new.verse_reference is distinct from old.verse_reference then
      new.edited_at := now();
    end if;
  end if;
  return new;
end;
$$;

create trigger posts_before_write
  before insert or update on public.posts
  for each row execute function public.posts_before_write();

-- Posts: keep hashtags in sync with the content (max 10 per post)
create function public.posts_sync_hashtags()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_tags text[];
begin
  if tg_op = 'UPDATE' and new.content is not distinct from old.content then
    return null;
  end if;

  select coalesce(array_agg(tag), '{}') into v_tags
  from (
    select distinct lower(m[2]) as tag
    from regexp_matches(
      new.content,
      '(^|[^[:alnum:]_&/])#([[:alnum:]_]{1,50})(?![[:alnum:]_])',
      'g'
    ) as m
    limit 10
  ) t;

  delete from public.post_hashtags ph
  where ph.post_id = new.id
    and ph.hashtag_id not in (select h.id from public.hashtags h where h.name = any (v_tags));

  if array_length(v_tags, 1) > 0 then
    insert into public.hashtags (name)
    select unnest(v_tags)
    on conflict (name) do nothing;

    insert into public.post_hashtags (post_id, hashtag_id)
    select new.id, h.id from public.hashtags h where h.name = any (v_tags)
    on conflict do nothing;
  end if;
  return null;
end;
$$;

create trigger posts_sync_hashtags
  after insert or update of content on public.posts
  for each row execute function public.posts_sync_hashtags();

-- Posts: profile post_count counts published posts
create function public.posts_count_for_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_delta integer := 0;
  v_user uuid;
begin
  if tg_op = 'INSERT' then
    v_user := new.user_id;
    v_delta := case when new.status = 'published' then 1 else 0 end;
  elsif tg_op = 'DELETE' then
    v_user := old.user_id;
    v_delta := case when old.status = 'published' then -1 else 0 end;
  else
    v_user := new.user_id;
    v_delta := (case when new.status = 'published' then 1 else 0 end)
             - (case when old.status = 'published' then 1 else 0 end);
  end if;
  if v_delta <> 0 then
    update public.profiles set post_count = greatest(post_count + v_delta, 0) where id = v_user;
  end if;
  return null;
end;
$$;

create trigger posts_count_for_profile
  after insert or delete or update of status on public.posts
  for each row execute function public.posts_count_for_profile();

-- Post media: at most four images per post
create function public.post_media_before_insert()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select count(*) from public.post_media m where m.post_id = new.post_id) >= 4 then
    raise exception 'oic:too_many_images' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

create trigger post_media_before_insert
  before insert on public.post_media
  for each row execute function public.post_media_before_insert();

-- Likes: counter
create function public.likes_count()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    update public.posts set like_count = like_count + 1 where id = new.post_id;
  else
    update public.posts set like_count = greatest(like_count - 1, 0) where id = old.post_id;
  end if;
  return null;
end;
$$;

create trigger likes_count
  after insert or delete on public.likes
  for each row execute function public.likes_count();

-- Comments: one reply level, rate limit, edit timestamp
create function public.comments_before_write()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_parent record;
begin
  if tg_op = 'INSERT' then
    if new.parent_comment_id is not null then
      select c.post_id, c.parent_comment_id, c.status into v_parent
      from public.comments c where c.id = new.parent_comment_id;
      if not found or v_parent.post_id <> new.post_id then
        raise exception 'oic:invalid_parent' using errcode = 'P0001';
      end if;
      if v_parent.parent_comment_id is not null then
        raise exception 'oic:reply_depth' using errcode = 'P0001';
      end if;
      if v_parent.status <> 'published' then
        raise exception 'oic:invalid_parent' using errcode = 'P0001';
      end if;
      if public.is_blocked_between(
        (select c.user_id from public.comments c where c.id = new.parent_comment_id), new.user_id
      ) then
        raise exception 'oic:blocked' using errcode = 'P0001';
      end if;
    end if;
    if (select count(*) from public.comments c
        where c.user_id = new.user_id and c.created_at > now() - interval '10 minutes') >= 30 then
      raise exception 'oic:rate_limited' using errcode = 'P0001';
    end if;
    if exists (
      select 1 from public.comments c
      where c.user_id = new.user_id
        and c.post_id = new.post_id
        and c.content = new.content
        and c.created_at > now() - interval '10 minutes'
    ) then
      raise exception 'oic:duplicate_comment' using errcode = 'P0001';
    end if;
  elsif tg_op = 'UPDATE' then
    if new.content is distinct from old.content then
      new.edited_at := now();
    end if;
  end if;
  return new;
end;
$$;

create trigger comments_before_write
  before insert or update on public.comments
  for each row execute function public.comments_before_write();

-- Comments: post comment_count and parent reply_count count published comments
create function public.comments_count()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_delta integer := 0;
  v_row public.comments;
begin
  if tg_op = 'INSERT' then
    v_row := new;
    v_delta := case when new.status = 'published' then 1 else 0 end;
  elsif tg_op = 'DELETE' then
    v_row := old;
    v_delta := case when old.status = 'published' then -1 else 0 end;
  else
    v_row := new;
    v_delta := (case when new.status = 'published' then 1 else 0 end)
             - (case when old.status = 'published' then 1 else 0 end);
  end if;
  if v_delta <> 0 then
    update public.posts set comment_count = greatest(comment_count + v_delta, 0)
    where id = v_row.post_id;
    if v_row.parent_comment_id is not null then
      update public.comments set reply_count = greatest(reply_count + v_delta, 0)
      where id = v_row.parent_comment_id;
    end if;
  end if;
  return null;
end;
$$;

create trigger comments_count
  after insert or delete or update of status on public.comments
  for each row execute function public.comments_count();

-- Follows: rate limit and counters
create function public.follows_before_insert()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select count(*) from public.follows f
      where f.follower_id = new.follower_id and f.created_at > now() - interval '1 hour') >= 100 then
    raise exception 'oic:rate_limited' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

create trigger follows_before_insert
  before insert on public.follows
  for each row execute function public.follows_before_insert();

create function public.follows_count()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    update public.profiles set following_count = following_count + 1 where id = new.follower_id;
    update public.profiles set follower_count = follower_count + 1 where id = new.following_id;
  else
    update public.profiles set following_count = greatest(following_count - 1, 0) where id = old.follower_id;
    update public.profiles set follower_count = greatest(follower_count - 1, 0) where id = old.following_id;
  end if;
  return null;
end;
$$;

create trigger follows_count
  after insert or delete on public.follows
  for each row execute function public.follows_count();

-- Blocks: end follow relationships in both directions
create function public.blocks_after_insert()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.follows
  where (follower_id = new.blocker_id and following_id = new.blocked_id)
     or (follower_id = new.blocked_id and following_id = new.blocker_id);
  return null;
end;
$$;

create trigger blocks_after_insert
  after insert on public.blocks
  for each row execute function public.blocks_after_insert();

-- Reports: fill in the content owner, check the target, limit volume
create function public.reports_before_insert()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_owner uuid;
begin
  if new.target_type = 'post' then
    select p.user_id into v_owner from public.posts p
    where p.id = new.target_id
      and public.post_visible_to(p.user_id, p.visibility, p.status, new.reporter_id);
  elsif new.target_type = 'comment' then
    select c.user_id into v_owner from public.comments c
    where c.id = new.target_id
      and public.comment_visible_to(c.post_id, c.user_id, c.status, new.reporter_id);
  else
    select p.id into v_owner from public.profiles p
    where p.id = new.target_id
      and public.profile_visible_to(p.id, new.reporter_id);
  end if;

  if v_owner is null then
    raise exception 'oic:not_found' using errcode = 'P0001';
  end if;
  if v_owner = new.reporter_id then
    raise exception 'oic:own_content' using errcode = 'P0001';
  end if;
  if (select count(*) from public.reports r
      where r.reporter_id = new.reporter_id and r.created_at > now() - interval '1 day') >= 20 then
    raise exception 'oic:rate_limited' using errcode = 'P0001';
  end if;

  new.target_user_id := v_owner;
  new.status := 'open';
  new.assigned_moderator_id := null;
  new.resolution_note := null;
  new.resolved_at := null;
  return new;
end;
$$;

create trigger reports_before_insert
  before insert on public.reports
  for each row execute function public.reports_before_insert();

-- =============================================================================
-- Notifications (created by triggers; never for your own actions, never from
-- people you blocked or muted, and only if in-app notifications are on)
-- =============================================================================
create function public.should_notify(p_recipient uuid, p_actor uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select p_recipient is not null
    and p_recipient is distinct from p_actor
    and coalesce((select s.in_app_notifications from public.user_settings s where s.user_id = p_recipient), false)
    and not public.is_blocked_between(p_recipient, p_actor)
    and not exists (
      select 1 from public.mutes m where m.muter_id = p_recipient and m.muted_id = p_actor
    );
$$;

create function public.notify_on_like()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_author uuid;
begin
  select p.user_id into v_author from public.posts p where p.id = new.post_id;
  if public.should_notify(v_author, new.user_id) then
    insert into public.notifications (user_id, type, actor_id, post_id)
    values (v_author, 'post_like', new.user_id, new.post_id)
    on conflict (user_id, actor_id, post_id) where type = 'post_like' do nothing;
  end if;
  return null;
end;
$$;

create trigger notify_on_like
  after insert on public.likes
  for each row execute function public.notify_on_like();

create function public.notify_on_follow()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if public.should_notify(new.following_id, new.follower_id) then
    insert into public.notifications (user_id, type, actor_id)
    values (new.following_id, 'new_follower', new.follower_id)
    on conflict (user_id, actor_id) where type = 'new_follower' do nothing;
  end if;
  return null;
end;
$$;

create trigger notify_on_follow
  after insert on public.follows
  for each row execute function public.notify_on_follow();

create function public.notify_on_comment()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_post_author uuid;
  v_parent_author uuid;
begin
  select p.user_id into v_post_author from public.posts p where p.id = new.post_id;
  if new.parent_comment_id is not null then
    select c.user_id into v_parent_author from public.comments c where c.id = new.parent_comment_id;
    if public.should_notify(v_parent_author, new.user_id) then
      insert into public.notifications (user_id, type, actor_id, post_id, comment_id)
      values (v_parent_author, 'comment_reply', new.user_id, new.post_id, new.id);
    end if;
  end if;
  if v_post_author is distinct from v_parent_author and public.should_notify(v_post_author, new.user_id) then
    insert into public.notifications (user_id, type, actor_id, post_id, comment_id)
    values (v_post_author, 'post_comment', new.user_id, new.post_id, new.id);
  end if;
  return null;
end;
$$;

create trigger notify_on_comment
  after insert on public.comments
  for each row execute function public.notify_on_comment();

-- Moderation notices are always delivered (not subject to mutes or settings),
-- and never reveal the moderator or the reporter.
create function public.notify_on_moderation()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_post uuid;
  v_comment uuid;
begin
  if new.action = 'dismiss_report' or new.target_user_id is null then
    return null;
  end if;
  if new.target_type = 'post' then
    v_post := new.target_id;
  elsif new.target_type = 'comment' then
    v_comment := new.target_id;
    select c.post_id into v_post from public.comments c where c.id = new.target_id;
  end if;
  insert into public.notifications (user_id, type, post_id, comment_id, action_id)
  values (new.target_user_id, 'moderation_action', v_post, v_comment, new.id);
  return null;
end;
$$;

create trigger notify_on_moderation
  after insert on public.moderation_actions
  for each row execute function public.notify_on_moderation();

-- =============================================================================
-- Read functions (security definer; every row passes the visibility rules)
-- =============================================================================
create type public.feed_post as (
  id uuid,
  author_id uuid,
  author_username text,
  author_name text,
  author_avatar_path text,
  content text,
  category public.post_category,
  post_type public.post_type,
  visibility public.post_visibility,
  status public.content_status,
  verse_reference text,
  like_count integer,
  comment_count integer,
  created_at timestamptz,
  edited_at timestamptz,
  liked_by_me boolean,
  bookmarked_by_me boolean,
  is_own boolean,
  media jsonb,
  cursor_at timestamptz
);

-- Internal: turn an ordered list of post ids into feed rows in one query.
create function public.hydrate_posts(p_ids uuid[], p_cursors timestamptz[])
returns setof public.feed_post
language sql
stable
security definer
set search_path = ''
as $$
  select
    p.id,
    a.id,
    a.username,
    a.full_name,
    a.avatar_path,
    p.content,
    p.category,
    p.post_type,
    p.visibility,
    p.status,
    p.verse_reference,
    p.like_count,
    p.comment_count,
    p.created_at,
    p.edited_at,
    exists (select 1 from public.likes l where l.post_id = p.id and l.user_id = auth.uid()),
    exists (select 1 from public.bookmarks b where b.post_id = p.id and b.user_id = auth.uid()),
    coalesce(p.user_id = auth.uid(), false),
    coalesce((
      select jsonb_agg(jsonb_build_object(
        'path', m.storage_path,
        'alt', m.alt_text,
        'width', m.width,
        'height', m.height
      ) order by m.position)
      from public.post_media m where m.post_id = p.id
    ), '[]'::jsonb),
    x.cursor_at
  from unnest(p_ids, p_cursors) with ordinality as x(id, cursor_at, ord)
  join public.posts p on p.id = x.id
  join public.profiles a on a.id = p.user_id
  where public.post_visible_to(p.user_id, p.visibility, p.status, auth.uid())
  order by x.ord;
$$;

-- Feeds. Newest-first feeds use a (created_at, id) cursor; "popular" uses an
-- offset over a fixed window (likes in the last 7 days).
--   latest     all posts the viewer may see
--   explore    public posts only, newest first
--   following  posts by people the viewer follows
--   for_you    own posts, followed people, and public posts in categories
--              matching the viewer's onboarding interests (all if none)
--   author     one member's posts
--   hashtag    posts with a hashtag
--   search     full-text search
--   popular    most liked public posts of the last 7 days
--   bookmarks  the viewer's saved posts (cursor = time saved)
--   single     one post
-- Muted members are left out of every feed except author, bookmarks and single.
create function public.get_feed(
  p_feed text,
  p_limit integer default 20,
  p_before_at timestamptz default null,
  p_before_id uuid default null,
  p_offset integer default 0,
  p_category public.post_category default null,
  p_author text default null,
  p_hashtag text default null,
  p_query text default null,
  p_post_id uuid default null
)
returns setof public.feed_post
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_viewer uuid := auth.uid();
  v_limit integer := least(greatest(coalesce(p_limit, 20), 1), 50);
  v_ids uuid[];
  v_cursors timestamptz[];
  v_interests public.post_category[];
  v_author uuid;
  v_tsquery tsquery;
begin
  if p_feed = 'single' then
    return query select * from public.hydrate_posts(array[p_post_id], array[null::timestamptz]);
    return;
  end if;

  if p_feed = 'bookmarks' then
    if v_viewer is null then
      return;
    end if;
    select array_agg(b.post_id order by b.created_at desc, b.post_id desc),
           array_agg(b.created_at order by b.created_at desc, b.post_id desc)
      into v_ids, v_cursors
    from (
      select b.post_id, b.created_at
      from public.bookmarks b
      join public.posts p on p.id = b.post_id
      where b.user_id = v_viewer
        and (p_before_at is null or (b.created_at, b.post_id) < (p_before_at, coalesce(p_before_id, 'ffffffff-ffff-ffff-ffff-ffffffffffff'::uuid)))
        and public.post_visible_to(p.user_id, p.visibility, p.status, v_viewer)
      order by b.created_at desc, b.post_id desc
      limit v_limit
    ) b;
    return query select * from public.hydrate_posts(coalesce(v_ids, '{}'), coalesce(v_cursors, '{}'));
    return;
  end if;

  if p_feed = 'popular' then
    select array_agg(q.id order by q.ord), array_agg(q.created_at order by q.ord)
      into v_ids, v_cursors
    from (
      select p.id, p.created_at,
             row_number() over (order by p.like_count desc, p.created_at desc, p.id desc) as ord
      from public.posts p
      where p.status = 'published'
        and p.visibility = 'public'
        and p.created_at > now() - interval '7 days'
        and (p_category is null or p.category = p_category)
        and public.post_visible_to(p.user_id, p.visibility, p.status, v_viewer)
        and not exists (select 1 from public.mutes m where m.muter_id = v_viewer and m.muted_id = p.user_id)
      order by p.like_count desc, p.created_at desc, p.id desc
      offset least(greatest(coalesce(p_offset, 0), 0), 500)
      limit v_limit
    ) q;
    return query select * from public.hydrate_posts(coalesce(v_ids, '{}'), coalesce(v_cursors, '{}'));
    return;
  end if;

  if p_feed = 'author' then
    select p.id into v_author from public.profiles p where p.username = lower(btrim(p_author));
    if v_author is null then
      return;
    end if;
  end if;

  if p_feed = 'for_you' and v_viewer is not null then
    select public.interest_categories(s.interests) into v_interests
    from public.user_settings s where s.user_id = v_viewer;
  end if;

  if p_feed = 'search' then
    if p_query is null or char_length(btrim(p_query)) < 2 then
      return;
    end if;
    v_tsquery := websearch_to_tsquery('simple', left(p_query, 200));
  end if;

  select array_agg(q.id order by q.created_at desc, q.id desc),
         array_agg(q.created_at order by q.created_at desc, q.id desc)
    into v_ids, v_cursors
  from (
    select p.id, p.created_at
    from public.posts p
    where (p.status = 'published' or (p_feed = 'author' and p.user_id = v_viewer))
      and (p_before_at is null or (p.created_at, p.id) < (p_before_at, coalesce(p_before_id, 'ffffffff-ffff-ffff-ffff-ffffffffffff'::uuid)))
      and (p_category is null or p.category = p_category)
      and case p_feed
        when 'latest' then true
        when 'explore' then p.visibility = 'public'
        when 'following' then v_viewer is not null and exists (
          select 1 from public.follows f where f.follower_id = v_viewer and f.following_id = p.user_id)
        when 'for_you' then
          v_viewer is null
          or p.user_id = v_viewer
          or exists (select 1 from public.follows f where f.follower_id = v_viewer and f.following_id = p.user_id)
          or (p.visibility = 'public' and (coalesce(cardinality(v_interests), 0) = 0 or p.category = any (v_interests)))
        when 'author' then p.user_id = v_author
        when 'hashtag' then exists (
          select 1 from public.post_hashtags ph join public.hashtags h on h.id = ph.hashtag_id
          where ph.post_id = p.id and h.name = lower(btrim(p_hashtag)))
        when 'search' then p.search @@ v_tsquery
        else false
      end
      and (p_feed = 'author' or not exists (
        select 1 from public.mutes m where m.muter_id = v_viewer and m.muted_id = p.user_id))
      and public.post_visible_to(p.user_id, p.visibility, p.status, v_viewer)
    order by p.created_at desc, p.id desc
    limit v_limit
  ) q;

  return query select * from public.hydrate_posts(coalesce(v_ids, '{}'), coalesce(v_cursors, '{}'));
end;
$$;

-- Comments of a post: top-level comments oldest first (cursor), each with up
-- to 3 replies. Pass p_parent_id to page through one comment's replies.
create function public.get_comments(
  p_post_id uuid,
  p_parent_id uuid default null,
  p_after_at timestamptz default null,
  p_after_id uuid default null,
  p_limit integer default 20
)
returns table (
  id uuid,
  post_id uuid,
  parent_comment_id uuid,
  author_id uuid,
  author_username text,
  author_name text,
  author_avatar_path text,
  content text,
  status public.content_status,
  reply_count integer,
  created_at timestamptz,
  edited_at timestamptz,
  is_own boolean
)
language sql
stable
security definer
set search_path = ''
as $$
  with viewer as (select auth.uid() as id),
  page as (
    select c.*, row_number() over (order by c.created_at, c.id) as ord
    from public.comments c, viewer v
    where c.post_id = p_post_id
      and c.parent_comment_id is not distinct from p_parent_id
      and (p_after_at is null or (c.created_at, c.id) > (p_after_at, coalesce(p_after_id, '00000000-0000-0000-0000-000000000000'::uuid)))
      and public.comment_visible_to(c.post_id, c.user_id, c.status, v.id)
    order by c.created_at, c.id
    limit least(greatest(coalesce(p_limit, 20), 1), 50)
  ),
  replies as (
    select r.*, t.ord
    from page t
    cross join viewer v
    cross join lateral (
      select c.* from public.comments c
      where c.parent_comment_id = t.id
        and p_parent_id is null
        and public.comment_visible_to(c.post_id, c.user_id, c.status, v.id)
      order by c.created_at, c.id
      limit 3
    ) r
  ),
  all_rows as (
    select * from page
    union all
    select * from replies
  )
  select r.id, r.post_id, r.parent_comment_id, a.id, a.username, a.full_name, a.avatar_path,
         r.content, r.status, r.reply_count, r.created_at, r.edited_at,
         coalesce(r.user_id = (select id from viewer), false)
  from all_rows r
  join public.profiles a on a.id = r.user_id
  order by r.ord, r.parent_comment_id nulls first, r.created_at, r.id;
$$;

-- A member's profile card with counts and the viewer's relationship.
-- Hidden entirely when the viewer may not see the profile.
create function public.get_profile_card(p_username text)
returns table (
  id uuid,
  username text,
  full_name text,
  avatar_path text,
  bio text,
  country text,
  city text,
  joined_at timestamptz,
  visibility public.profile_visibility,
  indexable boolean,
  is_owner boolean,
  follower_count integer,
  following_count integer,
  post_count integer,
  viewer_follows boolean,
  follows_viewer boolean,
  viewer_blocked boolean,
  viewer_muted boolean
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    p.id,
    p.username,
    p.full_name,
    p.avatar_path,
    case when p.id = auth.uid() or s.show_bio then p.bio end,
    case when p.id = auth.uid() or s.show_country then p.country end,
    case when p.id = auth.uid() or s.show_country then p.city end,
    p.created_at,
    s.profile_visibility,
    s.profile_visibility = 'public' and s.discoverable,
    coalesce(p.id = auth.uid(), false),
    p.follower_count,
    p.following_count,
    p.post_count,
    exists (select 1 from public.follows f where f.follower_id = auth.uid() and f.following_id = p.id),
    exists (select 1 from public.follows f where f.follower_id = p.id and f.following_id = auth.uid()),
    exists (select 1 from public.blocks b where b.blocker_id = auth.uid() and b.blocked_id = p.id),
    exists (select 1 from public.mutes m where m.muter_id = auth.uid() and m.muted_id = p.id)
  from public.profiles p
  join public.user_settings s on s.user_id = p.id
  where p.username = lower(btrim(p_username))
    and public.profile_visible_to(p.id, auth.uid());
$$;

-- Followers or following of a member, newest first. Only profiles the viewer
-- may see are listed.
create function public.get_follow_list(
  p_username text,
  p_kind text,
  p_before_at timestamptz default null,
  p_limit integer default 30
)
returns table (
  id uuid,
  username text,
  full_name text,
  avatar_path text,
  viewer_follows boolean,
  followed_at timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  with owner as (
    select p.id from public.profiles p
    where p.username = lower(btrim(p_username))
      and public.profile_visible_to(p.id, auth.uid())
  )
  select pr.id, pr.username, pr.full_name, pr.avatar_path,
         exists (select 1 from public.follows f2 where f2.follower_id = auth.uid() and f2.following_id = pr.id),
         f.created_at
  from owner o
  join public.follows f
    on (p_kind = 'followers' and f.following_id = o.id)
    or (p_kind = 'following' and f.follower_id = o.id)
  join public.profiles pr
    on pr.id = case when p_kind = 'followers' then f.follower_id else f.following_id end
  where pr.username is not null
    and public.profile_visible_to(pr.id, auth.uid())
    and not public.is_blocked_between(pr.id, auth.uid())
    and (p_before_at is null or f.created_at < p_before_at)
  order by f.created_at desc
  limit least(greatest(coalesce(p_limit, 30), 1), 100);
$$;

-- Member search by username or name. Private profiles are never listed;
-- members-only profiles are listed to signed-in members.
create function public.search_profiles(p_query text, p_limit integer default 20)
returns table (
  id uuid,
  username text,
  full_name text,
  avatar_path text,
  bio text,
  viewer_follows boolean
)
language sql
stable
security definer
set search_path = ''
as $$
  with q as (select lower(btrim(left(p_query, 80))) as term)
  select p.id, p.username, p.full_name, p.avatar_path,
         case when s.show_bio then p.bio end,
         exists (select 1 from public.follows f where f.follower_id = auth.uid() and f.following_id = p.id)
  from public.profiles p
  join public.user_settings s on s.user_id = p.id
  cross join q
  where char_length(q.term) >= 2
    and p.username is not null
    and s.profile_visibility <> 'private'
    and public.profile_visible_to(p.id, auth.uid())
    and not public.is_blocked_between(p.id, auth.uid())
    and (p.username like replace(replace(ltrim(q.term, '@'), '%', ''), '_', '\_') || '%'
         or lower(p.full_name) like '%' || replace(replace(q.term, '%', ''), '_', '\_') || '%')
  order by (p.username = ltrim(q.term, '@')) desc,
           extensions.similarity(p.username, ltrim(q.term, '@')) desc,
           p.follower_count desc
  limit least(greatest(coalesce(p_limit, 20), 1), 50);
$$;

-- Members to discover: public profiles (and members-only profiles for
-- signed-in members) with at least one post, that the viewer does not follow
-- yet, ordered by follower count, then newest. Private profiles never appear.
create function public.suggest_profiles(p_limit integer default 5)
returns table (
  id uuid,
  username text,
  full_name text,
  avatar_path text,
  bio text,
  follower_count integer,
  viewer_follows boolean
)
language sql
stable
security definer
set search_path = ''
as $fn$
  select p.id, p.username, p.full_name, p.avatar_path,
         case when s.show_bio then p.bio end,
         p.follower_count,
         false
  from public.profiles p
  join public.user_settings s on s.user_id = p.id
  where p.username is not null
    and p.post_count > 0
    and s.profile_visibility <> 'private'
    and p.id is distinct from auth.uid()
    and public.profile_visible_to(p.id, auth.uid())
    and not public.is_blocked_between(p.id, auth.uid())
    and not exists (select 1 from public.follows f where f.follower_id = auth.uid() and f.following_id = p.id)
    and not exists (select 1 from public.mutes m where m.muter_id = auth.uid() and m.muted_id = p.id)
  order by p.follower_count desc, p.created_at desc
  limit least(greatest(coalesce(p_limit, 5), 1), 20);
$fn$;

-- Hashtags matching a prefix, with how many visible published posts use them.
create function public.search_hashtags(p_query text, p_limit integer default 20)
returns table (name text, post_count bigint)
language sql
stable
security definer
set search_path = ''
as $$
  select h.name,
         (select count(*) from public.post_hashtags ph
          join public.posts p on p.id = ph.post_id
          where ph.hashtag_id = h.id and p.status = 'published' and p.visibility = 'public')
  from public.hashtags h
  where char_length(btrim(p_query)) >= 1
    and h.name like replace(replace(lower(ltrim(btrim(left(p_query, 50)), '#')), '%', ''), '_', '\_') || '%'
  order by 2 desc, h.name
  limit least(greatest(coalesce(p_limit, 20), 1), 50);
$$;

-- Hashtags used most in public, published posts over the last p_days days.
create function public.popular_hashtags(p_days integer default 7, p_limit integer default 8)
returns table (name text, post_count bigint)
language sql
stable
security definer
set search_path = ''
as $$
  select h.name, count(*) as post_count
  from public.posts p
  join public.post_hashtags ph on ph.post_id = p.id
  join public.hashtags h on h.id = ph.hashtag_id
  where p.status = 'published'
    and p.visibility = 'public'
    and p.created_at > now() - make_interval(days => least(greatest(coalesce(p_days, 7), 1), 30))
    and public.post_visible_to(p.user_id, p.visibility, p.status, auth.uid())
  group by h.name
  order by post_count desc, h.name
  limit least(greatest(coalesce(p_limit, 8), 1), 20);
$$;

-- The signed-in user's notifications with the actor's public details.
create function public.get_notifications(p_before_at timestamptz default null, p_limit integer default 30)
returns table (
  id uuid,
  type text,
  title text,
  body text,
  link text,
  is_read boolean,
  created_at timestamptz,
  actor_username text,
  actor_name text,
  actor_avatar_path text,
  post_id uuid,
  post_excerpt text,
  comment_id uuid,
  comment_excerpt text,
  action public.moderation_action_type,
  action_reason text
)
language sql
stable
security definer
set search_path = ''
as $$
  select n.id, n.type, n.title, n.body, n.link, n.is_read, n.created_at,
         case when public.profile_visible_to(a.id, auth.uid()) then a.username end,
         case when public.profile_visible_to(a.id, auth.uid()) then a.full_name end,
         case when public.profile_visible_to(a.id, auth.uid()) then a.avatar_path end,
         n.post_id,
         case when public.post_visible_to(p.user_id, p.visibility, p.status, auth.uid())
              then left(coalesce(nullif(btrim(p.content), ''), p.verse_reference), 120) end,
         n.comment_id,
         case when c.id is not null and (c.status = 'published' or c.user_id = auth.uid())
              then left(c.content, 120) end,
         ma.action,
         ma.reason
  from public.notifications n
  left join public.profiles a on a.id = n.actor_id
  left join public.posts p on p.id = n.post_id
  left join public.comments c on c.id = n.comment_id
  left join public.moderation_actions ma on ma.id = n.action_id
  where n.user_id = auth.uid()
    and (p_before_at is null or n.created_at < p_before_at)
  order by n.created_at desc
  limit least(greatest(coalesce(p_limit, 30), 1), 100);
$$;

-- Moderation notices about the signed-in user's own content (for appeals).
create function public.get_my_moderation_actions()
returns table (
  id uuid,
  target_type public.report_target,
  target_id uuid,
  action public.moderation_action_type,
  reason text,
  created_at timestamptz,
  appeal_status public.appeal_status
)
language sql
stable
security definer
set search_path = ''
as $$
  select ma.id, ma.target_type, ma.target_id, ma.action, ma.reason, ma.created_at, ap.status
  from public.moderation_actions ma
  left join public.moderation_appeals ap on ap.action_id = ma.id
  where ma.target_user_id = auth.uid()
    and ma.action <> 'dismiss_report'
  order by ma.created_at desc
  limit 100;
$$;

-- Blocked and muted members of the signed-in user.
create function public.get_safety_lists()
returns table (
  kind text,
  id uuid,
  username text,
  full_name text,
  avatar_path text,
  created_at timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  select 'blocked', p.id, p.username, p.full_name, p.avatar_path, b.created_at
  from public.blocks b join public.profiles p on p.id = b.blocked_id
  where b.blocker_id = auth.uid()
  union all
  select 'muted', p.id, p.username, p.full_name, p.avatar_path, m.created_at
  from public.mutes m join public.profiles p on p.id = m.muted_id
  where m.muter_id = auth.uid()
  order by 6 desc;
$$;

-- =============================================================================
-- Moderation (staff only, checked here in the database)
-- =============================================================================
create function public.current_user_is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.user_roles r
    where r.user_id = auth.uid() and r.role in ('admin', 'super_admin')
  );
$$;

-- Report queue with a snapshot of the reported content.
create function public.moderation_reports(p_status public.report_status default 'open', p_limit integer default 50)
returns table (
  id uuid,
  target_type public.report_target,
  target_id uuid,
  reason public.report_reason,
  details text,
  status public.report_status,
  created_at timestamptz,
  resolved_at timestamptz,
  resolution_note text,
  reporter_username text,
  target_user_id uuid,
  target_username text,
  target_name text,
  target_content text,
  target_status public.content_status,
  target_post_id uuid,
  target_media jsonb,
  open_reports_on_target bigint
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.current_user_is_staff() then
    raise exception 'oic:forbidden' using errcode = '42501';
  end if;
  return query
  select r.id, r.target_type, r.target_id, r.reason, r.details, r.status, r.created_at,
         r.resolved_at, r.resolution_note,
         rp.username,
         r.target_user_id,
         tu.username,
         tu.full_name,
         case r.target_type
           when 'post' then (select coalesce(p.verse_reference || E'\n', '') || p.content from public.posts p where p.id = r.target_id)
           when 'comment' then (select c.content from public.comments c where c.id = r.target_id)
           else (select coalesce(pp.bio, '') from public.profiles pp where pp.id = r.target_id)
         end,
         case r.target_type
           when 'post' then (select p.status from public.posts p where p.id = r.target_id)
           when 'comment' then (select c.status from public.comments c where c.id = r.target_id)
         end,
         case r.target_type
           when 'post' then r.target_id
           when 'comment' then (select c.post_id from public.comments c where c.id = r.target_id)
         end,
         case when r.target_type = 'post' then coalesce((
           select jsonb_agg(jsonb_build_object('path', m.storage_path, 'alt', m.alt_text) order by m.position)
           from public.post_media m where m.post_id = r.target_id), '[]'::jsonb)
         else '[]'::jsonb end,
         (select count(*) from public.reports r2
          where r2.target_type = r.target_type and r2.target_id = r.target_id and r2.status = 'open')
  from public.reports r
  left join public.profiles rp on rp.id = r.reporter_id
  left join public.profiles tu on tu.id = r.target_user_id
  where r.status = p_status
  order by case when p_status = 'open' then r.created_at end asc,
           case when p_status <> 'open' then r.resolved_at end desc
  limit least(greatest(coalesce(p_limit, 50), 1), 200);
end;
$$;

create function public.moderation_history(p_limit integer default 50)
returns table (
  id uuid,
  action public.moderation_action_type,
  target_type public.report_target,
  target_id uuid,
  reason text,
  created_at timestamptz,
  moderator_username text,
  target_username text
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.current_user_is_staff() then
    raise exception 'oic:forbidden' using errcode = '42501';
  end if;
  return query
  select ma.id, ma.action, ma.target_type, ma.target_id, ma.reason, ma.created_at,
         mp.username, tp.username
  from public.moderation_actions ma
  left join public.profiles mp on mp.id = ma.moderator_id
  left join public.profiles tp on tp.id = ma.target_user_id
  order by ma.created_at desc
  limit least(greatest(coalesce(p_limit, 50), 1), 200);
end;
$$;

create function public.moderation_appeals_queue()
returns table (
  id uuid,
  action_id uuid,
  action public.moderation_action_type,
  action_reason text,
  target_type public.report_target,
  target_id uuid,
  message text,
  created_at timestamptz,
  username text,
  moderator_username text
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.current_user_is_staff() then
    raise exception 'oic:forbidden' using errcode = '42501';
  end if;
  return query
  select ap.id, ma.id, ma.action, ma.reason, ma.target_type, ma.target_id, ap.message, ap.created_at,
         up.username, mp.username
  from public.moderation_appeals ap
  join public.moderation_actions ma on ma.id = ap.action_id
  left join public.profiles up on up.id = ap.user_id
  left join public.profiles mp on mp.id = ma.moderator_id
  where ap.status = 'open'
  order by ap.created_at
  limit 100;
end;
$$;

-- Apply a moderation action, record it, notify the owner and resolve reports.
--   moderators: dismiss reports, hide/remove/restore posts and comments
--   admins:     additionally restrict or lift restrictions on accounts
-- Staff cannot moderate their own content. Only super admins can act on
-- content or accounts of other staff members.
create function public.moderate_content(
  p_target_type public.report_target,
  p_target_id uuid,
  p_action public.moderation_action_type,
  p_reason text default null,
  p_report_id uuid default null,
  p_restrict_days integer default 7
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_moderator uuid := auth.uid();
  v_owner uuid;
  v_action_id uuid;
  v_reason text := nullif(btrim(left(coalesce(p_reason, ''), 1000)), '');
  v_resolution public.report_status;
begin
  if v_moderator is null or not public.current_user_is_staff() then
    raise exception 'oic:forbidden' using errcode = '42501';
  end if;

  if p_action in ('restrict_account', 'lift_restriction') and not public.current_user_is_admin() then
    raise exception 'oic:forbidden' using errcode = '42501';
  end if;

  if p_action <> 'dismiss_report' and v_reason is null then
    raise exception 'oic:reason_required' using errcode = 'P0001';
  end if;

  -- Check that the action fits the target type, and find the owner.
  if p_action in ('hide_post', 'remove_post', 'restore_post') then
    if p_target_type <> 'post' then raise exception 'oic:invalid_action' using errcode = 'P0001'; end if;
    select p.user_id into v_owner from public.posts p where p.id = p_target_id;
  elsif p_action in ('hide_comment', 'remove_comment', 'restore_comment') then
    if p_target_type <> 'comment' then raise exception 'oic:invalid_action' using errcode = 'P0001'; end if;
    select c.user_id into v_owner from public.comments c where c.id = p_target_id;
  elsif p_action in ('restrict_account', 'lift_restriction') then
    if p_target_type <> 'profile' then raise exception 'oic:invalid_action' using errcode = 'P0001'; end if;
    select p.id into v_owner from public.profiles p where p.id = p_target_id;
  else
    if p_report_id is null then raise exception 'oic:invalid_action' using errcode = 'P0001'; end if;
    select r.target_user_id into v_owner from public.reports r
    where r.id = p_report_id and r.target_type = p_target_type and r.target_id = p_target_id;
    if not found then raise exception 'oic:not_found' using errcode = 'P0001'; end if;
  end if;

  if p_action <> 'dismiss_report' and v_owner is null then
    raise exception 'oic:not_found' using errcode = 'P0001';
  end if;

  if v_owner = v_moderator then
    raise exception 'oic:own_content' using errcode = 'P0001';
  end if;

  if p_action <> 'dismiss_report'
     and exists (select 1 from public.user_roles r
                 where r.user_id = v_owner and r.role in ('moderator', 'admin', 'super_admin'))
     and not public.current_user_has_role('super_admin') then
    raise exception 'oic:forbidden' using errcode = '42501';
  end if;

  case p_action
    when 'hide_post' then update public.posts set status = 'hidden' where id = p_target_id;
    when 'remove_post' then update public.posts set status = 'removed' where id = p_target_id;
    when 'restore_post' then update public.posts set status = 'published' where id = p_target_id;
    when 'hide_comment' then update public.comments set status = 'hidden' where id = p_target_id;
    when 'remove_comment' then update public.comments set status = 'removed' where id = p_target_id;
    when 'restore_comment' then update public.comments set status = 'published' where id = p_target_id;
    when 'restrict_account' then
      update public.profiles
      set restricted_until = now() + make_interval(days => least(greatest(coalesce(p_restrict_days, 7), 1), 365))
      where id = p_target_id;
    when 'lift_restriction' then update public.profiles set restricted_until = null where id = p_target_id;
    else null;
  end case;

  insert into public.moderation_actions (moderator_id, target_type, target_id, target_user_id, action, reason, report_id)
  values (v_moderator, p_target_type, p_target_id, v_owner, p_action, v_reason, p_report_id)
  returning id into v_action_id;

  v_resolution := case when p_action = 'dismiss_report' then 'dismissed' else 'actioned' end;
  if p_action = 'dismiss_report' then
    update public.reports
    set status = 'dismissed', resolved_at = now(), assigned_moderator_id = v_moderator, resolution_note = v_reason
    where id = p_report_id and status = 'open';
  elsif p_action not in ('restore_post', 'restore_comment', 'lift_restriction') then
    update public.reports
    set status = v_resolution, resolved_at = now(), assigned_moderator_id = v_moderator, resolution_note = v_reason
    where target_type = p_target_type and target_id = p_target_id and status = 'open';
  end if;

  return v_action_id;
end;
$$;

-- Review an appeal. Reversing restores the content or lifts the restriction.
-- The moderator who took the action may not review the appeal unless they
-- are an administrator.
create function public.review_appeal(p_appeal_id uuid, p_reverse boolean, p_note text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_reviewer uuid := auth.uid();
  v_appeal record;
  v_note text := nullif(btrim(left(coalesce(p_note, ''), 1000)), '');
begin
  if v_reviewer is null or not public.current_user_is_staff() then
    raise exception 'oic:forbidden' using errcode = '42501';
  end if;

  select ap.id, ap.user_id, ap.status, ma.id as action_id, ma.action, ma.target_type, ma.target_id, ma.moderator_id
    into v_appeal
  from public.moderation_appeals ap
  join public.moderation_actions ma on ma.id = ap.action_id
  where ap.id = p_appeal_id;

  if not found or v_appeal.status <> 'open' then
    raise exception 'oic:not_found' using errcode = 'P0001';
  end if;
  if v_appeal.user_id = v_reviewer then
    raise exception 'oic:own_content' using errcode = 'P0001';
  end if;
  if v_appeal.moderator_id = v_reviewer and not public.current_user_is_admin() then
    raise exception 'oic:independent_review' using errcode = 'P0001';
  end if;

  if p_reverse then
    if v_appeal.action in ('hide_post', 'remove_post') then
      update public.posts set status = 'published' where id = v_appeal.target_id;
    elsif v_appeal.action in ('hide_comment', 'remove_comment') then
      update public.comments set status = 'published' where id = v_appeal.target_id;
    elsif v_appeal.action = 'restrict_account' then
      update public.profiles set restricted_until = null where id = v_appeal.target_id;
    end if;
  end if;

  update public.moderation_appeals
  set status = case when p_reverse then 'reversed'::public.appeal_status else 'upheld'::public.appeal_status end,
      reviewed_by = v_reviewer, resolution_note = v_note, resolved_at = now()
  where id = p_appeal_id;

  insert into public.notifications (user_id, type, action_id, body)
  values (v_appeal.user_id, case when p_reverse then 'appeal_reversed' else 'appeal_upheld' end,
          v_appeal.action_id, v_note);
end;
$$;

-- =============================================================================
-- Privileges
-- =============================================================================
revoke all on
  public.posts, public.post_media, public.likes, public.comments, public.follows,
  public.bookmarks, public.hashtags, public.post_hashtags, public.blocks, public.mutes,
  public.reports, public.moderation_actions, public.moderation_appeals
from anon, authenticated;

grant select on public.posts to anon, authenticated;
grant insert (user_id, content, category, post_type, visibility, verse_reference)
  on public.posts to authenticated;
grant update (content, category, post_type, visibility, verse_reference)
  on public.posts to authenticated;
grant delete on public.posts to authenticated;

grant select on public.post_media to anon, authenticated;
grant insert (post_id, user_id, storage_path, media_type, alt_text, width, height, position)
  on public.post_media to authenticated;
grant update (alt_text) on public.post_media to authenticated;
grant delete on public.post_media to authenticated;

grant select, delete on public.likes to authenticated;
grant insert (post_id, user_id) on public.likes to authenticated;

grant select on public.comments to anon, authenticated;
grant insert (post_id, user_id, parent_comment_id, content) on public.comments to authenticated;
grant update (content) on public.comments to authenticated;
grant delete on public.comments to authenticated;

grant select, delete on public.follows to authenticated;
grant insert (follower_id, following_id) on public.follows to authenticated;

grant select, delete on public.bookmarks to authenticated;
grant insert (user_id, post_id) on public.bookmarks to authenticated;

grant select on public.hashtags to anon, authenticated;
grant select on public.post_hashtags to anon, authenticated;

grant select, delete on public.blocks to authenticated;
grant insert (blocker_id, blocked_id) on public.blocks to authenticated;
grant select, delete on public.mutes to authenticated;
grant insert (muter_id, muted_id) on public.mutes to authenticated;

grant select on public.reports to authenticated;
grant insert (reporter_id, target_type, target_id, reason, details) on public.reports to authenticated;

grant select on public.moderation_actions to authenticated;

grant select on public.moderation_appeals to authenticated;
grant insert (action_id, user_id, message) on public.moderation_appeals to authenticated;

-- Functions: internal ones are not callable by clients at all.
revoke execute on function public.hydrate_posts(uuid[], timestamptz[]) from public, anon, authenticated;
revoke execute on function public.should_notify(uuid, uuid) from public, anon, authenticated;
revoke execute on function public.posts_before_write() from public, anon, authenticated;
revoke execute on function public.posts_sync_hashtags() from public, anon, authenticated;
revoke execute on function public.posts_count_for_profile() from public, anon, authenticated;
revoke execute on function public.post_media_before_insert() from public, anon, authenticated;
revoke execute on function public.likes_count() from public, anon, authenticated;
revoke execute on function public.comments_before_write() from public, anon, authenticated;
revoke execute on function public.comments_count() from public, anon, authenticated;
revoke execute on function public.follows_before_insert() from public, anon, authenticated;
revoke execute on function public.follows_count() from public, anon, authenticated;
revoke execute on function public.blocks_after_insert() from public, anon, authenticated;
revoke execute on function public.reports_before_insert() from public, anon, authenticated;
revoke execute on function public.notify_on_like() from public, anon, authenticated;
revoke execute on function public.notify_on_follow() from public, anon, authenticated;
revoke execute on function public.notify_on_comment() from public, anon, authenticated;
revoke execute on function public.notify_on_moderation() from public, anon, authenticated;

-- Signed-in only
revoke execute on function public.get_notifications(timestamptz, integer) from public, anon;
revoke execute on function public.get_my_moderation_actions() from public, anon;
revoke execute on function public.get_safety_lists() from public, anon;
revoke execute on function public.current_user_is_admin() from public, anon;
revoke execute on function public.moderation_reports(public.report_status, integer) from public, anon;
revoke execute on function public.moderation_history(integer) from public, anon;
revoke execute on function public.moderation_appeals_queue() from public, anon;
revoke execute on function public.moderate_content(public.report_target, uuid, public.moderation_action_type, text, uuid, integer) from public, anon;
revoke execute on function public.review_appeal(uuid, boolean, text) from public, anon;

-- =============================================================================
-- Row Level Security
-- =============================================================================
alter table public.posts enable row level security;
alter table public.post_media enable row level security;
alter table public.likes enable row level security;
alter table public.comments enable row level security;
alter table public.follows enable row level security;
alter table public.bookmarks enable row level security;
alter table public.hashtags enable row level security;
alter table public.post_hashtags enable row level security;
alter table public.blocks enable row level security;
alter table public.mutes enable row level security;
alter table public.reports enable row level security;
alter table public.moderation_actions enable row level security;
alter table public.moderation_appeals enable row level security;

-- posts
create policy "posts: visible to permitted viewers"
  on public.posts for select to anon, authenticated
  using (public.post_visible_to(user_id, visibility, status, (select auth.uid())));

create policy "posts: members create their own"
  on public.posts for insert to authenticated
  with check (user_id = (select auth.uid()) and not public.is_restricted((select auth.uid())));

create policy "posts: authors edit their published posts"
  on public.posts for update to authenticated
  using (user_id = (select auth.uid()) and status = 'published')
  with check (user_id = (select auth.uid()) and status = 'published');

create policy "posts: authors delete their posts"
  on public.posts for delete to authenticated
  using (user_id = (select auth.uid()));

-- post_media
create policy "post_media: visible with the post"
  on public.post_media for select to anon, authenticated
  using (public.can_view_post(post_id));

create policy "post_media: authors attach to their posts"
  on public.post_media for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.posts p where p.id = post_id and p.user_id = (select auth.uid()))
  );

create policy "post_media: authors edit alt text"
  on public.post_media for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "post_media: authors delete"
  on public.post_media for delete to authenticated
  using (user_id = (select auth.uid()));

-- likes: private to the person who liked (counts are public on the post)
create policy "likes: own likes"
  on public.likes for select to authenticated
  using (user_id = (select auth.uid()));

create policy "likes: like visible posts"
  on public.likes for insert to authenticated
  with check (user_id = (select auth.uid()) and public.can_view_post(post_id));

create policy "likes: unlike"
  on public.likes for delete to authenticated
  using (user_id = (select auth.uid()));

-- comments
create policy "comments: visible with the post"
  on public.comments for select to anon, authenticated
  using (public.comment_visible_to(post_id, user_id, status, (select auth.uid())));

create policy "comments: members comment on visible posts"
  on public.comments for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and not public.is_restricted((select auth.uid()))
    and public.can_view_post(post_id)
    and not exists (
      select 1 from public.posts p
      where p.id = comments.post_id and public.is_blocked_between(p.user_id, (select auth.uid()))
    )
  );

create policy "comments: authors edit published comments"
  on public.comments for update to authenticated
  using (user_id = (select auth.uid()) and status = 'published')
  with check (user_id = (select auth.uid()) and status = 'published');

create policy "comments: authors delete"
  on public.comments for delete to authenticated
  using (user_id = (select auth.uid()));

-- follows: rows involving you; profiles show lists through get_follow_list()
create policy "follows: own relationships"
  on public.follows for select to authenticated
  using (follower_id = (select auth.uid()) or following_id = (select auth.uid()));

create policy "follows: follow visible members"
  on public.follows for insert to authenticated
  with check (
    follower_id = (select auth.uid())
    and public.profile_visible_to(following_id, (select auth.uid()))
    and not public.is_blocked_between(following_id, (select auth.uid()))
    and public.profile_accepts_follows(following_id)
  );

-- Unfollow, or remove someone who follows you.
create policy "follows: unfollow or remove follower"
  on public.follows for delete to authenticated
  using (follower_id = (select auth.uid()) or following_id = (select auth.uid()));

-- bookmarks: strictly private
create policy "bookmarks: owner reads"
  on public.bookmarks for select to authenticated
  using (user_id = (select auth.uid()));

create policy "bookmarks: owner saves visible posts"
  on public.bookmarks for insert to authenticated
  with check (user_id = (select auth.uid()) and public.can_view_post(post_id));

create policy "bookmarks: owner removes"
  on public.bookmarks for delete to authenticated
  using (user_id = (select auth.uid()));

-- hashtags
create policy "hashtags: readable"
  on public.hashtags for select to anon, authenticated
  using (true);

create policy "post_hashtags: visible with the post"
  on public.post_hashtags for select to anon, authenticated
  using (public.can_view_post(post_id));

-- blocks and mutes: only the person who created them can see them
create policy "blocks: own"
  on public.blocks for select to authenticated
  using (blocker_id = (select auth.uid()));

create policy "blocks: create own"
  on public.blocks for insert to authenticated
  with check (blocker_id = (select auth.uid()));

create policy "blocks: remove own"
  on public.blocks for delete to authenticated
  using (blocker_id = (select auth.uid()));

create policy "mutes: own"
  on public.mutes for select to authenticated
  using (muter_id = (select auth.uid()));

create policy "mutes: create own"
  on public.mutes for insert to authenticated
  with check (muter_id = (select auth.uid()));

create policy "mutes: remove own"
  on public.mutes for delete to authenticated
  using (muter_id = (select auth.uid()));

-- reports: reporters see their own; staff see all. The reported member never
-- sees reports about them.
create policy "reports: reporter reads own"
  on public.reports for select to authenticated
  using (reporter_id = (select auth.uid()));

create policy "reports: staff read"
  on public.reports for select to authenticated
  using ((select public.current_user_is_staff()));

create policy "reports: members report"
  on public.reports for insert to authenticated
  with check (reporter_id = (select auth.uid()));

-- moderation_actions: staff read; owners see theirs through
-- get_my_moderation_actions(), which leaves out the moderator.
create policy "moderation_actions: staff read"
  on public.moderation_actions for select to authenticated
  using ((select public.current_user_is_staff()));

-- appeals
create policy "appeals: owner reads"
  on public.moderation_appeals for select to authenticated
  using (user_id = (select auth.uid()));

create policy "appeals: staff read"
  on public.moderation_appeals for select to authenticated
  using ((select public.current_user_is_staff()));

create policy "appeals: owner appeals actions on their content"
  on public.moderation_appeals for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and public.can_appeal_action(action_id)
  );
