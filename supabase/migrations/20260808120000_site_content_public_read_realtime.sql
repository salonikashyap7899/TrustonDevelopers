-- Make the live website reflect admin edits (and reflect them instantly).
--
-- The admin panel writes content with the service-role key (which bypasses
-- Row-Level Security), but the public website reads it with the anon key.
-- So the public site needs (1) a SELECT policy to read content, and (2) the
-- table added to Supabase Realtime so saved edits push to the live site
-- immediately instead of waiting for the fallback poll.

-- 1) Public (anon) + authenticated READ access to published content.
alter table public.site_content enable row level security;

drop policy if exists "Public read site_content" on public.site_content;
create policy "Public read site_content"
  on public.site_content
  for select
  to anon, authenticated
  using (true);

-- 2) Realtime: deliver the full row on updates and add the table to the
--    supabase_realtime publication (idempotent — ignores "already added").
alter table public.site_content replica identity full;

do $$
begin
  alter publication supabase_realtime add table public.site_content;
exception
  when duplicate_object then null;
end $$;
