-- Konto löschen aus der App (Pflicht für App Store und Google Play)
-- Einmal im Supabase SQL-Editor ausführen.
create or replace function public.delete_me()
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    raise exception 'nicht angemeldet';
  end if;
  -- jede Tabelle einzeln, damit eine fehlende Spalte nicht alles abbricht
  begin delete from public.chats where user_id = auth.uid(); exception when others then null; end;
  begin delete from public.learn where user_id = auth.uid(); exception when others then null; end;
  begin delete from public.boards where user_id = auth.uid(); exception when others then null; end;
  begin delete from public.plus where user_id = auth.uid(); exception when others then null; end;
  begin delete from public.profiles where user_id = auth.uid(); exception when others then null; end;
  delete from auth.users where id = auth.uid();
end;
$$;

revoke all on function public.delete_me() from public, anon;
grant execute on function public.delete_me() to authenticated;
