-- Storage policies for bucket 'documents'
-- 1) Create bucket 'documents' in Supabase Storage (recommended: PRIVATE).
-- 2) Run this SQL.

-- IMPORTANT: we use folder pattern: <org_id>/<process_id>/...

-- Enable RLS (Supabase usually already has it)
alter table storage.objects enable row level security;

drop policy if exists docs_read on storage.objects;
create policy docs_read on storage.objects
for select to authenticated
using (
  bucket_id = 'documents'
  and exists (
    select 1 from public.memberships m
    where m.user_id = auth.uid()
      and split_part(name, '/', 1) = m.org_id::text
  )
);

drop policy if exists docs_insert on storage.objects;
create policy docs_insert on storage.objects
for insert to authenticated
with check (
  bucket_id = 'documents'
  and exists (
    select 1 from public.memberships m
    where m.user_id = auth.uid()
      and split_part(name, '/', 1) = m.org_id::text
  )
);

drop policy if exists docs_update on storage.objects;
create policy docs_update on storage.objects
for update to authenticated
using (
  bucket_id = 'documents'
  and exists (
    select 1 from public.memberships m
    where m.user_id = auth.uid()
      and split_part(name, '/', 1) = m.org_id::text
  )
);

drop policy if exists docs_delete on storage.objects;
create policy docs_delete on storage.objects
for delete to authenticated
using (
  bucket_id = 'documents'
  and exists (
    select 1 from public.memberships m
    where m.user_id = auth.uid()
      and split_part(name, '/', 1) = m.org_id::text
  )
);
