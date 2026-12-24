-- Tusar's portfolio: tables, access rules and file storage.
-- Paste all of this into Supabase > SQL Editor and press Run. Running it again is safe:
-- it never deletes or overwrites content.
--
-- Create your own login FIRST (Authentication > Users > Add user, with "Auto Confirm User" ticked).
-- The last step below makes that user the site's admin.

-- ---------------------------------------------------------------- who is admin
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);
alter table public.admins enable row level security;   -- no policies: nobody can read or change it through the API
revoke all on public.admins from anon, authenticated;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.admins where user_id = (select auth.uid())) $$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- ---------------------------------------------------------------- content
create table if not exists public.profile (
  id int primary key default 1 check (id = 1),
  name text not null default 'Tusar Manna',
  initials text not null default 'TM',
  aside text not null default 'tusar means snow ❄',
  roles text[] not null default '{}',
  place text not null default '',
  time_zone text not null default '',
  bio text[] not null default '{}',
  photo_url text not null default '',
  banner_url text not null default '',
  resume_url text not null default '',
  github text not null default '',
  quote text not null default '',
  quote_by text not null default '',
  seo_description text not null default '',
  show_contact boolean not null default true
);

create table if not exists public.socials (
  id bigint generated always as identity primary key,
  label text not null, icon text not null default 'globe', url text not null,
  published boolean not null default true, position int not null default 0
);

create table if not exists public.skills (
  id bigint generated always as identity primary key,
  name text not null, icon text not null default '',
  published boolean not null default true, position int not null default 0
);

create table if not exists public.experience (
  id bigint generated always as identity primary key,
  org text not null, logo_url text not null default '', url text not null default '',
  role text not null default '', tag text not null default '',
  period text not null default '', place text not null default '',
  points text[] not null default '{}', skills text[] not null default '{}',
  published boolean not null default true, position int not null default 0
);

create table if not exists public.courses (
  id bigint generated always as identity primary key,
  org text not null, logo_url text not null default '', url text not null default '',
  role text not null default '', tag text not null default '',
  period text not null default '', place text not null default '',
  points text[] not null default '{}', skills text[] not null default '{}',
  published boolean not null default true, position int not null default 0
);

create table if not exists public.projects (
  id bigint generated always as identity primary key,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null, category text not null default '', label text not null default '',
  summary text not null default '', cover_url text not null default '',
  flow jsonb not null default '[]', points text[] not null default '{}', tech text[] not null default '{}',
  body text not null default '', media jsonb not null default '[]',
  source_url text not null default '', live_url text not null default '',
  published boolean not null default false, position int not null default 0
);

create table if not exists public.messages (
  id bigint generated always as identity primary key,
  name text not null check (char_length(name) between 1 and 100),
  email text not null check (char_length(email) between 3 and 200),
  body text not null check (char_length(body) between 1 and 4000),
  read boolean not null default false,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------- access rules
-- Visitors read published content. Only the admin reads drafts or changes anything.
do $$
declare t text;
begin
  foreach t in array array['profile','socials','skills','experience','courses','projects'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select on public.%I to anon', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('drop policy if exists "visitors read" on public.%I', t);
    execute format('drop policy if exists "admin does everything" on public.%I', t);
    execute format('create policy "visitors read" on public.%I for select to anon, authenticated using (%s)',
      t, case when t = 'profile' then 'true' else 'published' end);
    execute format('create policy "admin does everything" on public.%I for all to authenticated
      using ((select public.is_admin())) with check ((select public.is_admin()))', t);
  end loop;
end $$;

-- Visitors may send a message but never read one.
alter table public.messages enable row level security;
revoke all on public.messages from anon, authenticated;
grant insert (name, email, body) on public.messages to anon, authenticated;
grant select, update, delete on public.messages to authenticated;
drop policy if exists "anyone sends" on public.messages;
drop policy if exists "admin reads" on public.messages;
drop policy if exists "admin updates" on public.messages;
drop policy if exists "admin deletes" on public.messages;
create policy "anyone sends" on public.messages for insert to anon, authenticated with check (true);
create policy "admin reads" on public.messages for select to authenticated using ((select public.is_admin()));
create policy "admin updates" on public.messages for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin deletes" on public.messages for delete to authenticated using ((select public.is_admin()));

-- At most 20 messages an hour, so a bot cannot fill the free database.
create or replace function public.limit_messages() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if (select count(*) from public.messages where created_at > now() - interval '1 hour') >= 20 then
    raise exception 'too many messages' using errcode = 'P0429';
  end if;
  return new;
end $$;
revoke all on function public.limit_messages() from public, anon, authenticated;
drop trigger if exists limit_messages on public.messages;
create trigger limit_messages before insert on public.messages for each row execute function public.limit_messages();

-- ---------------------------------------------------------------- images, videos and PDFs
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 52428800, array['image/jpeg','image/png','image/webp','image/gif','image/avif',
  'video/mp4','video/webm','video/quicktime','application/pdf'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "admin manages media" on storage.objects;
create policy "admin manages media" on storage.objects for all to authenticated
  using (bucket_id = 'media' and (select public.is_admin()))
  with check (bucket_id = 'media' and (select public.is_admin()));

-- ---------------------------------------------------------------- starting content
-- Example entries are added as drafts, so nothing invented is ever shown to visitors.
insert into public.profile (id) values (1) on conflict do nothing;

insert into public.projects (slug, title, category, label, summary, flow, points, tech, body, published)
select 'example-project', 'Example project', 'Type / Area', '2026', 'One sentence that says what it does and who it is for.',
  '[{"k":"Type","v":"React"},{"k":"Send","v":"API"},{"k":"Check","v":"Node.js"},{"k":"Store","v":"Postgres"}]',
  array['What it does for the person using it.', 'A problem you solved while building it.', 'A result, with a number if you have one.'],
  array['React', 'Node.js'], E'## Why I built it\n\nWrite a short paragraph here.\n\n## What I learned\n\n- One thing\n- Another thing', false
where not exists (select 1 from public.projects);

insert into public.experience (org, role, tag, period, place, points, skills, published)
select 'Company name', 'Your role', 'Internship', 'Jan 2026 - Present', 'City, Country',
  array['Name **one feature or system** you built from start to finish.', 'Add **a result with a number**, such as time saved or users reached.'],
  array['Tools', 'You used'], false
where not exists (select 1 from public.experience);

insert into public.courses (org, role, tag, period, place, points, skills, published)
select 'College or course name', 'Student', 'Degree or certificate', '2023 - 2027', 'City or Remote',
  array['Say what you are **studying or have finished**.'], array['Main', 'Subjects'], false
where not exists (select 1 from public.courses);

-- ---------------------------------------------------------------- make you the admin
-- Works when exactly one user exists and there is no admin yet.
insert into public.admins (user_id)
select id from auth.users
where (select count(*) from auth.users) = 1 and not exists (select 1 from public.admins);

select case when exists (select 1 from public.admins)
  then 'Done. You can sign in at /admin.'
  else 'Tables are ready, but there is no admin yet. Add one user under Authentication > Users, then run this file again.'
end as result;
