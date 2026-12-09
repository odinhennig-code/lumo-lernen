-- Lumo Lernen: Admin, App-Einstellungen und KI-Kosten

create table if not exists public.app_admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.app_admins enable row level security;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.app_admins where user_id = auth.uid());
$$;

drop policy if exists "eigenen Admin-Eintrag sehen" on public.app_admins;
create policy "eigenen Admin-Eintrag sehen" on public.app_admins
  for select to authenticated using (user_id = auth.uid());

create table if not exists public.app_config (
  id int primary key default 1 check (id = 1),
  claude_key text,
  key_expires timestamptz,
  model text not null default 'haiku' check (model in ('haiku','sonnet')),
  daily_limit_eur numeric not null default 0.5,
  usd_eur numeric not null default 0.86,
  updated_at timestamptz not null default now()
);
alter table public.app_config enable row level security;
insert into public.app_config (id) values (1) on conflict do nothing;

drop policy if exists "Admins lesen Einstellungen" on public.app_config;
create policy "Admins lesen Einstellungen" on public.app_config
  for select to authenticated using (public.is_admin());
drop policy if exists "Admins aendern Einstellungen" on public.app_config;
create policy "Admins aendern Einstellungen" on public.app_config
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

create table if not exists public.ai_usage (
  id bigserial primary key,
  created_at timestamptz not null default now(),
  user_id uuid,
  model text,
  input_tokens int,
  output_tokens int,
  usd numeric
);
alter table public.ai_usage enable row level security;
drop policy if exists "Admins sehen Kosten" on public.ai_usage;
create policy "Admins sehen Kosten" on public.ai_usage
  for select to authenticated using (public.is_admin());

grant select on public.app_admins to authenticated;
grant select, update on public.app_config to authenticated;
grant select on public.ai_usage to authenticated;

-- Erster registrierter Nutzer wird Admin
insert into public.app_admins (user_id)
select id from auth.users order by created_at asc limit 1
on conflict do nothing;

select (select count(*) from auth.users) as nutzer, (select count(*) from public.app_admins) as admins;
