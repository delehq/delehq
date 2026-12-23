# Automated Blog Publishing via GitHub Actions

This repository supports automated, secure blog publishing to `https://www.deledev.com` by committing JSON article files into `.autopublish/` on the `master` branch.

## How it works

1. You add one or more `.json` article files to `.autopublish/` and push to `master`.
2. GitHub Actions runs [`.github/workflows/publish-blog-queue.yml`](../.github/workflows/publish-blog-queue.yml).
3. The workflow executes [`scripts/publish-blog-queue.mjs`](../scripts/publish-blog-queue.mjs), which validates each file and sends a `POST` request to `https://www.deledev.com/api/blog/auto-publish` authenticated with `Authorization: Bearer <BLOG_AUTOPUBLISH_TOKEN>`.
4. The existing API downloads and uploads the cover image to the Supabase `media` bucket, publishes the post in `blog_posts`, and runs existing IndexNow, Google Indexing, Dev.to, and CoderLegion integrations.
5. Only after confirmed HTTP `200` + `{ "success": true }`, the workflow moves the queued file to `.autopublish/published/<slug>.json`, writes `.autopublish/published/<slug>.meta.json`, and commits the queue update back to `master` with `[skip ci]`.

## Required GitHub Secret

| Secret Name | Where to set it |
| --- | --- |
| `BLOG_AUTOPUBLISH_TOKEN` | GitHub → **Settings → Secrets and variables → Actions → Repository secrets** |

The token must match `BLOG_AUTOPUBLISH_TOKEN` on the deployed DeleDev server (Vercel). Never commit tokens into `.autopublish/` or any repository file.

## Adding a blog article to `.autopublish/`

Create a new `.json` file directly inside `.autopublish/`, for example `.autopublish/postgres-queue-patterns.json`:

```json
{
  "title": "Example Blog Article",
  "slug": "example-blog-article",
  "summary": "An example SEO-friendly article summary.",
  "body": "The complete article content in Markdown format (minimum 50 characters).",
  "read_time_minutes": 6,
  "image_url": "https://example.com/cover-image.png"
}
```

### Field validation rules

- `title`: string, 3–200 characters
- `slug`: lowercase, hyphen-separated (`^[a-z0-9]+(?:-[a-z0-9]+)*$`)
- `summary`: string, 10–500 characters
- `body`: string, minimum 50 characters (Markdown supported)
- `read_time_minutes`: integer, 1–60
- `image_url`: valid `https://` URL returning JPEG, PNG, WebP, or GIF (≤ 10 MB)

## Triggering publishing

- **Automatic:** Push one or more `.json` files into `.autopublish/` on `master`.
- **Manual (`workflow_dispatch`):** Open GitHub → **Actions → Publish Blog Queue → Run workflow** on `master`.

## Manually rerunning a failed workflow

If an article fails validation, image download, timeout, or an API error:

- The failed `.json` file is **left untouched in `.autopublish/`** (never deleted before confirmation).
- Any earlier articles in the same batch that succeeded are already archived in `.autopublish/published/` and committed, so they will not be published again.
- Fix the JSON payload (or transient issue) and either push the updated file to `master` or click **Actions → Publish Blog Queue → Run workflow** (or **Re-run failed jobs**).

## Inspecting publishing results

- **GitHub Actions logs:** Open **Actions → Publish Blog Queue** and click the run to see each processed file, published URL (`https://www.deledev.com/blog/<slug>`), or redacted error message.
- **Repository archive:** Check `.autopublish/published/<slug>.meta.json` for `slug`, `url`, `source_file`, `duplicate`, and `processed_at`.
- **Live website:** Visit `https://www.deledev.com/blog/<slug>`.

## How duplicate protection works

Duplicate publishing is prevented at **three layers**:

1. **Workflow concurrency & trigger isolation:** `concurrency.group: publish-blog-queue` (`cancel-in-progress: false`) serializes runs, and the push trigger watches only top-level `.autopublish/*.json` (ignoring `.autopublish/published/`), preventing trigger loops.
2. **Local queue tracking:** Before calling the API, `scripts/publish-blog-queue.mjs` checks `.autopublish/published/<slug>.json` and `<slug>.meta.json` (plus slugs already seen in the same run). Duplicates are archived without making a network request.
3. **Idempotent backend (`app/api/blog/auto-publish/route.ts`):** The API checks `blog_posts.slug` **before** downloading or uploading a cover image. If the slug already exists (or hits Postgres unique constraint `23505` during a race condition), it cleans up any orphaned upload and returns HTTP `200` with `{ "success": true, "duplicate": true, "slug": "<slug>" }` instead of creating a duplicate post.
