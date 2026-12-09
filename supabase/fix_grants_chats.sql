-- Server-Dienst (service_role) darf die App-Tabellen benutzen
grant usage on schema public to service_role;
grant all on public.app_admins, public.app_config, public.ai_usage to service_role;
grant usage, select on sequence public.ai_usage_id_seq to service_role;

-- Chats pro Nutzer, auf allen Geräten gleich
create table if not exists public.chats (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null default 'Neuer Chat',
  messages jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.chats enable row level security;
drop policy if exists "eigene Chats" on public.chats;
create policy "eigene Chats" on public.chats
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
grant select, insert, update, delete on public.chats to authenticated;
grant all on public.chats to service_role;
create index if not exists chats_user_updated on public.chats (user_id, updated_at desc);

select 'ok' as status;
