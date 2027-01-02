import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";
import { bragProjectSchema, bragSummarySchema } from "../lib/brag-sheet-schema";

test("migration preserves all public project routes and topics, then enforces access by role", async () => {
  const db = new PGlite();
  try {
    await db.exec(`
      create schema auth;
      create role anon;
      create role authenticated;
      create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
      create function auth.jwt() returns jsonb language sql stable as $$ select coalesce(nullif(current_setting('request.jwt.claims', true), ''), '{}')::jsonb $$;
      grant usage on schema public, auth to anon, authenticated;
      grant execute on all functions in schema auth to anon, authenticated;
      create function public.is_portfolio_admin() returns boolean language sql stable as $$
        select auth.uid() is not null and coalesce(auth.jwt()->'app_metadata'->>'role', '') <> 'arena_member'
      $$;
    `);
    await db.exec(await readFile("supabase/migrations/0014_brag_sheet_content.sql", "utf8"));
    const seeded=await db.query<{slug:string;content:unknown}>("select slug,content from brag_sheet_projects order by sort_order");
    const projects=seeded.rows.map(row=>bragProjectSchema.parse(row.content));
    assert.equal(projects.length,13);
    assert.equal(projects.flatMap(project=>project.topics).length,25);
    const counts = await db.query<{topic_count:number}>("select topic_count from brag_sheet_projects");
    assert.equal(counts.rows.reduce((sum,row)=>sum+row.topic_count,0),25);
    assert.equal(projects.find(project=>project.slug==="sonaroid")?.topics.length,6);
    assert.deepEqual(projects.map(p=>p.slug),seeded.rows.map(row=>row.slug));
    const summary=await db.query<{summary_metrics:unknown}>("select summary_metrics from brag_sheet_settings where id=1");
    assert.equal(bragSummarySchema.parse(summary.rows[0].summary_metrics).length,4);
    // Use a seeded project as a draft, only in the disposable test database.
    await db.exec("update brag_sheet_projects set is_published=false where slug='appointless'");
    await db.exec("set role anon");
    assert.equal((await db.query("select slug from brag_sheet_projects")).rows.length,12);
    await assert.rejects(db.query("update brag_sheet_projects set is_published=true where slug='appointless'"));
    await db.exec("reset role; set role authenticated; select set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',false); select set_config('request.jwt.claims','{\"app_metadata\":{\"role\":\"arena_member\"}}',false)");
    assert.equal((await db.query("select slug from brag_sheet_projects")).rows.length,12);
    assert.equal((await db.query("update brag_sheet_projects set is_published=true where slug='appointless' returning slug")).rows.length,0);
    assert.equal((await db.query("update brag_sheet_settings set summary_metrics='[]' returning id")).rows.length,0);
    await db.exec("select set_config('request.jwt.claims','{\"is_anonymous\":true}',false)");
    assert.equal((await db.query("select slug from brag_sheet_projects")).rows.length,12);
    assert.equal((await db.query("update brag_sheet_projects set is_published=true where slug='appointless' returning slug")).rows.length,0);
    await db.exec("select set_config('request.jwt.claims','{}',false)");
    assert.equal((await db.query("select slug from brag_sheet_projects")).rows.length,13);
    assert.equal((await db.query("update brag_sheet_projects set is_published=true where slug='appointless' returning slug")).rows.length,1);
    assert.equal((await db.query("update brag_sheet_settings set summary_metrics='[]' returning id")).rows.length,1);
    await db.exec("reset role");
    assert.equal((await db.query("select slug from brag_sheet_projects where is_published")).rows.length,13);
    assert.equal(bragProjectSchema.safeParse({...projects[0],liveUrl:"javascript:alert(1)"}).success,false);
    assert.equal(bragProjectSchema.safeParse({...projects[0],topics:[projects[0].topics[0],projects[0].topics[0]]}).success,false);
  } finally { await db.close(); }
});
