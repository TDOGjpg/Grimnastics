begin;

-- Restrict public forum uploads to a user's own folder and safe media formats.
update storage.buckets
set file_size_limit = 20971520,
    allowed_mime_types = array[
      'image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/avif',
      'video/mp4', 'video/webm', 'video/quicktime'
    ]::text[]
where id = 'forum-media';

drop policy if exists "Authenticated users can upload forum media" on storage.objects;
create policy "Users can upload own forum media"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'forum-media'
  and (storage.foldername(name))[1] = (select auth.uid())::text
  and storage.extension(name) = any (
    array['jpg', 'jpeg', 'png', 'gif', 'webp', 'avif', 'mp4', 'webm', 'mov']::text[]
  )
);

drop policy if exists "Users can delete own forum media" on storage.objects;
create policy "Users can delete own forum media"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'forum-media'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

-- Keep admin lockout state server-side; never expose it to browser users.
create table if not exists public.forum_admin_rate_limits (
  requester_hash text primary key check (requester_hash ~ '^[0-9a-f]{64}$'),
  failed_attempts smallint not null default 0 check (failed_attempts between 0 and 3),
  window_started_at timestamptz not null default now(),
  blocked_until timestamptz,
  updated_at timestamptz not null default now()
);

create index if not exists forum_admin_rate_limits_updated_at_idx
  on public.forum_admin_rate_limits (updated_at);

alter table public.forum_admin_rate_limits enable row level security;
revoke all on table public.forum_admin_rate_limits from public, anon, authenticated;
grant all on table public.forum_admin_rate_limits to service_role;

create or replace function public.consume_forum_admin_attempt(
  p_requester_hash text,
  p_is_valid boolean
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_now timestamptz := now();
  v_failures smallint;
  v_window_started_at timestamptz;
  v_blocked_until timestamptz;
begin
  if p_requester_hash is null
     or p_requester_hash !~ '^[0-9a-f]{64}$'
     or p_is_valid is null then
    raise exception 'Invalid admin rate-limit request';
  end if;

  delete from public.forum_admin_rate_limits
  where updated_at < v_now - interval '24 hours';

  insert into public.forum_admin_rate_limits (requester_hash)
  values (p_requester_hash)
  on conflict (requester_hash) do nothing;

  select failed_attempts, window_started_at, blocked_until
    into v_failures, v_window_started_at, v_blocked_until
  from public.forum_admin_rate_limits
  where requester_hash = p_requester_hash
  for update;

  if v_blocked_until is not null and v_blocked_until > v_now then
    return jsonb_build_object('locked', true);
  end if;

  if v_window_started_at < v_now - interval '15 minutes' then
    v_failures := 0;
    update public.forum_admin_rate_limits
    set failed_attempts = 0,
        window_started_at = v_now,
        blocked_until = null,
        updated_at = v_now
    where requester_hash = p_requester_hash;
  end if;

  if p_is_valid then
    delete from public.forum_admin_rate_limits
    where requester_hash = p_requester_hash;
    return jsonb_build_object('locked', false);
  end if;

  v_failures := v_failures + 1;
  v_blocked_until := case
    when v_failures >= 3 then v_now + interval '15 minutes'
    else null
  end;

  update public.forum_admin_rate_limits
  set failed_attempts = v_failures,
      blocked_until = v_blocked_until,
      updated_at = v_now
  where requester_hash = p_requester_hash;

  return jsonb_build_object('locked', false);
end;
$$;

revoke all on function public.consume_forum_admin_attempt(text, boolean)
  from public, anon, authenticated;
grant execute on function public.consume_forum_admin_attempt(text, boolean)
  to service_role;

commit;
