-- =============================================================================
-- Phase 5: Bible reading
--
-- Public reference data:   bible_translations, bible_books
-- Private member data:     user_bible_preferences, user_bible_bookmarks,
--                          user_bible_highlights, user_bible_notes,
--                          user_bible_reading_history,
--                          user_bible_reading_progress
--
-- Scripture text is NOT stored here. The app ships it as read-only files
-- (data/bible), so public reading never depends on private tables.
--
-- Verse references are translation-independent: book id (USFM), chapter and
-- verse in the canonical numbering of bible_books. The app converts to and
-- from a translation's own numbering.
--
-- Private tables are visible only to their owner. Nobody else, including
-- moderators and administrators, has a policy to read them.
-- =============================================================================

create type public.bible_testament as enum ('old', 'new');
create type public.bible_highlight_color as enum ('yellow', 'green', 'blue', 'pink', 'purple');
create type public.bible_progress_status as enum ('read', 'completed');
create type public.bible_reading_theme as enum ('light', 'sepia', 'dark');

-- -----------------------------------------------------------------------------
-- Reference data
-- -----------------------------------------------------------------------------
create table public.bible_translations (
  id text primary key check (id ~ '^[a-z0-9]{2,20}$'),
  name text not null check (char_length(name) between 1 and 120),
  abbreviation text not null check (char_length(abbreviation) between 1 and 20),
  language_code text not null check (language_code ~ '^[a-z]{2,3}(-[A-Za-z0-9]{2,8})*$'),
  copyright_owner text,
  license_information text not null,
  attribution_text text not null,
  provider text not null,
  source_url text,
  supported_regions text not null default 'worldwide',
  -- Off until the license has been checked. The app never shows it before.
  is_active boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.bible_books (
  id text primary key check (id ~ '^[A-Z0-9]{3}$'),
  name text not null unique,
  abbreviation text not null unique,
  testament public.bible_testament not null,
  book_order smallint not null unique check (book_order between 1 and 66),
  chapter_count smallint not null check (chapter_count between 1 and 150),
  -- Number of verses in each chapter (canonical numbering).
  verse_counts smallint[] not null,
  check (cardinality(verse_counts) = chapter_count)
);

insert into public.bible_translations
  (id, name, abbreviation, language_code, copyright_owner, license_information, attribution_text, provider, source_url, supported_regions, is_active)
values
  ('web', 'World English Bible', 'WEB', 'en', null,
   'Public domain. The publisher dedicated the text to the public domain. “World English Bible” is a trademark of eBible.org and may only be used for faithful, unaltered copies.',
   'World English Bible (WEB), public domain.',
   'bundled', 'https://ebible.org/web/', 'worldwide', true);

insert into public.bible_books (id, name, abbreviation, testament, book_order, chapter_count, verse_counts)
values
  ('GEN', 'Genesis', 'Gen', 'old', 1, 50, '{31,25,24,26,32,22,24,22,29,32,32,20,18,24,21,16,27,33,38,18,34,24,20,67,34,35,46,22,35,43,55,32,20,31,29,43,36,30,23,23,57,38,34,34,28,34,31,22,33,26}'),
  ('EXO', 'Exodus', 'Exod', 'old', 2, 40, '{22,25,22,31,23,30,25,32,35,29,10,51,22,31,27,36,16,27,25,26,36,31,33,18,40,37,21,43,46,38,18,35,23,35,35,38,29,31,43,38}'),
  ('LEV', 'Leviticus', 'Lev', 'old', 3, 27, '{17,16,17,35,19,30,38,36,24,20,47,8,59,57,33,34,16,30,37,27,24,33,44,23,55,46,34}'),
  ('NUM', 'Numbers', 'Num', 'old', 4, 36, '{54,34,51,49,31,27,89,26,23,36,35,16,33,45,41,50,13,32,22,29,35,41,30,25,18,65,23,31,40,16,54,42,56,29,34,13}'),
  ('DEU', 'Deuteronomy', 'Deut', 'old', 5, 34, '{46,37,29,49,33,25,26,20,29,22,32,32,18,29,23,22,20,22,21,20,23,30,25,22,19,19,26,68,29,20,30,52,29,12}'),
  ('JOS', 'Joshua', 'Josh', 'old', 6, 24, '{18,24,17,24,15,27,26,35,27,43,23,24,33,15,63,10,18,28,51,9,45,34,16,33}'),
  ('JDG', 'Judges', 'Judg', 'old', 7, 21, '{36,23,31,24,31,40,25,35,57,18,40,15,25,20,20,31,13,31,30,48,25}'),
  ('RUT', 'Ruth', 'Ruth', 'old', 8, 4, '{22,23,18,22}'),
  ('1SA', '1 Samuel', '1 Sam', 'old', 9, 31, '{28,36,21,22,12,21,17,22,27,27,15,25,23,52,35,23,58,30,24,42,15,23,29,22,44,25,12,25,11,31,13}'),
  ('2SA', '2 Samuel', '2 Sam', 'old', 10, 24, '{27,32,39,12,25,23,29,18,13,19,27,31,39,33,37,23,29,33,43,26,22,51,39,25}'),
  ('1KI', '1 Kings', '1 Kgs', 'old', 11, 22, '{53,46,28,34,18,38,51,66,28,29,43,33,34,31,34,34,24,46,21,43,29,53}'),
  ('2KI', '2 Kings', '2 Kgs', 'old', 12, 25, '{18,25,27,44,27,33,20,29,37,36,21,21,25,29,38,20,41,37,37,21,26,20,37,20,30}'),
  ('1CH', '1 Chronicles', '1 Chr', 'old', 13, 29, '{54,55,24,43,26,81,40,40,44,14,47,40,14,17,29,43,27,17,19,8,30,19,32,31,31,32,34,21,30}'),
  ('2CH', '2 Chronicles', '2 Chr', 'old', 14, 36, '{17,18,17,22,14,42,22,18,31,19,23,16,22,15,19,14,19,34,11,37,20,12,21,27,28,23,9,27,36,27,21,33,25,33,27,23}'),
  ('EZR', 'Ezra', 'Ezra', 'old', 15, 10, '{11,70,13,24,17,22,28,36,15,44}'),
  ('NEH', 'Nehemiah', 'Neh', 'old', 16, 13, '{11,20,32,23,19,19,73,18,38,39,36,47,31}'),
  ('EST', 'Esther', 'Esth', 'old', 17, 10, '{22,23,15,17,14,14,10,17,32,3}'),
  ('JOB', 'Job', 'Job', 'old', 18, 42, '{22,13,26,21,27,30,21,22,35,22,20,25,28,22,35,22,16,21,29,29,34,30,17,25,6,14,23,28,25,31,40,22,33,37,16,33,24,41,30,24,34,17}'),
  ('PSA', 'Psalms', 'Ps', 'old', 19, 150, '{6,12,8,8,12,10,17,9,20,18,7,8,6,7,5,11,15,50,14,9,13,31,6,10,22,12,14,9,11,12,24,11,22,22,28,12,40,22,13,17,13,11,5,26,17,11,9,14,20,23,19,9,6,7,23,13,11,11,17,12,8,12,11,10,13,20,7,35,36,5,24,20,28,23,10,12,20,72,13,19,16,8,18,12,13,17,7,18,52,17,16,15,5,23,11,13,12,9,9,5,8,28,22,35,45,48,43,13,31,7,10,10,9,8,18,19,2,29,176,7,8,9,4,8,5,6,5,6,8,8,3,18,3,3,21,26,9,8,24,13,10,7,12,15,21,10,20,14,9,6}'),
  ('PRO', 'Proverbs', 'Prov', 'old', 20, 31, '{33,22,35,27,23,35,27,36,18,32,31,28,25,35,33,33,28,24,29,30,31,29,35,34,28,28,27,28,27,33,31}'),
  ('ECC', 'Ecclesiastes', 'Eccl', 'old', 21, 12, '{18,26,22,16,20,12,29,17,18,20,10,14}'),
  ('SNG', 'Song of Solomon', 'Song', 'old', 22, 8, '{17,17,11,16,16,13,13,14}'),
  ('ISA', 'Isaiah', 'Isa', 'old', 23, 66, '{31,22,26,6,30,13,25,22,21,34,16,6,22,32,9,14,14,7,25,6,17,25,18,23,12,21,13,29,24,33,9,20,24,17,10,22,38,22,8,31,29,25,28,28,25,13,15,22,26,11,23,15,12,17,13,12,21,14,21,22,11,12,19,12,25,24}'),
  ('JER', 'Jeremiah', 'Jer', 'old', 24, 52, '{19,37,25,31,31,30,34,22,26,25,23,17,27,22,21,21,27,23,15,18,14,30,40,10,38,24,22,17,32,24,40,44,26,22,19,32,21,28,18,16,18,22,13,30,5,28,7,47,39,46,64,34}'),
  ('LAM', 'Lamentations', 'Lam', 'old', 25, 5, '{22,22,66,22,22}'),
  ('EZK', 'Ezekiel', 'Ezek', 'old', 26, 48, '{28,10,27,17,17,14,27,18,11,22,25,28,23,23,8,63,24,32,14,49,32,31,49,27,17,21,36,26,21,26,18,32,33,31,15,38,28,23,29,49,26,20,27,31,25,24,23,35}'),
  ('DAN', 'Daniel', 'Dan', 'old', 27, 12, '{21,49,30,37,31,28,28,27,27,21,45,13}'),
  ('HOS', 'Hosea', 'Hos', 'old', 28, 14, '{11,23,5,19,15,11,16,14,17,15,12,14,16,9}'),
  ('JOL', 'Joel', 'Joel', 'old', 29, 3, '{20,32,21}'),
  ('AMO', 'Amos', 'Amos', 'old', 30, 9, '{15,16,15,13,27,14,17,14,15}'),
  ('OBA', 'Obadiah', 'Obad', 'old', 31, 1, '{21}'),
  ('JON', 'Jonah', 'Jonah', 'old', 32, 4, '{17,10,10,11}'),
  ('MIC', 'Micah', 'Mic', 'old', 33, 7, '{16,13,12,13,15,16,20}'),
  ('NAM', 'Nahum', 'Nah', 'old', 34, 3, '{15,13,19}'),
  ('HAB', 'Habakkuk', 'Hab', 'old', 35, 3, '{17,20,19}'),
  ('ZEP', 'Zephaniah', 'Zeph', 'old', 36, 3, '{18,15,20}'),
  ('HAG', 'Haggai', 'Hag', 'old', 37, 2, '{15,23}'),
  ('ZEC', 'Zechariah', 'Zech', 'old', 38, 14, '{21,13,10,14,11,15,14,23,17,12,17,14,9,21}'),
  ('MAL', 'Malachi', 'Mal', 'old', 39, 4, '{14,17,18,6}'),
  ('MAT', 'Matthew', 'Matt', 'new', 40, 28, '{25,23,17,25,48,34,29,34,38,42,30,50,58,36,39,28,27,35,30,34,46,46,39,51,46,75,66,20}'),
  ('MRK', 'Mark', 'Mark', 'new', 41, 16, '{45,28,35,41,43,56,37,38,50,52,33,44,37,72,47,20}'),
  ('LUK', 'Luke', 'Luke', 'new', 42, 24, '{80,52,38,44,39,49,50,56,62,42,54,59,35,35,32,31,37,43,48,47,38,71,56,53}'),
  ('JHN', 'John', 'John', 'new', 43, 21, '{51,25,36,54,47,71,53,59,41,42,57,50,38,31,27,33,26,40,42,31,25}'),
  ('ACT', 'Acts', 'Acts', 'new', 44, 28, '{26,47,26,37,42,15,60,40,43,48,30,25,52,28,41,40,34,28,41,38,40,30,35,27,27,32,44,31}'),
  ('ROM', 'Romans', 'Rom', 'new', 45, 16, '{32,29,31,25,21,23,25,39,33,21,36,21,14,23,33,27}'),
  ('1CO', '1 Corinthians', '1 Cor', 'new', 46, 16, '{31,16,23,21,13,20,40,13,27,33,34,31,13,40,58,24}'),
  ('2CO', '2 Corinthians', '2 Cor', 'new', 47, 13, '{24,17,18,18,21,18,16,24,15,18,33,21,14}'),
  ('GAL', 'Galatians', 'Gal', 'new', 48, 6, '{24,21,29,31,26,18}'),
  ('EPH', 'Ephesians', 'Eph', 'new', 49, 6, '{23,22,21,32,33,24}'),
  ('PHP', 'Philippians', 'Phil', 'new', 50, 4, '{30,30,21,23}'),
  ('COL', 'Colossians', 'Col', 'new', 51, 4, '{29,23,25,18}'),
  ('1TH', '1 Thessalonians', '1 Thess', 'new', 52, 5, '{10,20,13,18,28}'),
  ('2TH', '2 Thessalonians', '2 Thess', 'new', 53, 3, '{12,17,18}'),
  ('1TI', '1 Timothy', '1 Tim', 'new', 54, 6, '{20,15,16,16,25,21}'),
  ('2TI', '2 Timothy', '2 Tim', 'new', 55, 4, '{18,26,17,22}'),
  ('TIT', 'Titus', 'Titus', 'new', 56, 3, '{16,15,15}'),
  ('PHM', 'Philemon', 'Phlm', 'new', 57, 1, '{25}'),
  ('HEB', 'Hebrews', 'Heb', 'new', 58, 13, '{14,18,19,16,14,20,28,13,28,39,40,29,25}'),
  ('JAS', 'James', 'Jas', 'new', 59, 5, '{27,26,18,17,20}'),
  ('1PE', '1 Peter', '1 Pet', 'new', 60, 5, '{25,25,22,19,14}'),
  ('2PE', '2 Peter', '2 Pet', 'new', 61, 3, '{21,22,18}'),
  ('1JN', '1 John', '1 John', 'new', 62, 5, '{10,29,24,21,21}'),
  ('2JN', '2 John', '2 John', 'new', 63, 1, '{13}'),
  ('3JN', '3 John', '3 John', 'new', 64, 1, '{14}'),
  ('JUD', 'Jude', 'Jude', 'new', 65, 1, '{25}'),
  ('REV', 'Revelation', 'Rev', 'new', 66, 22, '{20,29,22,11,14,17,17,13,21,11,19,17,18,20,8,21,18,24,21,15,27,21}');

-- -----------------------------------------------------------------------------
-- Private member data
-- -----------------------------------------------------------------------------
create table public.user_bible_preferences (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique default auth.uid() references public.profiles (id) on delete cascade,
  translation_id text not null default 'web' references public.bible_translations (id),
  font_size smallint not null default 2 check (font_size between 0 and 5),
  line_spacing smallint not null default 1 check (line_spacing between 0 and 2),
  reading_width smallint not null default 1 check (reading_width between 0 and 2),
  reading_theme public.bible_reading_theme not null default 'light',
  updated_at timestamptz not null default now()
);

create table public.user_bible_bookmarks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  translation_id text not null references public.bible_translations (id),
  book_id text not null references public.bible_books (id),
  chapter_number smallint not null,
  verse_number smallint not null,
  label text check (char_length(label) between 1 and 80),
  created_at timestamptz not null default now(),
  unique (user_id, book_id, chapter_number, verse_number)
);
create index user_bible_bookmarks_recent_idx on public.user_bible_bookmarks (user_id, created_at desc, id desc);

create table public.user_bible_highlights (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  translation_id text not null references public.bible_translations (id),
  book_id text not null references public.bible_books (id),
  chapter_number smallint not null,
  verse_number smallint not null,
  color public.bible_highlight_color not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, book_id, chapter_number, verse_number)
);
create index user_bible_highlights_recent_idx on public.user_bible_highlights (user_id, updated_at desc, id desc);

create table public.user_bible_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  book_id text not null references public.bible_books (id),
  chapter_number smallint not null,
  -- Null: the note is about the whole chapter.
  verse_number smallint,
  title text not null default '' check (char_length(title) <= 120),
  content text not null check (char_length(btrim(content)) between 1 and 10000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index user_bible_notes_recent_idx on public.user_bible_notes (user_id, updated_at desc, id desc);
create index user_bible_notes_passage_idx on public.user_bible_notes (user_id, book_id, chapter_number);

-- Chapters a member has opened. Opening is not the same as reading.
create table public.user_bible_reading_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  translation_id text not null references public.bible_translations (id),
  book_id text not null references public.bible_books (id),
  chapter_number smallint not null,
  last_opened_at timestamptz not null default now(),
  unique (user_id, book_id, chapter_number)
);
create index user_bible_reading_history_recent_idx on public.user_bible_reading_history (user_id, last_opened_at desc, id desc);

-- Chapters a member has marked as read or completed. Only ever set by them.
create table public.user_bible_reading_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  book_id text not null references public.bible_books (id),
  chapter_number smallint not null,
  status public.bible_progress_status not null,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, book_id, chapter_number),
  check ((status = 'completed') = (completed_at is not null))
);

-- -----------------------------------------------------------------------------
-- Triggers
-- -----------------------------------------------------------------------------

-- Reject references that do not exist, such as John 22 or Psalm 23:9.
create function public.check_bible_reference()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  counts smallint[];
  verse integer;
begin
  select b.verse_counts into counts from public.bible_books b where b.id = new.book_id;
  if counts is null or new.chapter_number < 1 or new.chapter_number > cardinality(counts) then
    raise exception 'oic:invalid_reference' using errcode = 'check_violation';
  end if;
  verse := (to_jsonb(new) ->> 'verse_number')::integer;
  if verse is not null and (verse < 1 or verse > counts[new.chapter_number]) then
    raise exception 'oic:invalid_reference' using errcode = 'check_violation';
  end if;
  return new;
end;
$$;

create function public.set_bible_completed_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.status <> 'completed' then
    new.completed_at := null;
  elsif tg_op = 'INSERT' or old.status is distinct from 'completed' then
    new.completed_at := now();
  else
    new.completed_at := old.completed_at;
  end if;
  return new;
end;
$$;

-- The database sets the time, so it cannot be back- or forward-dated.
create function public.set_bible_opened_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.last_opened_at := now();
  return new;
end;
$$;

revoke all on function public.check_bible_reference() from public, anon, authenticated;
revoke all on function public.set_bible_completed_at() from public, anon, authenticated;
revoke all on function public.set_bible_opened_at() from public, anon, authenticated;

create trigger check_reference before insert or update on public.user_bible_bookmarks
  for each row execute function public.check_bible_reference();
create trigger check_reference before insert or update on public.user_bible_highlights
  for each row execute function public.check_bible_reference();
create trigger check_reference before insert or update on public.user_bible_notes
  for each row execute function public.check_bible_reference();
create trigger check_reference before insert or update on public.user_bible_reading_history
  for each row execute function public.check_bible_reference();
create trigger check_reference before insert or update on public.user_bible_reading_progress
  for each row execute function public.check_bible_reference();

create trigger set_updated_at before update on public.user_bible_preferences
  for each row execute function public.set_updated_at();
create trigger set_updated_at before update on public.user_bible_highlights
  for each row execute function public.set_updated_at();
create trigger set_updated_at before update on public.user_bible_notes
  for each row execute function public.set_updated_at();
create trigger set_updated_at before update on public.user_bible_reading_progress
  for each row execute function public.set_updated_at();

create trigger set_completed_at before insert or update on public.user_bible_reading_progress
  for each row execute function public.set_bible_completed_at();
create trigger set_opened_at before insert or update on public.user_bible_reading_history
  for each row execute function public.set_bible_opened_at();

-- -----------------------------------------------------------------------------
-- Privileges. Start from nothing: Supabase grants broad defaults.
-- -----------------------------------------------------------------------------
revoke all on
  public.bible_translations, public.bible_books,
  public.user_bible_preferences, public.user_bible_bookmarks, public.user_bible_highlights,
  public.user_bible_notes, public.user_bible_reading_history, public.user_bible_reading_progress
from anon, authenticated;

grant select on public.bible_translations, public.bible_books to anon, authenticated;

grant select, delete on
  public.user_bible_preferences, public.user_bible_bookmarks, public.user_bible_highlights,
  public.user_bible_notes, public.user_bible_reading_history, public.user_bible_reading_progress
to authenticated;

-- Reference columns are updatable because PostgREST upserts assign every
-- column sent; the policies still pin user_id to the caller. Row ids and
-- timestamps are never writable.
grant insert (user_id, translation_id, font_size, line_spacing, reading_width, reading_theme),
      update (user_id, translation_id, font_size, line_spacing, reading_width, reading_theme)
  on public.user_bible_preferences to authenticated;
grant insert (user_id, translation_id, book_id, chapter_number, verse_number, label),
      update (user_id, translation_id, book_id, chapter_number, verse_number, label)
  on public.user_bible_bookmarks to authenticated;
grant insert (user_id, translation_id, book_id, chapter_number, verse_number, color),
      update (user_id, translation_id, book_id, chapter_number, verse_number, color)
  on public.user_bible_highlights to authenticated;
grant insert (user_id, book_id, chapter_number, verse_number, title, content),
      update (title, content)
  on public.user_bible_notes to authenticated;
grant insert (user_id, translation_id, book_id, chapter_number),
      update (user_id, translation_id, book_id, chapter_number)
  on public.user_bible_reading_history to authenticated;
grant insert (user_id, book_id, chapter_number, status),
      update (user_id, book_id, chapter_number, status)
  on public.user_bible_reading_progress to authenticated;

-- -----------------------------------------------------------------------------
-- Row Level Security
-- -----------------------------------------------------------------------------
alter table public.bible_translations enable row level security;
alter table public.bible_books enable row level security;
alter table public.user_bible_preferences enable row level security;
alter table public.user_bible_bookmarks enable row level security;
alter table public.user_bible_highlights enable row level security;
alter table public.user_bible_notes enable row level security;
alter table public.user_bible_reading_history enable row level security;
alter table public.user_bible_reading_progress enable row level security;

-- Translations without a cleared license stay invisible.
create policy "bible_translations: active are public"
  on public.bible_translations for select to anon, authenticated
  using (is_active);
create policy "bible_books: public"
  on public.bible_books for select to anon, authenticated
  using (true);

-- user_bible_preferences: owner only
create policy "user_bible_preferences: read own"
  on public.user_bible_preferences for select to authenticated
  using (user_id = (select auth.uid()));
create policy "user_bible_preferences: create own"
  on public.user_bible_preferences for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.bible_translations t where t.id = translation_id and t.is_active)
  );
create policy "user_bible_preferences: update own"
  on public.user_bible_preferences for update to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.bible_translations t where t.id = translation_id and t.is_active)
  );
create policy "user_bible_preferences: delete own"
  on public.user_bible_preferences for delete to authenticated
  using (user_id = (select auth.uid()));

-- user_bible_bookmarks: owner only
create policy "user_bible_bookmarks: read own"
  on public.user_bible_bookmarks for select to authenticated
  using (user_id = (select auth.uid()));
create policy "user_bible_bookmarks: create own"
  on public.user_bible_bookmarks for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.bible_translations t where t.id = translation_id and t.is_active)
  );
create policy "user_bible_bookmarks: update own"
  on public.user_bible_bookmarks for update to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.bible_translations t where t.id = translation_id and t.is_active)
  );
create policy "user_bible_bookmarks: delete own"
  on public.user_bible_bookmarks for delete to authenticated
  using (user_id = (select auth.uid()));

-- user_bible_highlights: owner only
create policy "user_bible_highlights: read own"
  on public.user_bible_highlights for select to authenticated
  using (user_id = (select auth.uid()));
create policy "user_bible_highlights: create own"
  on public.user_bible_highlights for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.bible_translations t where t.id = translation_id and t.is_active)
  );
create policy "user_bible_highlights: update own"
  on public.user_bible_highlights for update to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.bible_translations t where t.id = translation_id and t.is_active)
  );
create policy "user_bible_highlights: delete own"
  on public.user_bible_highlights for delete to authenticated
  using (user_id = (select auth.uid()));

-- user_bible_notes: owner only
create policy "user_bible_notes: read own"
  on public.user_bible_notes for select to authenticated
  using (user_id = (select auth.uid()));
create policy "user_bible_notes: create own"
  on public.user_bible_notes for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "user_bible_notes: update own"
  on public.user_bible_notes for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
create policy "user_bible_notes: delete own"
  on public.user_bible_notes for delete to authenticated
  using (user_id = (select auth.uid()));

-- user_bible_reading_history: owner only
create policy "user_bible_reading_history: read own"
  on public.user_bible_reading_history for select to authenticated
  using (user_id = (select auth.uid()));
create policy "user_bible_reading_history: create own"
  on public.user_bible_reading_history for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.bible_translations t where t.id = translation_id and t.is_active)
  );
create policy "user_bible_reading_history: update own"
  on public.user_bible_reading_history for update to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.bible_translations t where t.id = translation_id and t.is_active)
  );
create policy "user_bible_reading_history: delete own"
  on public.user_bible_reading_history for delete to authenticated
  using (user_id = (select auth.uid()));

-- user_bible_reading_progress: owner only
create policy "user_bible_reading_progress: read own"
  on public.user_bible_reading_progress for select to authenticated
  using (user_id = (select auth.uid()));
create policy "user_bible_reading_progress: create own"
  on public.user_bible_reading_progress for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "user_bible_reading_progress: update own"
  on public.user_bible_reading_progress for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
create policy "user_bible_reading_progress: delete own"
  on public.user_bible_reading_progress for delete to authenticated
  using (user_id = (select auth.uid()));

-- -----------------------------------------------------------------------------
-- Read functions. SECURITY INVOKER: the policies above apply inside them.
-- -----------------------------------------------------------------------------

-- Per book: chapters opened, marked read and marked completed.
create function public.bible_reading_summary()
returns table (book_id text, opened integer, read integer, completed integer, last_opened_at timestamptz)
language sql
stable
security invoker
set search_path = ''
as $$
  select b.id,
         coalesce(h.opened, 0)::integer,
         coalesce(p.read, 0)::integer,
         coalesce(p.completed, 0)::integer,
         h.last_opened_at
    from public.bible_books b
    left join (
      select x.book_id, count(*) as opened, max(x.last_opened_at) as last_opened_at
        from public.user_bible_reading_history x
       where x.user_id = (select auth.uid())
       group by x.book_id
    ) h on h.book_id = b.id
    left join (
      select x.book_id,
             count(*) filter (where x.status = 'read') as read,
             count(*) filter (where x.status = 'completed') as completed
        from public.user_bible_reading_progress x
       where x.user_id = (select auth.uid())
       group by x.book_id
    ) p on p.book_id = b.id
   where h.book_id is not null or p.book_id is not null
   order by b.book_order;
$$;

-- Per book: number of bookmarks, highlights and notes, in Bible order.
create function public.bible_saved_counts()
returns table (book_id text, bookmarks integer, highlights integer, notes integer)
language sql
stable
security invoker
set search_path = ''
as $$
  select b.id,
         count(*) filter (where s.kind = 'b')::integer,
         count(*) filter (where s.kind = 'h')::integer,
         count(*) filter (where s.kind = 'n')::integer
    from (
      select x.book_id, 'b' as kind from public.user_bible_bookmarks x where x.user_id = (select auth.uid())
      union all
      select x.book_id, 'h' from public.user_bible_highlights x where x.user_id = (select auth.uid())
      union all
      select x.book_id, 'n' from public.user_bible_notes x where x.user_id = (select auth.uid())
    ) s
    join public.bible_books b on b.id = s.book_id
   group by b.id, b.book_order
   order by b.book_order;
$$;

-- Search the caller's own notes. Plain substring match; the query is data,
-- never a pattern.
create function public.search_bible_notes(
  p_query text default null,
  p_book text default null,
  p_limit integer default 20,
  p_offset integer default 0
)
returns setof public.user_bible_notes
language sql
stable
security invoker
set search_path = ''
as $$
  select n.*
    from public.user_bible_notes n
   where n.user_id = (select auth.uid())
     and (p_book is null or n.book_id = p_book)
     and (
       p_query is null or btrim(p_query) = ''
       or strpos(lower(n.title), lower(btrim(p_query))) > 0
       or strpos(lower(n.content), lower(btrim(p_query))) > 0
     )
   order by n.updated_at desc, n.id desc
   limit least(greatest(coalesce(p_limit, 20), 1), 101)
  offset least(greatest(coalesce(p_offset, 0), 0), 100000);
$$;

revoke all on function public.bible_reading_summary() from public, anon;
revoke all on function public.bible_saved_counts() from public, anon;
revoke all on function public.search_bible_notes(text, text, integer, integer) from public, anon;
grant execute on function public.bible_reading_summary() to authenticated;
grant execute on function public.bible_saved_counts() to authenticated;
grant execute on function public.search_bible_notes(text, text, integer, integer) to authenticated;
