-- =============================================================================
-- One in Christ — Phase 3: accounts, profiles, settings, roles, notifications
-- =============================================================================
-- Security model
--   * Every table has Row Level Security enabled.
--   * The `anon` and `authenticated` roles get no table privileges by default;
--     only the specific columns users may change are granted back.
--   * Profiles, settings and the default `member` role are created by a
--     trigger on auth.users, never by the client.
--   * Roles can only be changed through `public.set_user_role`, which checks
--     the caller's own roles on the server and refuses self-modification.
--   * Other people's profiles are only readable through
--     `public.get_public_profile`, which applies each user's privacy settings.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Types
-- -----------------------------------------------------------------------------
create type public.app_role as enum (
  'member',
  'church_leader',
  'ministry',
  'moderator',
  'admin',
  'super_admin'
);

-- public:  anyone, including visitors who are not signed in
-- members: signed-in members only
-- private: only the owner
create type public.profile_visibility as enum ('public', 'members', 'private');

-- -----------------------------------------------------------------------------
-- Helpers
-- -----------------------------------------------------------------------------
create function public.supported_languages()
returns text[]
language sql
immutable
set search_path = ''
as $$
  select array['en', 'sq', 'sv', 'de', 'es', 'fr', 'pt']::text[];
$$;

create function public.supported_interests()
returns text[]
language sql
immutable
set search_path = ''
as $$
  select array[
    'bible_study',
    'prayer',
    'community',
    'discipleship',
    'evangelism',
    'videos',
    'church_ministry'
  ]::text[];
$$;

-- Usernames that could be mistaken for official accounts or app routes.
create function public.is_reserved_username(p_username text)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select lower(p_username) = any (array[
    'admin', 'administrator', 'root', 'system', 'support', 'help', 'staff',
    'moderator', 'mod', 'official', 'oneinchrist', 'one_in_christ', 'team',
    'security', 'privacy', 'legal', 'terms', 'settings', 'profile', 'dashboard',
    'login', 'logout', 'register', 'signup', 'signin', 'onboarding', 'account',
    'api', 'auth', 'about', 'contact', 'mission', 'bible', 'grow', 'community',
    'churches', 'jesus', 'christ', 'god', 'null', 'undefined', 'anonymous'
  ]::text[]);
$$;

create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- profiles: one row per account, created by trigger
-- -----------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  -- Lowercase handle used in public profile URLs. Null until chosen in onboarding.
  username text unique,
  full_name text not null,
  -- Storage object path inside the `avatars` bucket: <user id>/<file name>.
  avatar_path text,
  bio text,
  -- ISO 3166-1 alpha-2 country code.
  country text,
  city text,
  onboarding_completed_at timestamptz,
  terms_accepted_at timestamptz,
  privacy_accepted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint profiles_username_format
    check (username ~ '^[a-z0-9][a-z0-9_]{1,28}[a-z0-9]$'),
  constraint profiles_username_not_reserved
    check (username is null or not public.is_reserved_username(username)),
  constraint profiles_full_name_length
    check (char_length(btrim(full_name)) between 1 and 80),
  constraint profiles_bio_length
    check (bio is null or char_length(bio) <= 280),
  constraint profiles_country_format
    check (country is null or country ~ '^[A-Z]{2}$'),
  constraint profiles_city_length
    check (city is null or char_length(btrim(city)) between 1 and 80),
  constraint profiles_avatar_path_owner
    check (
      avatar_path is null
      or avatar_path ~ ('^' || id::text || '/[A-Za-z0-9_-]{8,64}\.(webp|jpg|png)$')
    )
);

comment on table public.profiles is
  'Account profile. Read others only through public.get_public_profile().';

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- user_settings: privacy, notification and language preferences
-- -----------------------------------------------------------------------------
create table public.user_settings (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  profile_visibility public.profile_visibility not null default 'members',
  show_bio boolean not null default true,
  show_country boolean not null default true,
  -- Whether a public profile may be listed in future member search and
  -- indexed by search engines.
  discoverable boolean not null default false,
  email_notifications boolean not null default true,
  in_app_notifications boolean not null default true,
  preferred_language text not null default 'en',
  -- Optional onboarding interests. Content preferences only; not a statement
  -- of religious identity or spiritual standing.
  interests text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint user_settings_language_supported
    check (preferred_language = any (public.supported_languages())),
  constraint user_settings_interests_supported
    check (interests <@ public.supported_interests())
);

create trigger user_settings_set_updated_at
  before update on public.user_settings
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- user_roles: one row per granted role
-- -----------------------------------------------------------------------------
create table public.user_roles (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  role public.app_role not null,
  granted_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),

  constraint user_roles_unique unique (user_id, role)
);

create index user_roles_role_idx on public.user_roles (role);

-- -----------------------------------------------------------------------------
-- notifications: minimal foundation for future in-app notifications
-- -----------------------------------------------------------------------------
create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  type text not null,
  title text not null,
  body text,
  -- Internal path only, e.g. /settings/privacy. Never an external URL.
  link text,
  is_read boolean not null default false,
  read_at timestamptz,
  created_at timestamptz not null default now(),

  constraint notifications_type_format check (type ~ '^[a-z][a-z0-9_.]{1,63}$'),
  constraint notifications_title_length check (char_length(title) between 1 and 200),
  constraint notifications_body_length check (body is null or char_length(body) <= 2000),
  constraint notifications_link_internal check (link is null or link ~ '^/[^/\\]')
);

create index notifications_user_created_idx
  on public.notifications (user_id, created_at desc);
create index notifications_user_unread_idx
  on public.notifications (user_id) where not is_read;

-- -----------------------------------------------------------------------------
-- Role helpers (only ever about the current user)
-- -----------------------------------------------------------------------------
create function public.current_user_has_role(p_role public.app_role)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.user_roles r
    where r.user_id = auth.uid() and r.role = p_role
  );
$$;

create function public.current_user_is_staff()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.user_roles r
    where r.user_id = auth.uid()
      and r.role in ('moderator', 'admin', 'super_admin')
  );
$$;

-- -----------------------------------------------------------------------------
-- New account bootstrap
-- -----------------------------------------------------------------------------
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_name text := left(btrim(coalesce(new.raw_user_meta_data ->> 'full_name', '')), 80);
  v_language text := coalesce(new.raw_user_meta_data ->> 'preferred_language', 'en');
  v_terms boolean := coalesce(new.raw_user_meta_data ->> 'accepted_terms', '') = 'true';
  v_privacy boolean := coalesce(new.raw_user_meta_data ->> 'accepted_privacy', '') = 'true';
begin
  if v_name = '' then
    v_name := 'Member';
  end if;
  if not (v_language = any (public.supported_languages())) then
    v_language := 'en';
  end if;

  insert into public.profiles (id, full_name, terms_accepted_at, privacy_accepted_at)
  values (
    new.id,
    v_name,
    case when v_terms then now() end,
    case when v_privacy then now() end
  );

  insert into public.user_settings (user_id, preferred_language)
  values (new.id, v_language);

  -- Every account starts as a member. Elevated roles are never derived from
  -- user-supplied metadata.
  insert into public.user_roles (user_id, role)
  values (new.id, 'member');

  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- -----------------------------------------------------------------------------
-- Role management (server-side authorization)
-- -----------------------------------------------------------------------------
-- Admins may grant or revoke church_leader, ministry and moderator.
-- Only super admins may grant or revoke admin and super_admin.
-- Nobody may change their own roles, and `member` cannot be removed.
-- The first super admin is created from the SQL editor (see README).
create function public.set_user_role(
  p_target uuid,
  p_role public.app_role,
  p_grant boolean
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_caller uuid := auth.uid();
  v_caller_is_super boolean;
  v_caller_is_admin boolean;
begin
  if v_caller is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;

  if p_target = v_caller then
    raise exception 'You cannot change your own roles' using errcode = '42501';
  end if;

  if p_role = 'member' and not p_grant then
    raise exception 'The member role cannot be removed' using errcode = '22023';
  end if;

  select
    bool_or(role = 'super_admin'),
    bool_or(role in ('admin', 'super_admin'))
  into v_caller_is_super, v_caller_is_admin
  from public.user_roles
  where user_id = v_caller;

  if not coalesce(v_caller_is_admin, false) then
    raise exception 'Not authorized to manage roles' using errcode = '42501';
  end if;

  if p_role in ('admin', 'super_admin') and not coalesce(v_caller_is_super, false) then
    raise exception 'Only a super admin can manage this role' using errcode = '42501';
  end if;

  if not coalesce(v_caller_is_super, false) and exists (
    select 1 from public.user_roles
    where user_id = p_target and role in ('admin', 'super_admin')
  ) then
    raise exception 'Only a super admin can change an administrator' using errcode = '42501';
  end if;

  if p_grant then
    insert into public.user_roles (user_id, role, granted_by)
    values (p_target, p_role, v_caller)
    on conflict (user_id, role) do nothing;
  else
    delete from public.user_roles where user_id = p_target and role = p_role;
  end if;
end;
$$;

-- -----------------------------------------------------------------------------
-- Profile lookups
-- -----------------------------------------------------------------------------
-- Returns a profile only if the caller may see it, with fields hidden
-- according to the owner's privacy settings. The owner always sees everything.
create function public.get_public_profile(p_username text)
returns table (
  username text,
  full_name text,
  avatar_path text,
  bio text,
  country text,
  city text,
  joined_at timestamptz,
  visibility public.profile_visibility,
  indexable boolean,
  is_owner boolean
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    p.username,
    p.full_name,
    p.avatar_path,
    case when p.id = auth.uid() or s.show_bio then p.bio end,
    case when p.id = auth.uid() or s.show_country then p.country end,
    case when p.id = auth.uid() or s.show_country then p.city end,
    p.created_at,
    s.profile_visibility,
    s.profile_visibility = 'public' and s.discoverable,
    coalesce(p.id = auth.uid(), false)
  from public.profiles p
  join public.user_settings s on s.user_id = p.id
  where p.username = lower(btrim(p_username))
    and (
      p.id = auth.uid()
      or s.profile_visibility = 'public'
      or (s.profile_visibility = 'members' and auth.uid() is not null)
    );
$$;

-- True if the username is well-formed, not reserved and not used by someone else.
create function public.username_available(p_username text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select
    p_username ~ '^[a-z0-9][a-z0-9_]{1,28}[a-z0-9]$'
    and not public.is_reserved_username(p_username)
    and not exists (
      select 1 from public.profiles p
      where p.username = p_username
        and p.id is distinct from auth.uid()
    );
$$;

-- -----------------------------------------------------------------------------
-- Privileges
-- -----------------------------------------------------------------------------
revoke all on public.profiles, public.user_settings, public.user_roles, public.notifications
  from anon, authenticated;

grant select on public.profiles to authenticated;
grant update (username, full_name, avatar_path, bio, country, city, onboarding_completed_at)
  on public.profiles to authenticated;

grant select on public.user_settings to authenticated;
grant update (
  profile_visibility, show_bio, show_country, discoverable,
  email_notifications, in_app_notifications, preferred_language, interests
) on public.user_settings to authenticated;

grant select on public.user_roles to authenticated;

grant select, delete on public.notifications to authenticated;
grant update (is_read, read_at) on public.notifications to authenticated;

revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.set_user_role(uuid, public.app_role, boolean) from public, anon;
grant execute on function public.set_user_role(uuid, public.app_role, boolean) to authenticated;
revoke execute on function public.current_user_has_role(public.app_role) from public, anon;
grant execute on function public.current_user_has_role(public.app_role) to authenticated;
revoke execute on function public.current_user_is_staff() from public, anon;
grant execute on function public.current_user_is_staff() to authenticated;
revoke execute on function public.username_available(text) from public, anon;
grant execute on function public.username_available(text) to authenticated;
grant execute on function public.get_public_profile(text) to anon, authenticated;

-- -----------------------------------------------------------------------------
-- Row Level Security
-- -----------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.user_settings enable row level security;
alter table public.user_roles enable row level security;
alter table public.notifications enable row level security;

-- profiles
create policy "profiles: owner can read"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()));

create policy "profiles: staff can read"
  on public.profiles for select to authenticated
  using ((select public.current_user_is_staff()));

create policy "profiles: owner can update"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- user_settings
create policy "user_settings: owner can read"
  on public.user_settings for select to authenticated
  using (user_id = (select auth.uid()));

create policy "user_settings: owner can update"
  on public.user_settings for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

-- user_roles: read-only for users; changes go through set_user_role()
create policy "user_roles: owner can read"
  on public.user_roles for select to authenticated
  using (user_id = (select auth.uid()));

create policy "user_roles: staff can read"
  on public.user_roles for select to authenticated
  using ((select public.current_user_is_staff()));

-- notifications: created by trusted server code (service role) only
create policy "notifications: owner can read"
  on public.notifications for select to authenticated
  using (user_id = (select auth.uid()));

create policy "notifications: owner can mark read"
  on public.notifications for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "notifications: owner can delete"
  on public.notifications for delete to authenticated
  using (user_id = (select auth.uid()));
