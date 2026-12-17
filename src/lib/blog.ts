import { cache } from "react";
import { unstable_cache } from "next/cache";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export const POSTS_PER_PAGE = 12;

/** Published and not scheduled for the future. */
function publishedWhere(): Prisma.PostWhereInput {
  return { status: "PUBLISHED", publishedAt: { lte: new Date() } };
}

const cardSelect = {
  id: true,
  slug: true,
  title: true,
  excerpt: true,
  coverImageUrl: true,
  coverImageAlt: true,
  publishedAt: true,
  updatedAt: true,
  readingMinutes: true,
  tags: { select: { name: true, slug: true }, orderBy: { name: "asc" } },
} satisfies Prisma.PostSelect;

export type PostCardData = Prisma.PostGetPayload<{ select: typeof cardSelect }>;

export async function getPublishedPosts({
  page = 1,
  tagSlug,
}: {
  page?: number;
  tagSlug?: string;
}) {
  const where: Prisma.PostWhereInput = {
    ...publishedWhere(),
    ...(tagSlug ? { tags: { some: { slug: tagSlug } } } : {}),
  };
  const [posts, total] = await Promise.all([
    prisma.post.findMany({
      where,
      select: cardSelect,
      orderBy: { publishedAt: "desc" },
      skip: (page - 1) * POSTS_PER_PAGE,
      take: POSTS_PER_PAGE,
    }),
    prisma.post.count({ where }),
  ]);
  return {
    posts,
    total,
    totalPages: Math.max(1, Math.ceil(total / POSTS_PER_PAGE)),
  };
}

/** Cached per request so generateMetadata and the page share one query. */
export const getPublishedPostBySlug = cache(async (slug: string) => {
  return prisma.post.findFirst({
    where: { slug, ...publishedWhere() },
    include: { tags: { orderBy: { name: "asc" } } },
  });
});

export async function getRelatedPosts(
  postId: string,
  tagSlugs: string[],
  limit = 3
): Promise<PostCardData[]> {
  const related = tagSlugs.length
    ? await prisma.post.findMany({
        where: {
          ...publishedWhere(),
          id: { not: postId },
          tags: { some: { slug: { in: tagSlugs } } },
        },
        select: cardSelect,
        orderBy: { publishedAt: "desc" },
        take: limit,
      })
    : [];
  if (related.length >= limit) return related;

  // Top up with the latest posts so there is always something to read next.
  const latest = await prisma.post.findMany({
    where: {
      ...publishedWhere(),
      id: { notIn: [postId, ...related.map((p) => p.id)] },
    },
    select: cardSelect,
    orderBy: { publishedAt: "desc" },
    take: limit - related.length,
  });
  return [...related, ...latest];
}

export const getTagBySlug = cache(async (slug: string) => {
  return prisma.tag.findUnique({ where: { slug } });
});

/** Tags that have at least one live post, most used first. */
export async function getTagsInUse() {
  const tags = await prisma.tag.findMany({
    where: { posts: { some: publishedWhere() } },
    select: {
      name: true,
      slug: true,
      _count: { select: { posts: { where: publishedWhere() } } },
    },
  });
  return tags
    .map((t) => ({ name: t.name, slug: t.slug, count: t._count.posts }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

/** Cache tag cleared by revalidateBlog() whenever a post changes in /admin. */
export const BLOG_CACHE_TAG = "blog";

/**
 * Everything the sitemap and RSS feed need, newest first. Cached in the Data
 * Cache under BLOG_CACHE_TAG: route handlers are not reliably refreshed by
 * revalidatePath in Next 14, so they read through this tagged cache instead.
 * Dates are returned as ISO strings because the cache JSON-serialises results.
 */
export const getFeedData = unstable_cache(
  async () => {
    const [posts, tags] = await Promise.all([
      prisma.post.findMany({
        where: { ...publishedWhere(), noIndex: false },
        select: {
          slug: true,
          title: true,
          excerpt: true,
          canonicalUrl: true,
          publishedAt: true,
          updatedAt: true,
          tags: { select: { name: true } },
        },
        orderBy: { publishedAt: "desc" },
      }),
      getTagsInUse(),
    ]);
    return {
      posts: posts.map((p) => ({
        ...p,
        publishedAt: (p.publishedAt ?? p.updatedAt).toISOString(),
        updatedAt: p.updatedAt.toISOString(),
        tags: p.tags.map((t) => t.name),
      })),
      tags,
    };
  },
  ["blog-feed-data"],
  { tags: [BLOG_CACHE_TAG], revalidate: 3600 }
);

export type Author = {
  name: string;
  title: string;
  avatarUrl: string | null;
  sameAs: string[];
};

export const getAuthor = cache(async (): Promise<Author> => {
  const profile = await prisma.profile.findFirst().catch(() => null);
  return {
    name: profile?.name ?? "Priyank Desai",
    title: profile?.title ?? "Head of Product Development",
    avatarUrl: profile?.avatarUrl ?? null,
    sameAs: [profile?.githubUrl, profile?.linkedinUrl, profile?.twitterUrl].filter(
      (u): u is string => Boolean(u)
    ),
  };
});

export function formatDate(date: Date | null | undefined): string {
  if (!date) return "";
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(date);
}
