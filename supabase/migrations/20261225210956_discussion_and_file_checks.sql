-- Open Cognition: replies and votes in the discussion, and safer files on submissions.

-- Replies ------------------------------------------------------------------

alter table public.comments
  -- No cascade: deleting a comment must never take other people's replies with it.
  add column parent_id bigint references public.comments (id),
  -- Kept up to date by the votes below. Nobody can write it directly.
  add column score integer not null default 0,
  -- Set when a comment with replies is deleted. Its text and author are gone, its replies stay.
  add column deleted_at timestamptz;
create index comments_parent_id_idx on public.comments (parent_id) where parent_id is not null;
alter table public.comments drop constraint comments_body_check;
alter table public.comments add constraint comments_body_check check (char_length(body) between 1 and 5000 and btrim(body, E' \t\r\n') <> '');

create function private.check_comment() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.parent_id is not null and not exists (
    select 1 from public.comments c
    where c.id = new.parent_id and c.problem_id = new.problem_id and c.deleted_at is null and c.hidden_at is null
  ) then
    raise exception 'That comment is no longer there.' using errcode = '23503';
  end if;
  return new;
end;
$$;
create trigger check_comment before insert on public.comments
for each row execute function private.check_comment();

grant insert (parent_id) on public.comments to authenticated;

-- Deleting goes through one function, so a thread never loses its replies.
drop policy "Delete your own comment" on public.comments;
revoke delete on public.comments from authenticated;

create function public.delete_comment(p_comment bigint) returns void
language plpgsql security definer set search_path = '' as $$
declare
  c public.comments;
begin
  select * into c from public.comments where id = p_comment for update;
  if not found or c.deleted_at is not null
    or not (coalesce(c.author_id = (select auth.uid()), false) or private.is_moderator()) then
    raise exception 'You cannot delete this comment.' using errcode = '42501';
  end if;
  delete from public.comment_votes where comment_id = c.id;
  update public.comments set body = 'Deleted', author_id = null, score = 0, deleted_at = now() where id = c.id;
  -- Clear away deleted comments that have no replies left.
  loop
    delete from public.comments d
    where d.id = c.id and d.deleted_at is not null and not exists (select 1 from public.comments r where r.parent_id = d.id);
    exit when not found or c.parent_id is null;
    select * into c from public.comments where id = c.parent_id for update;
  end loop;
end;
$$;


-- Votes --------------------------------------------------------------------

create table public.comment_votes (
  comment_id bigint not null references public.comments (id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  value smallint not null check (value in (-1, 1)),
  created_at timestamptz not null default now(),
  primary key (comment_id, user_id)
);
create index comment_votes_user_id_idx on public.comment_votes (user_id);

-- Runs with the owner's rights because voters cannot write to the score.
create function private.count_vote() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  update public.comments
  set score = score + (case when tg_op = 'DELETE' then 0 else new.value end) - (case when tg_op = 'INSERT' then 0 else old.value end)
  where id = (case when tg_op = 'DELETE' then old.comment_id else new.comment_id end);
  return null;
end;
$$;
create trigger count_vote after insert or update or delete on public.comment_votes
for each row execute function private.count_vote();

alter table public.comment_votes enable row level security;
revoke all on public.comment_votes from anon, authenticated;
grant select, insert, update, delete on public.comment_votes to service_role;
grant select, insert (comment_id, value), update (value), delete on public.comment_votes to authenticated;

-- How someone voted is private to them. Everyone sees only the score.
create policy "See your own votes" on public.comment_votes for select to authenticated
  using (user_id = (select auth.uid()));
create policy "Vote on other people's comments" on public.comment_votes for insert to authenticated
  with check (
    user_id = (select auth.uid()) and (select private.can_post())
    and exists (
      select 1 from public.comments c
      where c.id = comment_id and c.author_id is distinct from (select auth.uid()) and c.deleted_at is null and c.hidden_at is null
    )
  );
create policy "Change your own vote" on public.comment_votes for update to authenticated
  using (user_id = (select auth.uid()) and (select private.can_post()))
  with check (user_id = (select auth.uid()) and (select private.can_post()));
create policy "Take back your own vote" on public.comment_votes for delete to authenticated
  using (user_id = (select auth.uid()));

-- 1 is up, -1 is down, 0 takes the vote back. Gives back the new score. Runs with the voter's own rights.
create function public.vote_comment(p_comment bigint, p_value int) returns integer
language plpgsql set search_path = '' as $$
begin
  if p_value = 0 then
    delete from public.comment_votes where comment_id = p_comment and user_id = (select auth.uid());
  else
    insert into public.comment_votes (comment_id, value) values (p_comment, p_value)
    on conflict (comment_id, user_id) do update set value = excluded.value where comment_votes.value <> excluded.value;
  end if;
  return (select score from public.comments where id = p_comment);
end;
$$;


-- Files on submissions -----------------------------------------------------

-- Empty until the person who posted the problem, or a moderator, has looked at the file.
-- Until then only they and the uploader can see it. Files on a problem do not use this.
alter table public.files add column checked_at timestamptz;

create function private.can_check_submission(p_submission bigint) returns boolean
language sql stable set search_path = '' as $$
  select (select private.is_moderator()) or exists (
    select 1 from public.submissions s join public.problems p on p.id = s.problem_id
    where s.id = p_submission and p.author_id = (select auth.uid())
  );
$$;

create or replace function private.check_file() returns trigger
language plpgsql set search_path = '' as $$
declare
  stored jsonb;
  most integer := case when new.problem_id is null then 5 else 20 end;
  room integer := case when new.problem_id is null then 20 else 50 end;
begin
  select metadata into stored from storage.objects where bucket_id = 'files' and name = new.path;
  if stored is null then
    raise exception 'Upload the file before attaching it.' using errcode = '23503';
  end if;
  new.byte_size := (stored ->> 'size')::bigint;
  new.media_type := stored ->> 'mimetype';
  if new.media_type is distinct from (case lower(substring(new.name from '\.([A-Za-z0-9]+)$'))
    when 'txt' then 'text/plain' when 'md' then 'text/markdown' when 'csv' then 'text/csv' when 'tsv' then 'text/tab-separated-values'
    when 'json' then 'application/json' when 'pdf' then 'application/pdf' when 'png' then 'image/png'
    when 'jpg' then 'image/jpeg' when 'jpeg' then 'image/jpeg' when 'webp' then 'image/webp' end) then
    raise exception 'The name of the file does not match its type.' using errcode = '23514';
  end if;
  if (select count(*) >= most or coalesce(sum(f.byte_size), 0) + new.byte_size > room * 1024 * 1024
      from public.files f where f.problem_id = new.problem_id or f.submission_id = new.submission_id) then
    raise exception 'You can attach % files and % MB in all.', most, room using errcode = '54000';
  end if;
  if new.submission_id is not null then
    new.checked_at := case when private.can_check_submission(new.submission_id) then now() end;
  end if;
  return new;
end;
$$;

drop policy "Files follow their page" on public.files;
create policy "Files follow their page" on public.files for select to anon, authenticated
  using (
    exists (select 1 from public.problems p where p.id = problem_id)
    or (
      exists (select 1 from public.submissions s where s.id = submission_id)
      and (checked_at is not null or uploader_id = (select auth.uid()) or private.can_check_submission(submission_id))
    )
  );

-- Allow a waiting file, or refuse it. A refused file is detached, so only its uploader can still open it.
create function public.check_submission_file(p_file bigint, p_allow boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare
  f public.files;
begin
  select * into f from public.files where id = p_file and submission_id is not null for update;
  if not found or not exists (select 1 from public.submissions s where s.id = f.submission_id and s.status = 'published')
    or not private.can_check_submission(f.submission_id) then
    raise exception 'You cannot check this file.' using errcode = '42501';
  end if;
  if p_allow then
    update public.files set checked_at = coalesce(checked_at, now()) where id = f.id;
  else
    delete from public.files where id = f.id;
  end if;
end;
$$;

-- One account cannot fill the storage: 40 uploads a day and 200 MB in all.
create function private.can_upload() returns boolean
language sql stable security definer set search_path = '' as $$
  select private.can_post()
    and count(*) filter (where o.created_at > now() - interval '1 day') < 40
    and coalesce(sum((o.metadata ->> 'size')::bigint), 0) < 200 * 1024 * 1024
  from storage.objects o
  where o.bucket_id = 'files' and o.name like (select auth.uid())::text || '/%';
$$;
alter policy "Upload to your own folder" on storage.objects
  with check (bucket_id = 'files' and (storage.foldername(name))[1] = (select auth.uid())::text and (select private.can_upload()));


-- Who can call what --------------------------------------------------------

revoke execute on function private.check_comment(), private.count_vote(), private.can_check_submission(bigint), private.can_upload(),
  public.delete_comment(bigint), public.vote_comment(bigint, int), public.check_submission_file(bigint, boolean) from public, anon, authenticated;
grant execute on function private.can_check_submission(bigint) to anon, authenticated;
grant execute on function private.can_upload() to authenticated;
grant execute on function public.delete_comment(bigint), public.vote_comment(bigint, int), public.check_submission_file(bigint, boolean) to authenticated;
