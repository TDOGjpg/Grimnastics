begin;

-- Anonymous Supabase users are authenticated users with a persistent browser session.
-- Let them edit only the content column on records that still belong to their user ID.
revoke update on table public.forum_posts from authenticated;
revoke update on table public.forum_replies from authenticated;
grant update (content) on table public.forum_posts to authenticated;
grant update (content) on table public.forum_replies to authenticated;

drop policy if exists "Visitors can update own posts" on public.forum_posts;
create policy "Visitors can update own posts"
on public.forum_posts
for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

drop policy if exists "Visitors can update own replies" on public.forum_replies;
create policy "Visitors can update own replies"
on public.forum_replies
for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

-- Recreate the existing own-row delete rules so the migration also sets them up
-- correctly when used to initialize another Supabase project.
drop policy if exists "Visitors can delete own posts" on public.forum_posts;
create policy "Visitors can delete own posts"
on public.forum_posts
for delete
to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "Visitors can delete own replies" on public.forum_replies;
create policy "Visitors can delete own replies"
on public.forum_replies
for delete
to authenticated
using ((select auth.uid()) = user_id);

-- Uploaded media is stored under <auth user id>/<generated filename>.
drop policy if exists "Users can delete own forum media" on storage.objects;
create policy "Users can delete own forum media"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'forum-media'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

commit;
