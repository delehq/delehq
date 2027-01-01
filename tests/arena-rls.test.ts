import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";

async function setupArenaTestDb() {
  const db = new PGlite();

  // Minimal Supabase auth schema shim for local PGlite RLS verification
  await db.exec(`
    create schema if not exists auth;
    create table auth.users (
      id uuid primary key,
      email text unique not null
    );
    create or replace function auth.uid() returns uuid language sql stable as $$
      select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid;
    $$;
    create or replace function auth.jwt() returns jsonb language sql stable as $$
      select coalesce(nullif(current_setting('request.jwt.claims', true), ''), '{}')::jsonb;
    $$;
    do $$ begin
      if not exists (select 1 from pg_roles where rolname = 'anon') then create role anon; end if;
      if not exists (select 1 from pg_roles where rolname = 'authenticated') then create role authenticated; end if;
    end $$;
    grant usage on schema auth to authenticated, anon;
    grant execute on all functions in schema auth to authenticated, anon;

    create or replace function public.set_updated_at() returns trigger language plpgsql as $$
    begin new.updated_at = now(); return new; end; $$;

    -- Minimal existing portfolio tables to verify arena_member isolation
    create table public.profile (id uuid primary key, full_name text not null);
    create table public.experience (id uuid primary key);
    create table public.education (id uuid primary key);
    create table public.certifications (id uuid primary key);
    create table public.skills (id uuid primary key);
    create table public.services (id uuid primary key);
    create table public.projects (id uuid primary key, title text not null);
    create table public.blog_posts (id uuid primary key);
    create table public.testimonials (id uuid primary key);
    create table public.contact_submissions (id uuid primary key, email text not null);
    create table public.page_views (id uuid primary key, path text not null);

    alter table public.profile enable row level security;
    alter table public.experience enable row level security;
    alter table public.education enable row level security;
    alter table public.certifications enable row level security;
    alter table public.skills enable row level security;
    alter table public.services enable row level security;
    alter table public.projects enable row level security;
    alter table public.blog_posts enable row level security;
    alter table public.testimonials enable row level security;
    alter table public.contact_submissions enable row level security;
    alter table public.page_views enable row level security;

    grant select, insert, update, delete on all tables in schema public to authenticated;
  `);

  const migrationSql = await readFile(
    "supabase/migrations/0012_income_arena.sql",
    "utf8",
  );
  await db.exec(migrationSql);

  const ownerId = "11111111-1111-4111-8111-111111111111";
  const friendId = "22222222-2222-4222-8222-222222222222";
  const strangerId = "33333333-3333-4333-8333-333333333333";

  await db.exec(`
    insert into auth.users(id, email) values
      ('${ownerId}', 'dele@gmail.com'),
      ('${friendId}', 'friend@gmail.com'),
      ('${strangerId}', 'stranger@gmail.com');
    insert into public.contact_submissions(id, email) values
      ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'secret-client@example.com');
    insert into public.projects(id, title) values
      ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', 'Appointless');
    insert into public.arena_profiles(user_id, display_name, role, status) values
      ('${ownerId}', 'Ayodele', 'owner', 'active'),
      ('${friendId}', 'Tunde', 'rival', 'active');
    insert into public.arena_incomes(id, user_id, title, stream_type, amount, currency, earned_at) values
      ('cccccccc-cccc-4ccc-8ccc-cccccccccccc', '${ownerId}', 'Fintech API Gig', 'Freelance Gig', 500000, 'NGN', '2027-01-01');
  `);

  return { db, ownerId, friendId, strangerId };
}

async function asUser<T>(
  db: PGlite,
  userId: string,
  appRole: string | null,
  fn: () => Promise<T>,
): Promise<T> {
  const claims = JSON.stringify({
    sub: userId,
    app_metadata: appRole ? { role: appRole } : {},
  });
  await db.exec("begin");
  try {
    await db.exec(`set local role authenticated`);
    await db.exec(`select set_config('request.jwt.claim.sub', '${userId}', true)`);
    await db.exec(`select set_config('request.jwt.claims', '${claims}', true)`);
    const result = await fn();
    await db.exec("commit");
    return result;
  } catch (err) {
    await db.exec("rollback");
    throw err;
  }
}

test("arena_member (friend) is strictly isolated from admin tables and owner rows", async () => {
  const { db, ownerId, friendId } = await setupArenaTestDb();

  // 1. Friend CANNOT read private admin contact_submissions
  const friendSubmissions = await asUser(db, friendId, "arena_member", async () => {
    const res = await db.query("select * from public.contact_submissions");
    return res.rows;
  });
  assert.equal(friendSubmissions.length, 0);

  // 2. Friend CANNOT mutate portfolio projects
  await assert.rejects(
    () =>
      asUser(db, friendId, "arena_member", async () => {
        await db.query(
          "insert into public.projects(id, title) values ('dddddddd-dddd-4ddd-8ddd-dddddddddddd', 'Hacked')",
        );
      }),
    /row-level security/i,
  );

  // 3. Owner CAN read contact_submissions
  const ownerSubmissions = await asUser(db, ownerId, null, async () => {
    const res = await db.query("select * from public.contact_submissions");
    return res.rows;
  });
  assert.equal(ownerSubmissions.length, 1);

  // 4. Friend CAN view both competitors' arena incomes and insert their OWN income
  const friendView = await asUser(db, friendId, "arena_member", async () => {
    await db.query(
      `insert into public.arena_incomes(id, user_id, title, stream_type, amount, currency, earned_at)
       values ('eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee', '${friendId}', 'UI Audit Gig', 'Consulting', 350000, 'NGN', '2027-01-01')`,
    );
    const res = await db.query("select id, user_id, amount from public.arena_incomes order by amount desc");
    return res.rows;
  });
  assert.equal(friendView.length, 2);

  // 5. Friend CANNOT delete or modify Owner's income entry
  await asUser(db, friendId, "arena_member", async () => {
    await db.query(
      "delete from public.arena_incomes where id = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc'",
    );
  });
  const stillThere = await asUser(db, ownerId, null, async () => {
    const res = await db.query(
      "select id from public.arena_incomes where id = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc'",
    );
    return res.rows;
  });
  assert.equal(stillThere.length, 1);

  // 6. Friend CAN update their own status (e.g. 'paused' / 'stopped')
  const updatedStatus = await asUser(db, friendId, "arena_member", async () => {
    const res = await db.query(
      `update public.arena_profiles set status = 'paused', status_note = 'Taking a break' where user_id = '${friendId}' returning status`,
    );
    return res.rows as Array<{ status: string }>;
  });
  assert.equal(updatedStatus[0]?.status, "paused");

  await db.close();
});
