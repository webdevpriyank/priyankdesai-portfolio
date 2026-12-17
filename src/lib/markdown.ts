import GithubSlugger from "github-slugger";

// Pure helpers shared by the public blog, the admin editor and the API.
// Nothing here touches the database, so it is safe to import client-side.

/** "Hello, World! Next.js 14" -> "hello-world-nextjs-14" */
export function slugify(input: string): string {
  return input
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/[\s-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
}

/** Splits a comma separated tag string into unique, trimmed names. */
export function parseTagNames(input: unknown): string[] {
  const raw = Array.isArray(input) ? input.join(",") : String(input ?? "");
  const seen = new Set<string>();
  const names: string[] = [];
  for (const part of raw.split(",")) {
    const name = part.trim().replace(/\s+/g, " ").slice(0, 60);
    const key = slugify(name);
    if (!name || !key || seen.has(key)) continue;
    seen.add(key);
    names.push(name);
  }
  return names;
}

function stripCode(markdown: string): string {
  return markdown.replace(/```[\s\S]*?```/g, "").replace(/~~~[\s\S]*?~~~/g, "");
}

/** Estimated reading time at ~220 words per minute (minimum 1). */
export function readingMinutes(markdown: string): number {
  const words = stripCode(markdown)
    .replace(/[#>*_`~\-[\]()!|]/g, " ")
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

export type Heading = { depth: 2 | 3; text: string; id: string };

/**
 * Extracts h2/h3 headings for the table of contents. Uses the same slugger as
 * rehype-slug so the generated ids match the rendered heading anchors.
 */
export function extractHeadings(markdown: string): Heading[] {
  const slugger = new GithubSlugger();
  const headings: Heading[] = [];
  for (const line of stripCode(markdown).split("\n")) {
    const match = /^(#{1,6})\s+(.+?)\s*#*\s*$/.exec(line);
    if (!match) continue;
    const depth = match[1].length;
    const text = match[2]
      .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
      .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
      .replace(/[*_`~]/g, "")
      .trim();
    const id = slugger.slug(text);
    if (depth === 2 || depth === 3) headings.push({ depth, text, id });
  }
  return headings;
}

/** Plain-text summary used when no excerpt / meta description is set. */
export function plainTextSummary(markdown: string, max = 160): string {
  const text = stripCode(markdown)
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/^#+\s+/gm, "")
    .replace(/[*_`~>|]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1).replace(/\s+\S*$/, "")}…`;
}

/** Slugs that would collide with fixed routes under /blog. */
export const RESERVED_SLUGS = new Set(["page", "tag", "rss.xml", "feed", "new"]);
