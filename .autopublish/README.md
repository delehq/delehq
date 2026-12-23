# Blog Auto-Publish Queue

Drop one `.json` file per article into this `.autopublish/` directory and push to `master` to publish it automatically to `https://www.deledev.com/blog/<slug>`.

- Successfully published articles are archived automatically into `.autopublish/published/<slug>.json` along with `.autopublish/published/<slug>.meta.json`.
- Failed articles stay in `.autopublish/` untouched so you can inspect, fix, and rerun the workflow safely.
- Never commit secrets or tokens into queue files.

## Required JSON format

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

See [docs/blog-autopublishing.md](../docs/blog-autopublishing.md) for the full operational guide.
