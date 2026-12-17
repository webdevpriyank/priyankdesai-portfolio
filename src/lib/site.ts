// Canonical origin for the public site. Must match the host visitors end up on
// (e.g. if priyankdesai.in redirects to www.priyankdesai.in, use the www one),
// otherwise canonical URLs, the sitemap and Open Graph URLs point at a redirect.
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://www.priyankdesai.in"
).replace(/\/+$/, "");

export function absoluteUrl(path = "/"): string {
  if (/^https?:\/\//i.test(path)) return path;
  return `${SITE_URL}${path.startsWith("/") ? "" : "/"}${path}`;
}
