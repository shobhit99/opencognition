-- Lets the page show moderator buttons. It only answers about the person asking, and every rule is still enforced elsewhere.
create function public.am_moderator() returns boolean
language sql stable set search_path = '' as $$ select private.is_moderator(); $$;
revoke execute on function public.am_moderator() from public, anon, authenticated;
grant execute on function public.am_moderator() to authenticated;
