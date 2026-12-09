-- Vancore project vote: Supabase setup. Paste ALL of this into Supabase > SQL Editor > New query > Run.
-- Safe to run again (it replaces the functions and keeps the votes).
-- Voting needs a Google sign-in: one vote per Google account. The votes table never stores the email,
-- only a scrambled code made from the account id + a secret salt, so browsing the table shows nobody's name.
-- The page never touches the tables directly: row level security is on with no policies.

create extension if not exists pgcrypto with schema extensions;

-- 1. settings: reveal time, secret peek word, projects, scrambling salt ---------------------------
create table if not exists public.vote_settings (
  id         int primary key default 1 check (id = 1),
  reveal_at  timestamptz not null,
  admin_key  text not null,
  projects   text[] not null
);
alter table public.vote_settings
  add column if not exists salt text not null default encode(extensions.gen_random_bytes(16), 'hex');
insert into public.vote_settings (id, reveal_at, admin_key, projects)
values (1, '2026-12-14 15:00:00+02', 'change-me-to-a-secret-word', array['canyon','terraces','island','siwa'])
on conflict (id) do nothing;
-- To change them later, e.g.:
--   update public.vote_settings set admin_key = 'my-secret-word' where id = 1;
--   update public.vote_settings set reveal_at = '2026-12-14 15:00:00+02' where id = 1;

-- 2. votes: one row per Google account (voter = scrambled code, never the email) ---------------
create table if not exists public.votes (
  voter       text primary key check (char_length(voter) between 8 and 64),
  project     text not null,
  comment     text not null default '' check (char_length(comment) <= 500),
  updated_at  timestamptz not null default now()
);

alter table public.vote_settings enable row level security;
alter table public.votes         enable row level security;
revoke all on public.vote_settings, public.votes from anon, authenticated;

-- the scrambled code for the signed-in Google account (null if not signed in with Google)
create or replace function public.vote_voter_()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select case
    when auth.uid() is not null and coalesce(auth.jwt() -> 'app_metadata' ->> 'provider', '') = 'google'
    then encode(extensions.digest(auth.uid()::text || s.salt, 'sha256'), 'hex')
  end
  from public.vote_settings s where s.id = 1;
$$;

-- 3. results: totals always; counts + comments only after the reveal (or with the admin key) ----
create or replace function public.vote_results(p_key text default '')
returns json
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  s        public.vote_settings;
  revealed boolean;
  res      jsonb;
begin
  select * into s from public.vote_settings where id = 1;
  revealed := now() >= s.reveal_at;
  res := jsonb_build_object(
    'total',    (select count(*) from public.votes where project = any(s.projects)),
    'reveal',   to_char(s.reveal_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"'),
    'revealed', revealed,
    'now',      to_char(now() at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'));
  if revealed or (coalesce(p_key, '') <> '' and p_key = s.admin_key and s.admin_key <> 'change-me-to-a-secret-word') then
    res := res || jsonb_build_object(
      'counts',   (select jsonb_object_agg(p, (select count(*) from public.votes v where v.project = p))
                     from unnest(s.projects) as p),
      'comments', coalesce((select jsonb_agg(jsonb_build_object('project', project, 'comment', comment,
                                                                't', extract(epoch from updated_at)::bigint)
                                             order by updated_at desc)
                              from (select * from public.votes
                                     where project = any(s.projects) and comment <> ''
                                     order by updated_at desc limit 200) c), '[]'::jsonb),
      'preview',  not revealed);
  end if;
  return res::json;
end;
$$;

-- 4. cast or change your vote: Google sign-in required, closed after the reveal ------------------
drop function if exists public.cast_vote(text, text, text);   -- the old anonymous version
create or replace function public.cast_vote(p_project text, p_comment text default '')
returns json
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  s     public.vote_settings;
  me    text := public.vote_voter_();
begin
  select * into s from public.vote_settings where id = 1;
  if me is null then
    return json_build_object('error', 'signin');
  end if;
  if p_project is null or not (p_project = any(s.projects)) then
    return json_build_object('error', 'bad vote');
  end if;
  if now() >= s.reveal_at then
    return json_build_object('error', 'closed', 'results', public.vote_results(''));
  end if;
  insert into public.votes (voter, project, comment, updated_at)
  values (me, p_project, left(trim(coalesce(p_comment, '')), 500), now())
  on conflict (voter) do update
    set project = excluded.project, comment = excluded.comment, updated_at = excluded.updated_at;
  return json_build_object('ok', true, 'results', public.vote_results(''));
end;
$$;

-- 5. my current vote (so the page can show it on any device after sign-in) -----------------------
create or replace function public.my_vote()
returns json
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((select json_build_object('project', project, 'comment', comment)
                     from public.votes where voter = public.vote_voter_()), '{}'::json);
$$;

revoke all on function public.vote_voter_(), public.vote_results(text), public.cast_vote(text, text), public.my_vote() from public, anon, authenticated;
grant execute on function public.vote_results(text) to anon, authenticated;
grant execute on function public.cast_vote(text, text), public.my_vote() to authenticated;

-- 6. check: should return {"total": ..., "revealed": false} -----------------------------------------
select public.vote_results();
