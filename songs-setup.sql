-- =========================================================
-- SwipeInvite: couples' own songs (Supabase → SQL Editor → Run once)
-- A public "songs" storage bucket: audio files only, up to 10 MB each.
-- Anyone filling in the details form can upload; anyone with the
-- invite link can play it. Nobody can list, change or delete files
-- from the website.
-- =========================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('songs', 'songs', true, 10485760,
        array['audio/mpeg','audio/mp3','audio/mp4','audio/x-m4a','audio/aac','audio/wav','audio/x-wav','audio/ogg','audio/webm'])
on conflict (id) do update
  set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "upload songs" on storage.objects;
create policy "upload songs" on storage.objects
  for insert to anon, authenticated
  with check (bucket_id = 'songs');

-- =========================================================
-- Couples' photos (Sheesh Mahal, Resham and any design with photo slots)
-- Public "photos" bucket: images only, up to 5 MB each (the website
-- shrinks photos to about 300 KB before uploading).
-- =========================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos', 'photos', true, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update
  set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "upload photos" on storage.objects;
create policy "upload photos" on storage.objects
  for insert to anon, authenticated
  with check (bucket_id = 'photos');
