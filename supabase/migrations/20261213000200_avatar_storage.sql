-- =============================================================================
-- One in Christ — Phase 3: profile photo storage
-- =============================================================================
-- Bucket `avatars`
--   * Public read, so profile photos can be served through the CDN and the
--     Next.js image optimizer. File names are random, and a photo's path is
--     only returned to people allowed to see the profile.
--   * Max 2 MB per file; JPEG, PNG and WebP only (enforced by Storage itself).
--   * Each user may only write inside the folder named after their user id.
-- =============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'avatars',
  'avatars',
  true,
  2097152,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "avatars: owner can read own files"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
  );

create policy "avatars: owner can upload to own folder"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
    and array_length(storage.foldername(name), 1) = 1
    and lower(storage.extension(name)) in ('webp', 'jpg', 'png')
  );

create policy "avatars: owner can replace own files"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
  )
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
    and array_length(storage.foldername(name), 1) = 1
    and lower(storage.extension(name)) in ('webp', 'jpg', 'png')
  );

create policy "avatars: owner can delete own files"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
  );
