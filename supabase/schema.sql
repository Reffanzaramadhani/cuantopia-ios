-- Jalankan SQL ini sekali di Supabase SQL Editor untuk mengaktifkan sinkronisasi real-time CuanTopia

create table if not exists public.cuantopia_family_state (
  family_id text primary key,
  state jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by text not null default 'Suami'
);

alter table public.cuantopia_family_state enable row level security;

drop policy if exists "Allow family sync read" on public.cuantopia_family_state;
create policy "Allow family sync read"
  on public.cuantopia_family_state for select
  using (true);

drop policy if exists "Allow family sync insert" on public.cuantopia_family_state;
create policy "Allow family sync insert"
  on public.cuantopia_family_state for insert
  with check (true);

drop policy if exists "Allow family sync update" on public.cuantopia_family_state;
create policy "Allow family sync update"
  on public.cuantopia_family_state for update
  using (true)
  with check (true);

do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'cuantopia_family_state'
  ) then
    alter publication supabase_realtime add table public.cuantopia_family_state;
  end if;
end $$;
