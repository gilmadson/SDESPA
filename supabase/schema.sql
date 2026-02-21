-- Supabase schema for Despachante MVP (multi-empresa + processos + portal)
-- Execute in Supabase SQL Editor (new project -> SQL editor -> run)

create extension if not exists "pgcrypto";

-- ========= ORGS / MEMBERS =========
create table if not exists public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  owner_user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.memberships (
  org_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'member',
  created_at timestamptz not null default now(),
  primary key (org_id, user_id)
);

-- ========= CORE =========
create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  cpf text null,
  phone text null,
  email text null,
  address_json jsonb null,
  created_at timestamptz not null default now()
);

create table if not exists public.vehicles (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  owner_client_id uuid null references public.clients(id) on delete set null,
  plate text null,
  renavam text null,
  chassi text null,
  brand text null,
  model text null,
  year int null,
  created_at timestamptz not null default now()
);

create table if not exists public.processes (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  type text not null,
  title text not null,
  status text not null default 'NOVO',
  client_id uuid null references public.clients(id) on delete set null,
  vehicle_id uuid null references public.vehicles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_updated_at on public.processes;
create trigger set_updated_at before update on public.processes
for each row execute function public.set_updated_at();

create table if not exists public.process_tasks (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  process_id uuid not null references public.processes(id) on delete cascade,
  title text not null,
  status text not null default 'OPEN',
  due_date date null,
  sort_order int not null default 100,
  created_at timestamptz not null default now()
);

create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  process_id uuid not null references public.processes(id) on delete cascade,
  kind text not null default 'GERAL',
  file_path text not null,
  mime_type text null,
  extracted_json jsonb null,
  created_at timestamptz not null default now()
);

create table if not exists public.invoices (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  process_id uuid not null references public.processes(id) on delete cascade,
  amount_cents int not null,
  status text not null default 'PENDENTE',
  due_date date null,
  paid_at timestamptz null,
  notes text null,
  created_at timestamptz not null default now()
);

create table if not exists public.portal_tokens (
  token text primary key,
  org_id uuid not null references public.organizations(id) on delete cascade,
  process_id uuid not null references public.processes(id) on delete cascade,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

-- ========= INDEXES =========
create index if not exists idx_memberships_user on public.memberships(user_id);
create index if not exists idx_clients_org on public.clients(org_id);
create index if not exists idx_vehicles_org on public.vehicles(org_id);
create index if not exists idx_processes_org on public.processes(org_id);
create index if not exists idx_tasks_process on public.process_tasks(process_id);
create index if not exists idx_docs_process on public.documents(process_id);
create index if not exists idx_portal_process on public.portal_tokens(process_id);

-- ========= RLS =========
alter table public.organizations enable row level security;
alter table public.memberships enable row level security;
alter table public.clients enable row level security;
alter table public.vehicles enable row level security;
alter table public.processes enable row level security;
alter table public.process_tasks enable row level security;
alter table public.documents enable row level security;
alter table public.invoices enable row level security;
alter table public.portal_tokens enable row level security;

-- Helper predicate: user belongs to org
create or replace function public.is_member(_org_id uuid)
returns boolean language sql stable as $$
  select exists (
    select 1 from public.memberships m
    where m.org_id = _org_id and m.user_id = auth.uid()
  );
$$;

-- organizations
drop policy if exists org_select on public.organizations;
create policy org_select on public.organizations
for select to authenticated
using (public.is_member(id) or owner_user_id = auth.uid());

drop policy if exists org_insert on public.organizations;
create policy org_insert on public.organizations
for insert to authenticated
with check (owner_user_id = auth.uid());

drop policy if exists org_update on public.organizations;
create policy org_update on public.organizations
for update to authenticated
using (owner_user_id = auth.uid())
with check (owner_user_id = auth.uid());

drop policy if exists org_delete on public.organizations;
create policy org_delete on public.organizations
for delete to authenticated
using (owner_user_id = auth.uid());

-- memberships
drop policy if exists mem_select on public.memberships;
create policy mem_select on public.memberships
for select to authenticated
using (public.is_member(org_id));

drop policy if exists mem_insert on public.memberships;
create policy mem_insert on public.memberships
for insert to authenticated
with check (
  -- allow owner to add members OR user to add self (first onboarding)
  exists (select 1 from public.organizations o where o.id = org_id and o.owner_user_id = auth.uid())
  or user_id = auth.uid()
);

drop policy if exists mem_delete on public.memberships;
create policy mem_delete on public.memberships
for delete to authenticated
using (
  exists (select 1 from public.organizations o where o.id = org_id and o.owner_user_id = auth.uid())
);

-- Generic policy for org-scoped tables
-- clients
drop policy if exists clients_all on public.clients;
create policy clients_all on public.clients
for all to authenticated
using (public.is_member(org_id))
with check (public.is_member(org_id));

-- vehicles
drop policy if exists vehicles_all on public.vehicles;
create policy vehicles_all on public.vehicles
for all to authenticated
using (public.is_member(org_id))
with check (public.is_member(org_id));

-- processes
drop policy if exists processes_all on public.processes;
create policy processes_all on public.processes
for all to authenticated
using (public.is_member(org_id))
with check (public.is_member(org_id));

-- tasks
drop policy if exists tasks_all on public.process_tasks;
create policy tasks_all on public.process_tasks
for all to authenticated
using (public.is_member(org_id))
with check (public.is_member(org_id));

-- docs
drop policy if exists docs_all on public.documents;
create policy docs_all on public.documents
for all to authenticated
using (public.is_member(org_id))
with check (public.is_member(org_id));

-- invoices
drop policy if exists invoices_all on public.invoices;
create policy invoices_all on public.invoices
for all to authenticated
using (public.is_member(org_id))
with check (public.is_member(org_id));

-- portal tokens
drop policy if exists portal_all on public.portal_tokens;
create policy portal_all on public.portal_tokens
for all to authenticated
using (public.is_member(org_id))
with check (public.is_member(org_id));
