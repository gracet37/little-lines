-- Only needed if you already ran the first supabase.sql: adds photo/video to milestones.
alter table milestones add column media_path text;
alter table milestones add column media_type text check (media_type in ('image','video'));
-- Then in Storage > photos > settings, set a file size limit (e.g. 50 MB) and allow image/* and video/*.
