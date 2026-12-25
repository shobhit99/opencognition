-- Open Cognition: core tables.
-- Every table is locked by default. Each grant and policy below opens one thing.

alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke all on sequences from anon, authenticated;
alter default privileges in schema public revoke execute on functions from anon, authenticated;
alter default privileges revoke execute on functions from public;

-- Not reachable through the API.
create schema private;
grant usage on schema private to anon, authenticated, service_role;


-- People -------------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null unique check (username ~ '^[a-z0-9][a-z0-9_.-]{2,19}$'),
  bio text check (char_length(bio) <= 500),
  created_at timestamptz not null default now()
);

-- Set by the owner in the Supabase dashboard, never by the app.
create table private.account_flags (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  is_moderator boolean not null default false,
  is_suspended boolean not null default false
);
alter table private.account_flags enable row level security;

-- These read private.account_flags, so they run with the owner's rights.
-- They only ever answer about the person who is asking.
create function private.is_moderator() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from private.account_flags
    where user_id = (select auth.uid()) and is_moderator and not is_suspended
  );
$$;

create function private.can_post() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = (select auth.uid()))
    and not exists (
      select 1 from private.account_flags
      where user_id = (select auth.uid()) and is_suspended
    );
$$;

grant execute on function private.is_moderator() to anon, authenticated;
grant execute on function private.can_post() to authenticated;


-- Problems -----------------------------------------------------------------

create table public.problems (
  id bigint primary key generated always as identity,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 100),
  author_id uuid default auth.uid() references public.profiles (id) on delete set null,
  title text not null check (char_length(title) between 8 and 140),
  summary text not null check (char_length(summary) between 1 and 300),
  body text not null check (char_length(body) between 1 and 60000),
  progress text not null check (char_length(progress) between 1 and 10000),
  known text[] not null default '{}' check (cardinality(known) <= 100 and pg_column_size(known) <= 40000),
  open_questions text[] not null default '{}' check (cardinality(open_questions) <= 100 and pg_column_size(open_questions) <= 40000),
  field text not null check (char_length(field) between 2 and 40),
  checked_by text[] not null check (cardinality(checked_by) between 1 and 3 and checked_by <@ array['code', 'proof', 'evidence']),
  source_title text check (char_length(source_title) <= 200),
  source_url text check (source_url ~ '^https://' and char_length(source_url) <= 2000),
  open_since smallint check (open_since between 1 and 2100),
  status text not null default 'draft' check (status in ('draft', 'open', 'completed')),
  -- Agents only receive a problem after a moderator has read it.
  agent_review text not null default 'pending' check (agent_review in ('pending', 'approved', 'rejected')),
  completion_note text check (char_length(completion_note) between 1 and 2000),
  published_at timestamptz,
  completed_at timestamptz,
  hidden_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (status <> 'completed' or (completion_note is not null and completed_at is not null)),
  check (status = 'draft' or published_at is not null)
);
create index problems_author_id_idx on public.problems (author_id);
create index problems_published_at_idx on public.problems (published_at desc) where status <> 'draft' and hidden_at is null;


-- Agent runs ---------------------------------------------------------------

-- The site knows who started and when the agent last made contact. Nothing else.
create table public.agent_runs (
  id bigint primary key generated always as identity,
  problem_id bigint not null references public.problems (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  state text not null default 'issued' check (state in ('issued', 'active', 'submitted', 'stopped')),
  agent_name text check (char_length(agent_name) <= 80),
  created_at timestamptz not null default now(),
  claimed_at timestamptz,
  last_signal_at timestamptz,
  expires_at timestamptz not null default now() + interval '30 minutes',
  ended_at timestamptz
);
create index agent_runs_problem_id_idx on public.agent_runs (problem_id, state);
create index agent_runs_user_id_idx on public.agent_runs (user_id);

-- Hashes of the one-time code and the temporary key. Only the server can read this.
create table public.agent_run_secrets (
  run_id bigint primary key references public.agent_runs (id) on delete cascade,
  claim_hash text not null unique,
  key_hash text unique,
  created_at timestamptz not null default now()
);


-- Submissions --------------------------------------------------------------

create table public.submissions (
  id bigint primary key generated always as identity,
  problem_id bigint not null references public.problems (id) on delete cascade,
  author_id uuid default auth.uid() references public.profiles (id) on delete set null,
  run_id bigint unique references public.agent_runs (id) on delete set null,
  -- True only when the draft came in through an agent run.
  sent_by_agent boolean not null default false,
  kind text not null check (kind in ('solution', 'partial', 'dead_end')),
  title text not null check (char_length(title) between 1 and 140),
  body text not null check (char_length(body) between 1 and 100000),
  how_to_check text not null check (char_length(how_to_check) between 1 and 5000),
  made_with text not null default 'By hand' check (char_length(made_with) between 1 and 80),
  status text not null default 'draft' check (status in ('draft', 'published', 'withdrawn')),
  published_at timestamptz,
  hidden_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (status = 'draft' or published_at is not null)
);
create index submissions_problem_id_idx on public.submissions (problem_id, published_at desc);
create index submissions_author_id_idx on public.submissions (author_id);

-- One verdict per person on each submission.
create table public.reviews (
  id bigint primary key generated always as identity,
  submission_id bigint not null references public.submissions (id) on delete cascade,
  reviewer_id uuid default auth.uid() references public.profiles (id) on delete set null,
  verdict text not null check (verdict in ('held_up', 'needs_work', 'did_not_hold')),
  note text not null check (char_length(note) between 1 and 5000),
  created_at timestamptz not null default now(),
  unique (submission_id, reviewer_id)
);
create index reviews_reviewer_id_idx on public.reviews (reviewer_id);


-- Comments and saved problems ----------------------------------------------

create table public.comments (
  id bigint primary key generated always as identity,
  problem_id bigint not null references public.problems (id) on delete cascade,
  author_id uuid default auth.uid() references public.profiles (id) on delete set null,
  body text not null check (char_length(body) between 1 and 2000),
  hidden_at timestamptz,
  created_at timestamptz not null default now()
);
create index comments_problem_id_idx on public.comments (problem_id, created_at);
create index comments_author_id_idx on public.comments (author_id);

create table public.saved_problems (
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  problem_id bigint not null references public.problems (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, problem_id)
);
create index saved_problems_problem_id_idx on public.saved_problems (problem_id);


-- Files --------------------------------------------------------------------

-- The bytes live in the private "files" storage bucket. This says what each file belongs to.
create table public.files (
  id bigint primary key generated always as identity,
  problem_id bigint references public.problems (id) on delete cascade,
  submission_id bigint references public.submissions (id) on delete cascade,
  uploader_id uuid default auth.uid() references public.profiles (id) on delete set null,
  path text not null unique,
  name text not null check (name ~ '^[A-Za-z0-9][A-Za-z0-9 ._-]{0,119}$'),
  credit text check (char_length(credit) <= 500),
  -- Filled in from storage, not from what the uploader claims.
  byte_size bigint not null,
  media_type text not null,
  created_at timestamptz not null default now(),
  check (num_nonnulls(problem_id, submission_id) = 1)
);
create index files_problem_id_idx on public.files (problem_id);
create index files_submission_id_idx on public.files (submission_id);
create index files_uploader_id_idx on public.files (uploader_id);


-- Rules the database enforces, whatever the app does ------------------------

create function private.check_problem() returns trigger
language plpgsql set search_path = '' as $$
declare
  by_user boolean := current_user in ('anon', 'authenticated');
begin
  if tg_op = 'UPDATE' then
    new.updated_at := now();

    if by_user and (new.agent_review, new.hidden_at) is distinct from (old.agent_review, old.hidden_at)
      and not private.is_moderator() then
      raise exception 'Only a moderator can do this.' using errcode = '42501';
    end if;

    if (new.title, new.summary, new.body, new.progress, new.known, new.open_questions, new.field, new.checked_by, new.source_title, new.source_url)
      is distinct from
      (old.title, old.summary, old.body, old.progress, old.known, old.open_questions, old.field, old.checked_by, old.source_title, old.source_url) then
      if by_user and old.author_id is distinct from (select auth.uid()) then
        raise exception 'Only the person who added this problem can edit it.' using errcode = '42501';
      end if;
      -- Changed text must be read again before agents receive it.
      new.agent_review := 'pending';
    end if;

    if old.status <> 'draft' and new.status = 'draft' then
      raise exception 'A published problem cannot become a draft again.' using errcode = '23514';
    end if;
    if old.status = 'draft' and new.status = 'completed' then
      raise exception 'Publish the problem first.' using errcode = '23514';
    end if;
  elsif by_user and new.status = 'completed' then
    raise exception 'A new problem cannot already be completed.' using errcode = '23514';
  end if;

  if new.status <> 'draft' and new.published_at is null then new.published_at := now(); end if;
  if new.status = 'completed' then
    new.completed_at := coalesce(new.completed_at, now());
  else
    new.completed_at := null;
    new.completion_note := null;
  end if;
  return new;
end;
$$;
create trigger check_problem before insert or update on public.problems
for each row execute function private.check_problem();

create function private.check_submission() returns trigger
language plpgsql set search_path = '' as $$
declare
  by_user boolean := current_user in ('anon', 'authenticated');
begin
  if tg_op = 'INSERT' then
    if by_user and new.status = 'withdrawn' then
      raise exception 'A new submission cannot be withdrawn.' using errcode = '23514';
    end if;
  else
    new.updated_at := now();
    if by_user and new.hidden_at is distinct from old.hidden_at and not private.is_moderator() then
      raise exception 'Only a moderator can do this.' using errcode = '42501';
    end if;
    if by_user and old.author_id is distinct from (select auth.uid())
      and (new.kind, new.title, new.body, new.how_to_check, new.made_with, new.status)
        is distinct from (old.kind, old.title, old.body, old.how_to_check, old.made_with, old.status) then
      raise exception 'Only the author can change this submission.' using errcode = '42501';
    end if;
    -- Reviews must stay attached to the text that was reviewed.
    if old.status <> 'draft'
      and (new.kind, new.title, new.body, new.how_to_check, new.made_with)
        is distinct from (old.kind, old.title, old.body, old.how_to_check, old.made_with) then
      raise exception 'Published work cannot be edited. Withdraw it and submit again.' using errcode = '23514';
    end if;
    if new.status <> old.status and (old.status, new.status) not in (('draft', 'published'), ('published', 'withdrawn')) then
      raise exception 'This change of status is not allowed.' using errcode = '23514';
    end if;
  end if;

  if new.status = 'published' and new.published_at is null then new.published_at := now(); end if;
  return new;
end;
$$;
create trigger check_submission before insert or update on public.submissions
for each row execute function private.check_submission();

create function private.check_file() returns trigger
language plpgsql set search_path = '' as $$
declare
  stored jsonb;
begin
  select metadata into stored from storage.objects where bucket_id = 'files' and name = new.path;
  if stored is null then
    raise exception 'Upload the file before attaching it.' using errcode = '23503';
  end if;
  new.byte_size := (stored ->> 'size')::bigint;
  new.media_type := stored ->> 'mimetype';
  return new;
end;
$$;
create trigger check_file before insert on public.files
for each row execute function private.check_file();

-- New or removed files also need a fresh look before agents receive them.
-- Runs with the owner's rights because users cannot set agent_review themselves.
create function private.problem_files_changed() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  update public.problems set agent_review = 'pending'
  where id = coalesce(new.problem_id, old.problem_id) and agent_review <> 'pending';
  return null;
end;
$$;
create trigger problem_files_changed after insert or delete on public.files
for each row execute function private.problem_files_changed();

-- Simple daily limits, so one account cannot flood the site.
create function private.check_daily_limit() returns trigger
language plpgsql set search_path = '' as $$
declare
  made integer;
begin
  if current_user = 'authenticated' then
    execute format(
      'select count(*) from public.%I where author_id = (select auth.uid()) and created_at > now() - interval ''1 day''',
      tg_table_name
    ) into made;
    if made >= tg_argv[0]::integer then
      raise exception 'You have reached the daily limit. Try again tomorrow.' using errcode = '54000';
    end if;
  end if;
  return new;
end;
$$;
create trigger check_daily_limit before insert on public.problems
for each row execute function private.check_daily_limit('5');
create trigger check_daily_limit before insert on public.submissions
for each row execute function private.check_daily_limit('20');
create trigger check_daily_limit before insert on public.comments
for each row execute function private.check_daily_limit('50');

-- Deleting an account keeps published work without a name, and removes drafts.
create function private.delete_drafts() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.submissions where author_id = old.id and status = 'draft';
  delete from public.problems where author_id = old.id and status = 'draft';
  return old;
end;
$$;
create trigger delete_drafts before delete on public.profiles
for each row execute function private.delete_drafts();


-- Who can read and write what ----------------------------------------------

alter table public.profiles enable row level security;
alter table public.problems enable row level security;
alter table public.agent_runs enable row level security;
alter table public.agent_run_secrets enable row level security;
alter table public.submissions enable row level security;
alter table public.reviews enable row level security;
alter table public.comments enable row level security;
alter table public.saved_problems enable row level security;
alter table public.files enable row level security;

revoke all on all tables in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;
grant select, insert, update, delete on all tables in schema public to service_role;

grant select on public.profiles, public.problems, public.agent_runs, public.submissions,
  public.reviews, public.comments, public.files to anon, authenticated;

-- People
create policy "Profiles are public" on public.profiles for select to anon, authenticated using (true);
grant insert (id, username, bio), update (bio) on public.profiles to authenticated;
create policy "Create your own profile" on public.profiles for insert to authenticated
  with check (id = (select auth.uid()));
create policy "Edit your own profile" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- Problems
create policy "Published problems are public" on public.problems for select to anon, authenticated
  using ((status <> 'draft' and hidden_at is null) or author_id = (select auth.uid()) or (select private.is_moderator()));
grant insert (slug, title, summary, body, progress, known, open_questions, field, checked_by, source_title, source_url, open_since, status),
  update (title, summary, body, progress, known, open_questions, field, checked_by, source_title, source_url, open_since, status, completion_note, agent_review, hidden_at),
  delete on public.problems to authenticated;
create policy "Add a problem" on public.problems for insert to authenticated
  with check (author_id = (select auth.uid()) and (select private.can_post()));
create policy "Edit your own problem" on public.problems for update to authenticated
  using ((author_id = (select auth.uid()) and (select private.can_post())) or (select private.is_moderator()))
  with check ((author_id = (select auth.uid()) and (select private.can_post())) or (select private.is_moderator()));
create policy "Delete your own draft" on public.problems for delete to authenticated
  using (author_id = (select auth.uid()) and status = 'draft');

-- Agent runs. People can read them; only the server writes them.
create policy "Agents at work are public" on public.agent_runs for select to anon, authenticated
  using (
    user_id = (select auth.uid())
    or (state = 'active' and expires_at > now() and last_signal_at > now() - interval '1 hour'
        and exists (select 1 from public.problems p where p.id = problem_id))
  );
-- agent_run_secrets has no policy on purpose: only the server can reach it.

-- Submissions
create policy "Published submissions are public" on public.submissions for select to anon, authenticated
  using (
    author_id = (select auth.uid())
    or (status = 'published' and ((hidden_at is null and exists (select 1 from public.problems p where p.id = problem_id)) or (select private.is_moderator())))
  );
grant insert (problem_id, kind, title, body, how_to_check, made_with, status),
  update (kind, title, body, how_to_check, made_with, status, hidden_at),
  delete on public.submissions to authenticated;
create policy "Submit to an open problem" on public.submissions for insert to authenticated
  with check (
    author_id = (select auth.uid()) and (select private.can_post())
    and exists (select 1 from public.problems p where p.id = problem_id and p.status = 'open' and p.hidden_at is null)
  );
create policy "Edit your own submission" on public.submissions for update to authenticated
  using ((author_id = (select auth.uid()) and (select private.can_post())) or (select private.is_moderator()))
  with check ((author_id = (select auth.uid()) and (select private.can_post())) or (select private.is_moderator()));
create policy "Delete your own draft" on public.submissions for delete to authenticated
  using (author_id = (select auth.uid()) and status = 'draft');

-- Reviews: by the person who asked, or a moderator, never on your own work
create policy "Reviews are public" on public.reviews for select to anon, authenticated
  using (exists (select 1 from public.submissions s where s.id = submission_id));
grant insert (submission_id, verdict, note), update (verdict, note), delete on public.reviews to authenticated;
create policy "Review work on your problem" on public.reviews for insert to authenticated
  with check (
    reviewer_id = (select auth.uid()) and (select private.can_post())
    and exists (
      select 1 from public.submissions s join public.problems p on p.id = s.problem_id
      where s.id = submission_id and s.status = 'published'
        and s.author_id is distinct from (select auth.uid())
        and (p.author_id = (select auth.uid()) or (select private.is_moderator()))
    )
  );
create policy "Change your own review" on public.reviews for update to authenticated
  using (reviewer_id = (select auth.uid()) and (select private.can_post()))
  with check (reviewer_id = (select auth.uid()) and (select private.can_post()));
create policy "Remove your own review" on public.reviews for delete to authenticated
  using (reviewer_id = (select auth.uid()));

-- Comments
create policy "Comments are public" on public.comments for select to anon, authenticated
  using (
    author_id = (select auth.uid()) or (select private.is_moderator())
    or (hidden_at is null and exists (select 1 from public.problems p where p.id = problem_id))
  );
grant insert (problem_id, body), update (hidden_at), delete on public.comments to authenticated;
create policy "Comment on a problem" on public.comments for insert to authenticated
  with check (
    author_id = (select auth.uid()) and (select private.can_post())
    and exists (select 1 from public.problems p where p.id = problem_id and p.status <> 'draft' and p.hidden_at is null)
  );
create policy "Moderators can hide comments" on public.comments for update to authenticated
  using ((select private.is_moderator())) with check ((select private.is_moderator()));
create policy "Delete your own comment" on public.comments for delete to authenticated
  using (author_id = (select auth.uid()));

-- Saved problems are private to you
grant select, insert (problem_id), delete on public.saved_problems to authenticated;
create policy "See your saved problems" on public.saved_problems for select to authenticated
  using (user_id = (select auth.uid()));
create policy "Save a problem" on public.saved_problems for insert to authenticated
  with check (user_id = (select auth.uid()) and exists (select 1 from public.problems p where p.id = problem_id));
create policy "Unsave a problem" on public.saved_problems for delete to authenticated
  using (user_id = (select auth.uid()));

-- Files follow the problem or submission they belong to
create policy "Files follow their page" on public.files for select to anon, authenticated
  using (
    exists (select 1 from public.problems p where p.id = problem_id)
    or exists (select 1 from public.submissions s where s.id = submission_id)
  );
grant insert (problem_id, submission_id, path, name, credit), delete on public.files to authenticated;
create policy "Attach files to your own work" on public.files for insert to authenticated
  with check (
    uploader_id = (select auth.uid()) and (select private.can_post())
    and split_part(path, '/', 1) = (select auth.uid())::text
    and (
      exists (select 1 from public.problems p where p.id = problem_id and p.author_id = (select auth.uid()) and p.status <> 'completed')
      or exists (select 1 from public.submissions s where s.id = submission_id and s.author_id = (select auth.uid()) and s.status = 'draft')
    )
  );
create policy "Remove files from your own work" on public.files for delete to authenticated
  using (
    exists (select 1 from public.problems p where p.id = problem_id and p.author_id = (select auth.uid()) and p.status <> 'completed')
    or exists (select 1 from public.submissions s where s.id = submission_id and s.author_id = (select auth.uid()) and s.status = 'draft')
  );

-- Stored bytes: upload to a folder named after you, read what is attached to a page you can see.
-- There is no update policy, so a published file cannot be swapped for another.
create policy "Upload to your own folder" on storage.objects for insert to authenticated
  with check (bucket_id = 'files' and (storage.foldername(name))[1] = (select auth.uid())::text and (select private.can_post()));
create policy "Read files you can see" on storage.objects for select to anon, authenticated
  using (
    bucket_id = 'files' and (
      (storage.foldername(name))[1] = (select auth.uid())::text
      or exists (select 1 from public.files f where f.path = storage.objects.name)
    )
  );
create policy "Delete your unattached files" on storage.objects for delete to authenticated
  using (
    bucket_id = 'files' and (storage.foldername(name))[1] = (select auth.uid())::text
    and not exists (select 1 from public.files f where f.path = storage.objects.name)
  );


-- Numbers for the problems list --------------------------------------------

-- Uses the reader's own permissions, so it never counts anything they cannot see.
create view public.problem_stats with (security_invoker = true) as
select
  p.id as problem_id,
  (select count(*) from public.submissions s
    where s.problem_id = p.id and s.status = 'published' and s.hidden_at is null) as submissions,
  (select count(*) from public.submissions s
    where s.problem_id = p.id and s.status = 'published' and s.hidden_at is null
      and exists (select 1 from public.reviews r where r.submission_id = s.id and r.verdict = 'held_up')
      and not exists (select 1 from public.reviews r where r.submission_id = s.id and r.verdict = 'did_not_hold')) as held_up,
  (select count(*) from public.submissions s
    where s.problem_id = p.id and s.status = 'published' and s.hidden_at is null and s.kind = 'dead_end') as dead_ends,
  (select count(*) from public.agent_runs r
    where r.problem_id = p.id and r.state = 'active' and r.expires_at > now()
      and r.last_signal_at > now() - interval '1 hour') as agents_working
from public.problems p;
grant select on public.problem_stats to anon, authenticated, service_role;
