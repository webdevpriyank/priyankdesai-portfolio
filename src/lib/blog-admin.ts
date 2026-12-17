import { revalidatePath, revalidateTag } from "next/cache";
import { BLOG_CACHE_TAG } from "@/lib/blog";
import type { PostStatus, Prisma } from "@prisma/client";
import {
  RESERVED_SLUGS,
  parseTagNames,
  plainTextSummary,
  readingMinutes,
  slugify,
} from "@/lib/markdown";

// Server-side helpers for /api/admin/posts.

export const adminPostInclude = {
  tags: { select: { name: true, slug: true }, orderBy: { name: "asc" } },
} satisfies Prisma.PostInclude;

function optionalString(value: unknown, max: number): string | null {
  const s = typeof value === "string" ? value.trim() : "";
  return s ? s.slice(0, max) : null;
}

function optionalUrl(value: unknown, field: string): string | null {
  const s = optionalString(value, 1000);
  if (!s) return null;
  if (s.startsWith("/")) return s;
  try {
    const url = new URL(s);
    if (url.protocol === "http:" || url.protocol === "https:") return s;
  } catch {
    /* fall through */
  }
  throw new PostInputError(`${field} must be an http(s) URL or a /path`);
}

export class PostInputError extends Error {}

export type ParsedPostInput = {
  data: Omit<Prisma.PostCreateInput, "tags">;
  tagNames: string[];
};

/** Validates the editor payload and derives slug, excerpt, reading time and publish date. */
export function parsePostInput(
  body: Record<string, unknown> | null,
  existingPublishedAt?: Date | null
): ParsedPostInput {
  if (!body) throw new PostInputError("Invalid request body");

  const title = optionalString(body.title, 255);
  if (!title) throw new PostInputError("Title is required");

  const slug = slugify(optionalString(body.slug, 191) || title);
  if (!slug) throw new PostInputError("Slug must contain letters or numbers");
  if (RESERVED_SLUGS.has(slug)) {
    throw new PostInputError(`"${slug}" is reserved — choose a different slug`);
  }

  const content = typeof body.content === "string" ? body.content : "";
  const excerpt = optionalString(body.excerpt, 1000) || plainTextSummary(content, 200);

  const status: PostStatus = body.status === "PUBLISHED" ? "PUBLISHED" : "DRAFT";

  let publishedAt: Date | null = null;
  if (typeof body.publishedAt === "string" && body.publishedAt) {
    const d = new Date(body.publishedAt);
    if (Number.isNaN(d.getTime())) throw new PostInputError("Invalid publish date");
    publishedAt = d;
  } else if (status === "PUBLISHED") {
    publishedAt = existingPublishedAt ?? new Date();
  }

  return {
    data: {
      title,
      slug,
      excerpt,
      content,
      coverImageUrl: optionalUrl(body.coverImageUrl, "Cover image"),
      coverImageAlt: optionalString(body.coverImageAlt, 255),
      metaTitle: optionalString(body.metaTitle, 255),
      metaDescription: optionalString(body.metaDescription, 320),
      canonicalUrl: optionalUrl(body.canonicalUrl, "Canonical URL"),
      noIndex: Boolean(body.noIndex),
      status,
      publishedAt,
      readingMinutes: readingMinutes(content),
    },
    tagNames: parseTagNames(body.tags),
  };
}

/** connectOrCreate payload for the post's tags (matched by slug). */
export function tagConnect(tagNames: string[]) {
  return tagNames.map((name) => {
    const slug = slugify(name);
    return { where: { slug }, create: { name, slug } };
  });
}

/** Refreshes every cached page a post can appear on. */
export function revalidateBlog() {
  revalidatePath("/blog", "layout"); // index, pagination, tag pages, all posts
  revalidateTag(BLOG_CACHE_TAG); // sitemap.xml and rss.xml data
}

export function isUniqueSlugError(err: unknown): boolean {
  return (
    typeof err === "object" &&
    err !== null &&
    "code" in err &&
    (err as { code?: string }).code === "P2002"
  );
}
