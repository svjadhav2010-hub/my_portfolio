-- Run once in Supabase > SQL Editor. Safe to run again.
create table if not exists public.admins (user_id uuid primary key references auth.users on delete cascade);
alter table public.admins enable row level security;

create or replace function public.is_admin() returns boolean
language sql security definer stable set search_path = public
as $$ select exists (select 1 from public.admins where user_id = auth.uid()) $$;

create table if not exists public.site_content (
  id int primary key check (id = 1), data jsonb not null, updated_at timestamptz default now());
create table if not exists public.messages (
  id bigint generated always as identity primary key,
  name text not null check (char_length(name) <= 100),
  email text not null check (char_length(email) <= 200),
  message text not null check (char_length(message) <= 3000),
  created_at timestamptz default now());

alter table public.messages add column if not exists phone text check (char_length(phone) <= 30);

alter table public.site_content enable row level security;
alter table public.messages enable row level security;

grant usage on schema public to anon, authenticated;
grant select on public.site_content to anon, authenticated;
grant insert, update on public.site_content to authenticated;
grant insert on public.messages to anon, authenticated;
grant select, delete on public.messages to authenticated;
grant execute on function public.is_admin() to anon, authenticated;

drop policy if exists "read content" on public.site_content;
create policy "read content" on public.site_content for select using (true);
drop policy if exists "admin writes content" on public.site_content;
create policy "admin writes content" on public.site_content for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "anyone sends" on public.messages;
create policy "anyone sends" on public.messages for insert to anon, authenticated with check (true);
drop policy if exists "admin reads" on public.messages;
create policy "admin reads" on public.messages for select to authenticated using (public.is_admin());
drop policy if exists "admin deletes" on public.messages;
create policy "admin deletes" on public.messages for delete to authenticated using (public.is_admin());

-- Contact form limits: 3 messages an hour per email address, 30 an hour and 100 a day in total.
create or replace function public.limit_messages() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  perform pg_advisory_xact_lock(hashtext('portfolio_messages'));
  new.created_at := now(); -- ignore any date sent by the caller
  if (select count(*) from public.messages where lower(email) = lower(new.email) and created_at > now() - interval '1 hour') >= 3
     or (select count(*) from public.messages where created_at > now() - interval '1 hour') >= 30
     or (select count(*) from public.messages where created_at > now() - interval '1 day') >= 100
  then raise exception 'message_limit'; end if;
  return new;
end $$;
drop trigger if exists limit_messages on public.messages;
create trigger limit_messages before insert on public.messages for each row execute function public.limit_messages();

insert into storage.buckets (id, name, public) values ('portfolio','portfolio',true) on conflict (id) do nothing;
drop policy if exists "admin uploads" on storage.objects;
create policy "admin uploads" on storage.objects for insert to authenticated with check (bucket_id = 'portfolio' and public.is_admin());

-- AFTER creating your user in Authentication > Users, run this line:
-- insert into public.admins select id from auth.users where email = 'swayamvjadhav2010@gmail.com' on conflict do nothing;
