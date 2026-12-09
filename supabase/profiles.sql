-- Lernprofil pro Nutzer (Einführung)
create table if not exists public.profiles (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  bundesland text not null,
  klasse int not null check (klasse between 1 and 13),
  schulform text not null,
  alter_jahre int not null check (alter_jahre between 4 and 25),
  faecher text[] not null default '{}',
  updated_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
drop policy if exists "eigenes Profil" on public.profiles;
create policy "eigenes Profil" on public.profiles
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
grant select, insert, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
select 'ok' as status;
