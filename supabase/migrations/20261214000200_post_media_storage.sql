-- =============================================================================
-- One in Christ — Phase 4: post image storage
-- =============================================================================
-- Bucket `post-media`
--   * PRIVATE. Posts can be followers-only or private, so images are served
--     through short-lived signed URLs, and reading an object is allowed only
--     when the reader may see the post (public.can_view_post_media()).
--   * Max 5 MB per file; JPEG, PNG and WebP only (enforced by Storage). The
--     app resizes images in the browser and accepts at most 3 MB per image.
--   * Path: <user id>/<post id>/<random name>.<ext>. A member can only write
--     into folders of their own posts.
--   * Staff can read every object, to review reported posts.
-- =============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'post-media',
  'post-media',
  false,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "post-media: read when the post is visible"
  on storage.objects for select to anon, authenticated
  using (
    bucket_id = 'post-media'
    and (
      (storage.foldername(name))[1] = (select auth.uid()::text)
      or public.can_view_post_media(name)
    )
  );

create policy "post-media: staff read for moderation"
  on storage.objects for select to authenticated
  using (bucket_id = 'post-media' and (select public.current_user_is_staff()));

create policy "post-media: authors upload to their own posts"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'post-media'
    and array_length(storage.foldername(name), 1) = 2
    and (storage.foldername(name))[1] = (select auth.uid()::text)
    and exists (
      select 1 from public.posts p
      where p.id::text = (storage.foldername(name))[2]
        and p.user_id = (select auth.uid())
    )
    and lower(storage.extension(name)) in ('webp', 'jpg', 'png')
  );

create policy "post-media: authors delete their files"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'post-media'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
  );
