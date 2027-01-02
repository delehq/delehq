// Public Storage URLs are deterministic — no client/auth needed to build one.
export function getMediaUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  // Versioned site-hosted resumes can coexist with the existing CMS storage.
  // Allow only explicit same-origin asset namespaces, not external URLs.
  if (/^\/resume\/[a-z0-9-]+\.pdf$/i.test(path)) return path;
  if (/^\/project-covers\/[a-z0-9-]+\.webp$/i.test(path)) return path;
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  return `${base}/storage/v1/object/public/media/${path}`;
}
