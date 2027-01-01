-- Drops the remaining legacy per-verb "authenticated can ..." policies from 0001_init.sql
-- and 0004_page_views.sql so `arena_member` (friend) accounts have ZERO read/write access
-- to private admin tables, draft content, or media storage even via raw REST API calls.

begin;

-- projects
drop policy if exists "authenticated can read all projects" on public.projects;
drop policy if exists "authenticated can manage projects" on public.projects;
drop policy if exists "authenticated can update projects" on public.projects;
drop policy if exists "authenticated can delete projects" on public.projects;

-- blog_posts
drop policy if exists "authenticated can read all blog_posts" on public.blog_posts;
drop policy if exists "authenticated can insert blog_posts" on public.blog_posts;
drop policy if exists "authenticated can update blog_posts" on public.blog_posts;
drop policy if exists "authenticated can delete blog_posts" on public.blog_posts;

-- testimonials
drop policy if exists "authenticated can read all testimonials" on public.testimonials;
drop policy if exists "authenticated can insert testimonials" on public.testimonials;
drop policy if exists "authenticated can update testimonials" on public.testimonials;
drop policy if exists "authenticated can delete testimonials" on public.testimonials;

-- contact_submissions
drop policy if exists "authenticated can read submissions" on public.contact_submissions;
drop policy if exists "authenticated can update submissions" on public.contact_submissions;
drop policy if exists "authenticated can delete submissions" on public.contact_submissions;

-- page_views
drop policy if exists "authenticated can read page views" on public.page_views;

-- storage.objects (media bucket)
drop policy if exists "authenticated can upload media" on storage.objects;
drop policy if exists "authenticated can update media" on storage.objects;
drop policy if exists "authenticated can delete media" on storage.objects;

create policy "admin can upload media"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'media' and public.is_portfolio_admin());

create policy "admin can update media"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'media' and public.is_portfolio_admin());

create policy "admin can delete media"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'media' and public.is_portfolio_admin());

commit;
