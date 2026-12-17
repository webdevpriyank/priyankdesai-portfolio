---
title: "Next.js App Router SEO: The Complete Checklist"
slug: nextjs-app-router-seo-checklist
excerpt: A practical, code-first SEO checklist for Next.js App Router sites — metadata, canonical URLs, sitemaps, structured data, Open Graph images, rendering strategy and Core Web Vitals.
metaTitle: "Next.js App Router SEO Checklist: Metadata, Sitemap, JSON-LD"
metaDescription: A complete Next.js App Router SEO checklist: generateMetadata, canonical URLs, sitemap.ts, robots.ts, JSON-LD, OG images, ISR and Core Web Vitals.
tags: Engineering, SEO, Web Development
cover: /images/blog/nextjs-app-router-seo-checklist.jpg
coverAlt: Illustration of a browser window showing a search result snippet with a magnifying glass and code brackets
---

Next.js gives you excellent SEO building blocks out of the box: server rendering, a typed Metadata API, and file-based sitemaps and robots rules. But none of it helps if it is configured inconsistently. Most Next.js SEO problems come from small gaps — a missing canonical, a sitemap that never updates, or an image that wrecks page speed.

This checklist walks through everything that matters for a content site or blog built with the App Router.

## 1. Set `metadataBase` once

Many metadata fields — canonical URLs, Open Graph images — need absolute URLs. Set the base in your root layout so you can use relative paths everywhere else:

```tsx
// app/layout.tsx
import type { Metadata } from "next";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.example.com"),
  title: { default: "Example", template: "%s | Example" },
  description: "What this site is about, in one sentence.",
};
```

Use the **final** host — the one visitors land on after any redirect. If `example.com` redirects to `www.example.com`, your base must be the `www` version.

## 2. Unique title and description on every page

For dynamic routes, use `generateMetadata`:

```tsx
// app/blog/[slug]/page.tsx
import type { Metadata } from "next";

export async function generateMetadata(
  { params }: { params: { slug: string } }
): Promise<Metadata> {
  const post = await getPost(params.slug);
  return {
    title: post.metaTitle ?? post.title,
    description: post.metaDescription ?? post.excerpt,
  };
}
```

Guidelines:

- **Titles:** unique, descriptive, roughly 50–60 characters so they are not truncated.
- **Descriptions:** around 120–160 characters, written to earn the click.
- **Skip `keywords`.** Google ignores the meta keywords tag.

If `generateMetadata` and your page fetch the same data, wrap the fetch in React's `cache()` so it runs once per request.

## 3. Canonical URLs everywhere

Duplicate URLs — tracking parameters, trailing slashes, pagination, `www` vs non-`www` — split ranking signals. Declare a canonical on each page:

```tsx
return {
  alternates: { canonical: `/blog/${post.slug}` },
};
```

Avoid setting a canonical in the root layout: every page that forgets to override it would point at your homepage.

## 4. Generate the sitemap from your data

Create `app/sitemap.ts` and build it from your database or CMS so new content appears automatically:

```ts
// app/sitemap.ts
import type { MetadataRoute } from "next";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getPublishedPosts();
  return [
    { url: "https://www.example.com", changeFrequency: "weekly", priority: 1 },
    ...posts.map((post) => ({
      url: `https://www.example.com/blog/${post.slug}`,
      lastModified: post.updatedAt,
    })),
  ];
}
```

Exclude drafts, `noindex` pages and pages whose canonical points elsewhere. A single sitemap file can hold up to 50,000 URLs; beyond that, split it with `generateSitemaps`.

**Watch out for staleness.** A statically generated sitemap only changes when it is regenerated. Make sure publishing content also refreshes the sitemap — through revalidation or by rendering it dynamically from cached data.

## 5. Add `robots.ts`

```ts
// app/robots.ts
import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api/"] }],
    sitemap: "https://www.example.com/sitemap.xml",
  };
}
```

Remember that `robots.txt` controls crawling, not indexing. To keep a crawlable page out of search results, use a `noindex` robots meta tag instead.

## 6. Structured data with JSON-LD

Structured data helps search engines understand your content. For articles, add `BlogPosting` (or `Article`) markup in a script tag:

```tsx
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "BlogPosting",
  headline: post.title,
  description: post.excerpt,
  image: [`https://www.example.com${post.coverImage}`],
  datePublished: post.publishedAt,
  dateModified: post.updatedAt,
  author: { "@type": "Person", name: "Your Name", url: "https://www.example.com" },
};

<script
  type="application/ld+json"
  dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
/>
```

Escaping `<` prevents content from breaking out of the script tag. Add `BreadcrumbList` markup too, and validate everything with Google's Rich Results Test. See Google's [Article structured data documentation](https://developers.google.com/search/docs/appearance/structured-data/article) for the supported properties.

## 7. Open Graph and social images

Links shared on LinkedIn, X and WhatsApp are judged by their preview card. Set `openGraph` and `twitter` metadata, with a 1200×630 image for every post. Next.js can generate images on the fly with `ImageResponse` from `next/og` — useful as a fallback for posts without a custom cover.

One gotcha: file-based `opengraph-image` files take priority over images set in `generateMetadata`. If you want a custom cover to win, generate the fallback from a separate route and choose between them in `generateMetadata`.

## 8. Pick the right rendering strategy

Search engines can render JavaScript, but server-rendered HTML is faster, more reliable and better for Core Web Vitals.

- **Static generation + ISR** for content that changes occasionally — blog posts, docs, marketing pages. Set `export const revalidate = 3600` and call `revalidatePath` when content is published.
- **`generateStaticParams`** to pre-build your most important pages at deploy time.
- **Dynamic rendering** only where content must be personalised or real-time.

Pagination pages and tag pages deserve real URLs (`/blog/page/2`, `/blog/tag/nextjs`) rather than query strings or client-side filtering, so they can be crawled and cached.

## 9. Core Web Vitals

Google's page experience signals are measured with Core Web Vitals. The "good" thresholds are:

| Metric | Measures | Good |
|---|---|---|
| **LCP** (Largest Contentful Paint) | Loading | ≤ 2.5 s |
| **INP** (Interaction to Next Paint) | Responsiveness | ≤ 200 ms |
| **CLS** (Cumulative Layout Shift) | Visual stability | ≤ 0.1 |

Next.js-specific wins:

- Use `next/font` to self-host fonts and avoid layout shift.
- Give every image explicit `width` and `height` (or use `next/image`).
- Prioritise the hero image and lazy-load everything below the fold.
- Keep client components small; render content on the server.
- Check results in [PageSpeed Insights](https://pagespeed.web.dev/) using real-user data, not just lab scores.

## 10. Content and internal linking

Technical SEO only makes good content discoverable. It doesn't replace it.

- One `<h1>` per page, followed by a logical `h2`/`h3` structure.
- Descriptive, human-readable slugs.
- Link related posts to each other — internal links help both readers and crawlers.
- Descriptive `alt` text for meaningful images.
- An RSS feed for readers and aggregators.

## The checklist

- [ ] `metadataBase` set to the final canonical host
- [ ] Unique title and description per page
- [ ] Canonical URL on every indexable page
- [ ] `sitemap.ts` generated from data and refreshed on publish
- [ ] `robots.ts` blocks admin and API routes
- [ ] `BlogPosting` and `BreadcrumbList` JSON-LD, validated
- [ ] 1200×630 Open Graph image for every post
- [ ] Static generation / ISR for content pages
- [ ] Core Web Vitals in the "good" range
- [ ] Logical headings, internal links and alt text
- [ ] Site verified in Google Search Console with the sitemap submitted

## Frequently asked questions

### Is Next.js good for SEO?

Yes. Server rendering, static generation and the built-in Metadata API make it one of the strongest React frameworks for SEO — provided metadata, canonicals and sitemaps are configured consistently.

### Do I still need a sitemap if my site is small?

It is not strictly required for small, well-linked sites, but it is cheap to add, helps new content get discovered faster and is useful in Search Console.

---

This blog is built with exactly this setup. If you want an SEO review of your Next.js site, [send me a message](/#contact).
