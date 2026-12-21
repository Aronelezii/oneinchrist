-- =============================================================================
-- One in Christ — Phase 9: profile identity fields
-- =============================================================================
-- Adds to public.profiles:
--   * first_name / last_name: entered separately at sign-up and in account
--     settings. `full_name` stays (the community, search and profile pages
--     read it) but is now derived from them by a trigger and can no longer be
--     written by users directly.
--   * timezone: IANA zone name, validated against the database's zone list.
--   * account_status: active / suspended / deactivated. Never writable by
--     users; reserved for trusted server code and future moderation tools.
--
-- The email address stays in auth.users only (it is shown to its owner from
-- the session and changed through Supabase's verified email-change flow), and
-- the preferred language stays in public.user_settings.
-- =============================================================================

create type public.account_status as enum ('active', 'suspended', 'deactivated');

-- True if p_zone is a time zone name this database knows, such as
-- 'Europe/Stockholm' or 'UTC'.
create function public.is_valid_timezone(p_zone text)
returns boolean
language sql
stable
set search_path = ''
as $$
  select p_zone is not null
    and char_length(p_zone) <= 64
    and exists (select 1 from pg_catalog.pg_timezone_names where name = p_zone);
$$;

alter table public.profiles
  add column first_name text,
  add column last_name text,
  add column timezone text not null default 'UTC',
  add column account_status public.account_status not null default 'active';

-- Existing accounts: split the stored full name at the first space.
update public.profiles
set
  first_name = left(split_part(btrim(full_name), ' ', 1), 40),
  last_name = nullif(left(btrim(substr(btrim(full_name), char_length(split_part(btrim(full_name), ' ', 1)) + 1)), 40), '');

alter table public.profiles
  alter column first_name set not null,
  add constraint profiles_first_name_length
    check (char_length(btrim(first_name)) between 1 and 40 and first_name !~ '[[:cntrl:]]'),
  add constraint profiles_last_name_length
    check (last_name is null or (char_length(btrim(last_name)) between 1 and 40 and last_name !~ '[[:cntrl:]]'));

create index profiles_account_status_idx
  on public.profiles (account_status)
  where account_status <> 'active';

comment on column public.profiles.full_name is
  'Display name, derived from first_name and last_name by trigger.';
comment on column public.profiles.account_status is
  'Set by trusted server code only. Users cannot change it.';

-- Keep full_name in step with first/last name, trim whitespace, and validate
-- the time zone (a CHECK constraint cannot query the catalog).
create function public.profiles_normalize()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.first_name := btrim(new.first_name);
  new.last_name := nullif(btrim(coalesce(new.last_name, '')), '');
  new.full_name := btrim(new.first_name || ' ' || coalesce(new.last_name, ''));

  if not public.is_valid_timezone(new.timezone) then
    raise exception 'Unknown time zone' using errcode = '23514', constraint = 'profiles_timezone_valid';
  end if;

  return new;
end;
$$;

create trigger profiles_normalize
  before insert or update of first_name, last_name, full_name, timezone on public.profiles
  for each row execute function public.profiles_normalize();

-- -----------------------------------------------------------------------------
-- New account bootstrap: now reads first_name, last_name and timezone.
-- Older clients that still send full_name keep working.
-- -----------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  v_first text := left(btrim(regexp_replace(coalesce(v_meta ->> 'first_name', ''), '[[:cntrl:]]', '', 'g')), 40);
  v_last text := left(btrim(regexp_replace(coalesce(v_meta ->> 'last_name', ''), '[[:cntrl:]]', '', 'g')), 40);
  v_full text := btrim(regexp_replace(coalesce(v_meta ->> 'full_name', ''), '[[:cntrl:]]', '', 'g'));
  v_zone text := coalesce(v_meta ->> 'timezone', 'UTC');
  v_language text := coalesce(v_meta ->> 'preferred_language', 'en');
  v_terms boolean := coalesce(v_meta ->> 'accepted_terms', '') = 'true';
  v_privacy boolean := coalesce(v_meta ->> 'accepted_privacy', '') = 'true';
begin
  if v_first = '' and v_full <> '' then
    v_first := left(split_part(v_full, ' ', 1), 40);
    v_last := left(btrim(substr(v_full, char_length(split_part(v_full, ' ', 1)) + 1)), 40);
  end if;
  if v_first = '' then
    v_first := 'Member';
  end if;
  if not public.is_valid_timezone(v_zone) then
    v_zone := 'UTC';
  end if;
  if not (v_language = any (public.supported_languages())) then
    v_language := 'en';
  end if;

  insert into public.profiles (
    id, first_name, last_name, full_name, timezone, terms_accepted_at, privacy_accepted_at
  )
  values (
    new.id,
    v_first,
    nullif(v_last, ''),
    v_first, -- replaced by profiles_normalize
    v_zone,
    case when v_terms then now() end,
    case when v_privacy then now() end
  );

  insert into public.user_settings (user_id, preferred_language)
  values (new.id, v_language);

  -- Every account starts as an active member. Elevated roles and account
  -- status are never derived from user-supplied metadata.
  insert into public.user_roles (user_id, role)
  values (new.id, 'member');

  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

-- -----------------------------------------------------------------------------
-- Privileges: users edit their names and time zone, not the derived display
-- name and never their account status.
-- -----------------------------------------------------------------------------
revoke update (full_name) on public.profiles from authenticated;
grant update (first_name, last_name, timezone) on public.profiles to authenticated;

revoke execute on function public.profiles_normalize() from public, anon, authenticated;
grant execute on function public.is_valid_timezone(text) to anon, authenticated;
