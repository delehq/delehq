import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const DEFAULT_ENDPOINT = "https://www.deledev.com/api/blog/auto-publish";
export const DEFAULT_TIMEOUT_MS = 45_000;

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function redactSecret(text, secret) {
  const value = String(text ?? "");
  if (!secret) return value;
  return value.split(secret).join("[REDACTED]");
}

/**
 * Validate a queued blog article against the exact contract enforced by
 * POST /api/blog/auto-publish.
 */
export function validateArticle(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { ok: false, errors: ["Payload must be a JSON object"] };
  }

  const errors = [];
  const title = typeof raw.title === "string" ? raw.title.trim() : "";
  if (title.length < 3 || title.length > 200) {
    errors.push("title must be a string between 3 and 200 characters");
  }

  const slug = typeof raw.slug === "string" ? raw.slug.trim().toLowerCase() : "";
  if (!slug || !SLUG_RE.test(slug)) {
    errors.push("slug must be a lowercase, hyphen-separated string");
  }

  const summary = typeof raw.summary === "string" ? raw.summary.trim() : "";
  if (summary.length < 10 || summary.length > 500) {
    errors.push("summary must be a string between 10 and 500 characters");
  }

  const body = typeof raw.body === "string" ? raw.body.trim() : "";
  if (body.length < 50) {
    errors.push("body must be a string of at least 50 characters");
  }

  const readTime = raw.read_time_minutes;
  if (
    typeof readTime !== "number" ||
    !Number.isInteger(readTime) ||
    readTime < 1 ||
    readTime > 60
  ) {
    errors.push("read_time_minutes must be an integer between 1 and 60");
  }

  const imageUrl = typeof raw.image_url === "string" ? raw.image_url.trim() : "";
  let validImage = false;
  if (imageUrl.startsWith("https://")) {
    try {
      const parsedUrl = new URL(imageUrl);
      validImage = parsedUrl.protocol === "https:" && Boolean(parsedUrl.hostname);
    } catch {
      validImage = false;
    }
  }
  if (!validImage) {
    errors.push("image_url must be a valid HTTPS URL");
  }

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    article: {
      title,
      slug,
      summary,
      body,
      read_time_minutes: readTime,
      image_url: imageUrl,
    },
  };
}

/**
 * List top-level pending *.json queue files inside queueDir (ignoring subdirectories
 * such as .autopublish/published/).
 */
export function listQueuedFiles(queueDir) {
  if (!fs.existsSync(queueDir)) return [];
  return fs
    .readdirSync(queueDir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.toLowerCase().endsWith(".json"))
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b));
}

function recordPublished({ queueDir, publishedDir, fileName, article, duplicate, responseSlug }) {
  fs.mkdirSync(publishedDir, { recursive: true });
  const srcPath = path.join(queueDir, fileName);
  const finalSlug = responseSlug || article.slug;
  const archivePath = path.join(publishedDir, `${finalSlug}.json`);
  const metaPath = path.join(publishedDir, `${finalSlug}.meta.json`);

  // Write metadata first, then move/archive the original queued article.
  // Never remove the original file before publishing confirmation.
  const meta = {
    slug: finalSlug,
    title: article.title,
    source_file: fileName,
    duplicate: Boolean(duplicate),
    url: `https://www.deledev.com/blog/${finalSlug}`,
    processed_at: new Date().toISOString(),
  };
  fs.writeFileSync(metaPath, JSON.stringify(meta, null, 2) + "\n", "utf8");

  if (fs.existsSync(archivePath)) {
    // Archive already exists for this slug; remove the duplicate pending queue file.
    fs.unlinkSync(srcPath);
  } else {
    fs.renameSync(srcPath, archivePath);
  }

  return { archivePath, metaPath, meta };
}

/**
 * Process all queued JSON files in queueDir sequentially.
 * Stops on the first failure (preserving the failed file in queueDir while
 * keeping any previously succeeded articles archived in publishedDir).
 */
export async function processQueue({
  queueDir,
  endpoint = DEFAULT_ENDPOINT,
  token,
  timeoutMs = DEFAULT_TIMEOUT_MS,
  fetcher = fetch,
  log = console.log,
  errorLog = console.error,
}) {
  const files = listQueuedFiles(queueDir);
  const publishedDir = path.join(queueDir, "published");
  /** @type {{ processed: Array<{ file: string; slug: string }>; skippedDuplicates: Array<{ file: string; slug: string }>; failed: { file: string | null; slug?: string; status?: number; reason: string } | null }} */
  const summary = {
    processed: [],
    skippedDuplicates: [],
    failed: null,
  };

  if (files.length === 0) {
    log("No queued blog articles found in .autopublish/.");
    return summary;
  }

  if (!token || !token.trim()) {
    const message = "Missing BLOG_AUTOPUBLISH_TOKEN environment variable.";
    errorLog(message);
    summary.failed = { file: null, reason: message };
    return summary;
  }

  const seenSlugsInRun = new Set();

  for (const fileName of files) {
    const filePath = path.join(queueDir, fileName);
    log(`Processing queued article: ${fileName}`);

    let parsedJson;
    try {
      const content = fs.readFileSync(filePath, "utf8");
      parsedJson = JSON.parse(content);
    } catch (err) {
      const reason = `Malformed JSON in ${fileName}: ${redactSecret(err instanceof Error ? err.message : String(err), token)}`;
      errorLog(reason);
      summary.failed = { file: fileName, reason };
      return summary;
    }

    const validation = validateArticle(parsedJson);
    if (!validation.ok) {
      const reason = `Validation failed for ${fileName}: ${validation.errors.join("; ")}`;
      errorLog(reason);
      summary.failed = { file: fileName, reason };
      return summary;
    }

    const { article } = validation;
    const existingMetaPath = path.join(publishedDir, `${article.slug}.meta.json`);
    const existingArchivePath = path.join(publishedDir, `${article.slug}.json`);

    if (
      seenSlugsInRun.has(article.slug) ||
      fs.existsSync(existingMetaPath) ||
      fs.existsSync(existingArchivePath)
    ) {
      log(
        `Duplicate slug "${article.slug}" already recorded in .autopublish/published/; archiving duplicate queue file without re-publishing.`,
      );
      recordPublished({
        queueDir,
        publishedDir,
        fileName,
        article,
        duplicate: true,
        responseSlug: article.slug,
      });
      summary.skippedDuplicates.push({ file: fileName, slug: article.slug });
      continue;
    }

    let response;
    let rawBody = "";
    try {
      response = await fetcher(endpoint, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(article),
        signal: AbortSignal.timeout(timeoutMs),
        redirect: "error",
      });
      rawBody = await response.text();
    } catch (err) {
      const reason = `Request failed for ${fileName} (slug "${article.slug}"): ${redactSecret(err instanceof Error ? err.message : String(err), token)}`;
      errorLog(reason);
      summary.failed = { file: fileName, slug: article.slug, reason };
      return summary;
    }

    let responseJson = null;
    try {
      responseJson = rawBody ? JSON.parse(rawBody) : null;
    } catch {
      responseJson = null;
    }

    if (!response.ok || !responseJson || responseJson.success !== true) {
      const detail =
        responseJson?.error !== undefined
          ? typeof responseJson.error === "string"
            ? responseJson.error
            : JSON.stringify(responseJson.error)
          : rawBody.slice(0, 300) || "Empty error body";
      const reason = `Publish failed for ${fileName} (slug "${article.slug}") with HTTP ${response.status}: ${redactSecret(detail, token)}`;
      errorLog(reason);
      summary.failed = {
        file: fileName,
        slug: article.slug,
        status: response.status,
        reason,
      };
      return summary;
    }

    const isDuplicate = Boolean(responseJson.duplicate);
    const publishedSlug =
      typeof responseJson.slug === "string" && responseJson.slug
        ? responseJson.slug
        : article.slug;

    recordPublished({
      queueDir,
      publishedDir,
      fileName,
      article,
      duplicate: isDuplicate,
      responseSlug: publishedSlug,
    });
    seenSlugsInRun.add(article.slug);
    seenSlugsInRun.add(publishedSlug);

    if (isDuplicate) {
      log(
        `Slug "${publishedSlug}" was already published on DeleDev; archived ${fileName} without duplicating.`,
      );
      summary.skippedDuplicates.push({ file: fileName, slug: publishedSlug });
    } else {
      log(
        `Published "${article.title}" -> https://www.deledev.com/blog/${publishedSlug}`,
      );
      summary.processed.push({ file: fileName, slug: publishedSlug });
    }
  }

  return summary;
}

async function main() {
  const repoRoot = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "..",
  );
  const queueDir = path.resolve(
    process.env.BLOG_QUEUE_DIR || path.join(repoRoot, ".autopublish"),
  );
  const endpoint = process.env.BLOG_AUTOPUBLISH_ENDPOINT || DEFAULT_ENDPOINT;
  const token = process.env.BLOG_AUTOPUBLISH_TOKEN || "";
  const timeoutMs = Number(process.env.BLOG_AUTOPUBLISH_TIMEOUT_MS || DEFAULT_TIMEOUT_MS);

  const result = await processQueue({
    queueDir,
    endpoint,
    token,
    timeoutMs: Number.isFinite(timeoutMs) && timeoutMs > 0 ? timeoutMs : DEFAULT_TIMEOUT_MS,
  });

  if (result.failed) {
    process.exitCode = 1;
  }
}

const invokedPath = process.argv[1] ? path.resolve(process.argv[1]) : "";
if (invokedPath === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    const token = process.env.BLOG_AUTOPUBLISH_TOKEN || "";
    console.error(
      `Unexpected error: ${redactSecret(err instanceof Error ? err.message : String(err), token)}`,
    );
    process.exit(1);
  });
}
