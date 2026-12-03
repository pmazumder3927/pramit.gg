-- Read counts that are real.
--
-- posts.view_count used to be bumped by the page's API route with the anon
-- key: read the number, write it back plus one. Row-level security only lets a
-- signed-in user update posts, so a visitor's write matched no rows and failed
-- silently. The only reads that ever landed were the owner's.
--
-- A read is now counted by record_post_read(), which only the service role
-- (the API route, after it has ruled out the owner and crawlers) may call:
--   * one read per visitor, per post, per UTC day. The visitor is a keyed hash
--     the route makes from the request, so no address is ever stored, and
--     marks from earlier days are dropped on the next call.
--   * the count moves in a single UPDATE, so two reads landing together can't
--     overwrite each other.
--   * drafts and unknown ids count nothing and return NULL.

create table if not exists public.post_read_marks (
  day date not null,
  post_id uuid not null references public.posts(id) on delete cascade,
  visitor text not null,
  primary key (day, post_id, visitor)
);

-- Only the service role touches marks: RLS on with no policies blocks anon and
-- authenticated entirely.
alter table public.post_read_marks enable row level security;

create or replace function public.record_post_read(p_post_id uuid, p_visitor text)
returns integer
language plpgsql
set search_path = ''
as $$
declare
  today date := (now() at time zone 'utc')::date;
  marked integer;
  total integer;
begin
  delete from public.post_read_marks where day < today;

  insert into public.post_read_marks (day, post_id, visitor)
  select today, p.id, p_visitor
  from public.posts p
  where p.id = p_post_id and p.is_draft = false
  on conflict do nothing;
  get diagnostics marked = row_count;

  if marked > 0 then
    update public.posts
    set view_count = coalesce(view_count, 0) + 1
    where id = p_post_id
    returning view_count into total;
  else
    -- already counted today, or not a published post (total stays NULL)
    select coalesce(view_count, 0) into total
    from public.posts
    where id = p_post_id and is_draft = false;
  end if;

  return total;
end;
$$;

revoke all on function public.record_post_read(uuid, text) from public, anon, authenticated;
grant execute on function public.record_post_read(uuid, text) to service_role;
