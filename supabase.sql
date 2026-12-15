-- Run in Supabase SQL editor. Then create a PRIVATE storage bucket named "photos".
create table households (id uuid primary key);
create table members (
  user_id uuid primary key references auth.users on delete cascade,
  household_id uuid not null references households
);
create table entries (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references households,
  day date not null,
  body text not null default '' check (
    coalesce(array_length(regexp_split_to_array(trim(body), '\s+'), 1), 0) <= 500),
  image_path text,
  slept_through boolean not null default false,
  unique (household_id, day)
);
create table milestones (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references households,
  title text not null,
  achieved_on date not null,
  media_path text,
  media_type text check (media_type in ('image','video'))
);

create function my_household() returns uuid
language sql security definer stable set search_path = public
as $$ select household_id from members where user_id = auth.uid() $$;

alter table households enable row level security;
alter table members enable row level security;
alter table entries enable row level security;
alter table milestones enable row level security;

create policy "create household" on households for insert to authenticated with check (true);
create policy "see own household" on households for select using (id = my_household());
create policy "own member row" on members for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "household entries" on entries for all
  using (household_id = my_household()) with check (household_id = my_household());
create policy "household milestones" on milestones for all
  using (household_id = my_household()) with check (household_id = my_household());

-- One folder per household. Every member of that household can see and change its files.
create policy "read household photos" on storage.objects for select to authenticated
  using (bucket_id = 'photos' and (storage.foldername(name))[1] = my_household()::text);
create policy "upload household photos" on storage.objects for insert to authenticated
  with check (bucket_id = 'photos' and (storage.foldername(name))[1] = my_household()::text);
create policy "update household photos" on storage.objects for update to authenticated
  using (bucket_id = 'photos' and (storage.foldername(name))[1] = my_household()::text)
  with check (bucket_id = 'photos' and (storage.foldername(name))[1] = my_household()::text);
create policy "delete household photos" on storage.objects for delete to authenticated
  using (bucket_id = 'photos' and (storage.foldername(name))[1] = my_household()::text);
