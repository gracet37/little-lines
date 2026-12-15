-- Only needed if you already ran the first supabase.sql: adds photo/video to milestones.
alter table milestones add column media_path text;
alter table milestones add column media_type text check (media_type in ('image','video'));
-- Then in Storage > photos > settings, set a file size limit (e.g. 50 MB) and allow image/* and video/*.

-- One folder per household. Every signed-in member can read, upload, replace, and delete its files.
drop policy if exists "household photos" on storage.objects;
drop policy if exists "read own photos" on storage.objects;
drop policy if exists "upload own photos" on storage.objects;
drop policy if exists "update own photos" on storage.objects;
drop policy if exists "delete own photos" on storage.objects;
drop policy if exists "read household photos" on storage.objects;
drop policy if exists "upload household photos" on storage.objects;
drop policy if exists "update household photos" on storage.objects;
drop policy if exists "delete household photos" on storage.objects;
create policy "read household photos" on storage.objects for select to authenticated
  using (bucket_id = 'photos' and (storage.foldername(name))[1] = my_household()::text);
create policy "upload household photos" on storage.objects for insert to authenticated
  with check (bucket_id = 'photos' and (storage.foldername(name))[1] = my_household()::text);
create policy "update household photos" on storage.objects for update to authenticated
  using (bucket_id = 'photos' and (storage.foldername(name))[1] = my_household()::text)
  with check (bucket_id = 'photos' and (storage.foldername(name))[1] = my_household()::text);
create policy "delete household photos" on storage.objects for delete to authenticated
  using (bucket_id = 'photos' and (storage.foldername(name))[1] = my_household()::text);
