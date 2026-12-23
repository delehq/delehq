import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import {
  DEFAULT_ENDPOINT,
  processQueue,
  redactSecret,
  validateArticle,
} from "../scripts/publish-blog-queue.mjs";

const SAMPLE_ARTICLE = {
  title: "Building Reliable Event-Driven Workers in Postgres",
  slug: "reliable-event-driven-workers-postgres",
  summary:
    "How to build durable, idempotent background queues on Postgres without adding Redis.",
  body: "A production-grade background queue does not always require a separate broker. With SKIP LOCKED leases, idempotency keys, and bounded retries, Postgres handles durable workflows cleanly.",
  read_time_minutes: 6,
  image_url: "https://images.example.com/postgres-workers.png",
};

function makeTempQueue() {
  return fs.mkdtempSync(path.join(os.tmpdir(), "deledev-blog-queue-"));
}

test("workflow YAML has valid structure, least-privilege permissions, concurrency, secret reference, and endpoint", () => {
  const workflowPath = path.resolve(
    ".github/workflows/publish-blog-queue.yml",
  );
  const raw = fs.readFileSync(workflowPath, "utf8");

  assert.match(raw, /^name:\s*Publish Blog Queue/m);
  assert.match(raw, /branches:\s*\r?\n\s*-\s*master/);
  assert.match(raw, /paths:\s*\r?\n\s*-\s*"\.autopublish\/\*\.json"/);
  assert.match(raw, /workflow_dispatch:/);
  assert.match(raw, /permissions:\s*\r?\n\s*contents:\s*write/);
  assert.match(raw, /concurrency:\s*\r?\n\s*group:\s*publish-blog-queue/);
  assert.match(raw, /runs-on:\s*ubuntu-latest/);
  assert.match(raw, /\$\{\{\s*secrets\.BLOG_AUTOPUBLISH_TOKEN\s*\}\}/);
  assert.match(
    raw,
    /BLOG_AUTOPUBLISH_ENDPOINT:\s*https:\/\/www\.deledev\.com\/api\/blog\/auto-publish/,
  );
  assert.doesNotMatch(raw, /echo.*BLOG_AUTOPUBLISH_TOKEN/);
  assert.equal(
    DEFAULT_ENDPOINT,
    "https://www.deledev.com/api/blog/auto-publish",
  );
});

test("validateArticle matches the existing /api/blog/auto-publish contract", () => {
  const valid = validateArticle(SAMPLE_ARTICLE);
  assert.equal(valid.ok, true);
  assert.equal(valid.article?.slug, SAMPLE_ARTICLE.slug);

  const badSlug = validateArticle({ ...SAMPLE_ARTICLE, slug: "Bad Slug!" });
  assert.equal(badSlug.ok, false);

  const badImage = validateArticle({
    ...SAMPLE_ARTICLE,
    image_url: "http://insecure.example.com/cover.png",
  });
  assert.equal(badImage.ok, false);

  const badBody = validateArticle({ ...SAMPLE_ARTICLE, body: "Too short" });
  assert.equal(badBody.ok, false);

  const badReadTime = validateArticle({
    ...SAMPLE_ARTICLE,
    read_time_minutes: 0,
  });
  assert.equal(badReadTime.ok, false);
});

test("publishes multiple queued articles safely and archives them into published/", async () => {
  const queueDir = makeTempQueue();
  try {
    const second = {
      ...SAMPLE_ARTICLE,
      title: "Designing Idempotent Webhooks for SaaS APIs",
      slug: "designing-idempotent-webhooks-saas",
    };
    fs.writeFileSync(
      path.join(queueDir, "01-first.json"),
      JSON.stringify(SAMPLE_ARTICLE),
    );
    fs.writeFileSync(
      path.join(queueDir, "02-second.json"),
      JSON.stringify(second),
    );
    // Non-JSON files (like README.md) must be ignored
    fs.writeFileSync(path.join(queueDir, "README.md"), "# Queue");

    const calls: Array<{ url: string; auth: string; slug: string }> = [];
    const logs: string[] = [];
    const secret = "super-secret-blog-token-1234567890";

    const result = await processQueue({
      queueDir,
      endpoint: DEFAULT_ENDPOINT,
      token: secret,
      fetcher: (async (url: string | URL | Request, init?: RequestInit) => {
        const headers = init?.headers as Record<string, string>;
        const body = JSON.parse(String(init?.body));
        calls.push({ url: String(url), auth: headers.Authorization, slug: body.slug });
        return new Response(
          JSON.stringify({ success: true, duplicate: false, slug: body.slug }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }) as typeof fetch,
      log: (m: string) => logs.push(m),
      errorLog: (m: string) => logs.push(m),
    });

    assert.equal(result.failed, null);
    assert.equal(result.processed.length, 2);
    assert.equal(calls.length, 2);
    assert.equal(calls[0].url, DEFAULT_ENDPOINT);
    assert.equal(calls[0].auth, `Bearer ${secret}`);
    assert.equal(calls[0].slug, SAMPLE_ARTICLE.slug);
    assert.equal(calls[1].slug, second.slug);

    // Original pending files moved out of queue root into published/
    assert.equal(fs.existsSync(path.join(queueDir, "01-first.json")), false);
    assert.equal(fs.existsSync(path.join(queueDir, "02-second.json")), false);
    assert.equal(fs.existsSync(path.join(queueDir, "README.md")), true);
    assert.equal(
      fs.existsSync(
        path.join(queueDir, "published", `${SAMPLE_ARTICLE.slug}.json`),
      ),
      true,
    );
    assert.equal(
      fs.existsSync(
        path.join(queueDir, "published", `${SAMPLE_ARTICLE.slug}.meta.json`),
      ),
      true,
    );

    // Token must never appear in logs
    assert.equal(logs.join("\n").includes(secret), false);
  } finally {
    fs.rmSync(queueDir, { recursive: true, force: true });
  }
});

test("prevents duplicate publishing locally and handles backend idempotent duplicate responses", async () => {
  const queueDir = makeTempQueue();
  try {
    fs.writeFileSync(
      path.join(queueDir, "a-post.json"),
      JSON.stringify(SAMPLE_ARTICLE),
    );
    fs.writeFileSync(
      path.join(queueDir, "b-duplicate-post.json"),
      JSON.stringify(SAMPLE_ARTICLE),
    );

    let fetchCount = 0;
    const firstRun = await processQueue({
      queueDir,
      token: "test-token-value",
      fetcher: (async (_url: string | URL | Request, init?: RequestInit) => {
        fetchCount++;
        const body = JSON.parse(String(init?.body));
        return new Response(
          JSON.stringify({ success: true, duplicate: false, slug: body.slug }),
          { status: 200 },
        );
      }) as typeof fetch,
      log: () => {},
      errorLog: () => {},
    });

    assert.equal(firstRun.failed, null);
    assert.equal(fetchCount, 1);
    assert.equal(firstRun.processed.length, 1);
    assert.equal(firstRun.skippedDuplicates.length, 1);

    // Re-adding the same slug in a later run must not hit the API again
    fs.writeFileSync(
      path.join(queueDir, "c-readded.json"),
      JSON.stringify(SAMPLE_ARTICLE),
    );
    const secondRun = await processQueue({
      queueDir,
      token: "test-token-value",
      fetcher: async () => {
        fetchCount++;
        throw new Error("Should not call API for an already-published slug");
      },
      log: () => {},
      errorLog: () => {},
    });

    assert.equal(secondRun.failed, null);
    assert.equal(fetchCount, 1);
    assert.equal(secondRun.skippedDuplicates.length, 1);
    assert.equal(fs.existsSync(path.join(queueDir, "c-readded.json")), false);
  } finally {
    fs.rmSync(queueDir, { recursive: true, force: true });
  }
});

test("handles malformed JSON, HTTP failures, and partial batches without leaking secrets or deleting failed files", async () => {
  const queueDir = makeTempQueue();
  const secret = "top-secret-token-never-print-me";
  try {
    // 1. Malformed JSON preserves file and fails cleanly
    const badPath = path.join(queueDir, "00-malformed.json");
    fs.writeFileSync(badPath, "{ invalid json");
    const errLogs: string[] = [];
    const malformedResult = await processQueue({
      queueDir,
      token: secret,
      log: () => {},
      errorLog: (m: string) => errLogs.push(m),
    });
    assert.ok(malformedResult.failed);
    assert.equal(malformedResult.failed?.file, "00-malformed.json");
    assert.equal(fs.existsSync(badPath), true);
    fs.unlinkSync(badPath);

    // 2. Partial batch: first succeeds, second fails with HTTP 500 echoing secret
    const second = {
      ...SAMPLE_ARTICLE,
      title: "Second Article That Fails On Server",
      slug: "second-article-fails",
    };
    const firstFile = path.join(queueDir, "01-ok.json");
    const secondFile = path.join(queueDir, "02-fail.json");
    fs.writeFileSync(firstFile, JSON.stringify(SAMPLE_ARTICLE));
    fs.writeFileSync(secondFile, JSON.stringify(second));

    const logs: string[] = [];
    let callIdx = 0;
    const partialResult = await processQueue({
      queueDir,
      token: secret,
      fetcher: (async (_url: string | URL | Request, init?: RequestInit) => {
        callIdx++;
        const body = JSON.parse(String(init?.body));
        if (callIdx === 1) {
          return new Response(
            JSON.stringify({ success: true, duplicate: false, slug: body.slug }),
            { status: 200 },
          );
        }
        return new Response(
          JSON.stringify({ error: `Upstream failed with ${secret}` }),
          { status: 500 },
        );
      }) as typeof fetch,
      log: (m: string) => logs.push(m),
      errorLog: (m: string) => logs.push(m),
    });

    assert.equal(partialResult.processed.length, 1);
    assert.ok(partialResult.failed);
    assert.equal(partialResult.failed?.file, "02-fail.json");
    assert.equal(partialResult.failed?.status, 500);

    // First article archived; failed second article preserved in queue for retry
    assert.equal(fs.existsSync(firstFile), false);
    assert.equal(
      fs.existsSync(
        path.join(queueDir, "published", `${SAMPLE_ARTICLE.slug}.json`),
      ),
      true,
    );
    assert.equal(fs.existsSync(secondFile), true);

    // Secret must be redacted from all logs and error details
    const combinedOutput = `${logs.join("\n")}\n${partialResult.failed?.reason ?? ""}`;
    assert.equal(combinedOutput.includes(secret), false);
    assert.match(redactSecret(`token=${secret}`, secret), /\[REDACTED\]/);
  } finally {
    fs.rmSync(queueDir, { recursive: true, force: true });
  }
});
