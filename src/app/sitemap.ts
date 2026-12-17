import type { MetadataRoute } from "next";
import { getFeedData } from "@/lib/blog";
import { absoluteUrl } from "@/lib/site";

// Rendered per request from the tagged data cache (see getFeedData), so new
// posts show up the moment they're published. One sitemap holds up to 50,000
// URLs; split with generateSitemaps() if the blog ever approaches that.
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { posts, tags } = await getFeedData().catch(() => ({ posts: [], tags: [] }));

  // Posts whose canonical points elsewhere (cross-posts) don't belong here.
  const ownPosts = posts.filter((p) => !p.canonicalUrl);

  return [
    {
      url: absoluteUrl("/"),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: absoluteUrl("/blog"),
      lastModified: ownPosts[0]?.updatedAt,
      changeFrequency: "daily",
      priority: 0.9,
    },
    ...ownPosts.map((post) => ({
      url: absoluteUrl(`/blog/${post.slug}`),
      lastModified: post.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    ...tags.map((tag) => ({
      url: absoluteUrl(`/blog/tag/${tag.slug}`),
      changeFrequency: "weekly" as const,
      priority: 0.5,
    })),
  ];
}
