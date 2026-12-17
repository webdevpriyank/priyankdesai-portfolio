import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import type { Metadata } from "next";
import { getAuthor, getPublishedPosts, getTagBySlug, getTagsInUse } from "@/lib/blog";
import { absoluteUrl } from "@/lib/site";
import { cn } from "@/lib/utils";
import PostCard from "./PostCard";
import Pagination, { pageHref } from "./Pagination";
import JsonLd from "./JsonLd";

// Shared by /blog, /blog/page/[n], /blog/tag/[tag] and /blog/tag/[tag]/page/[n].

export function parsePageParam(raw: string | undefined): number {
  if (raw === undefined) return 1;
  if (!/^\d+$/.test(raw)) notFound();
  const page = Number(raw);
  if (page < 1) notFound();
  // /blog/page/1 duplicates /blog — send search engines to the canonical URL.
  if (page === 1) return -1;
  return page;
}

export async function blogIndexMetadata({
  page,
  tagSlug,
}: {
  page: number;
  tagSlug?: string;
}): Promise<Metadata> {
  const author = await getAuthor();
  const tag = tagSlug ? await getTagBySlug(tagSlug) : null;
  const basePath = tag ? `/blog/tag/${tag.slug}` : "/blog";
  const path = pageHref(basePath, page);

  const heading = tag ? `Posts tagged #${tag.name}` : `Blog`;
  const title = `${heading}${page > 1 ? ` — Page ${page}` : ""} | ${author.name}`;
  const description = tag
    ? `Articles by ${author.name} about ${tag.name}.`
    : `Writing by ${author.name} on product development, engineering leadership, fintech and full-stack web development.`;

  return {
    title,
    description,
    alternates: {
      canonical: path,
      types: { "application/rss+xml": "/blog/rss.xml" },
    },
    openGraph: {
      type: "website",
      title,
      description,
      url: path,
      siteName: author.name,
    },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function BlogIndex({
  page,
  tagSlug,
}: {
  page: number;
  tagSlug?: string;
}) {
  const basePath = tagSlug ? `/blog/tag/${tagSlug}` : "/blog";
  if (page === -1) permanentRedirect(basePath);

  let data;
  try {
    const tag = tagSlug ? await getTagBySlug(tagSlug) : null;
    const [listing, tags, author] = await Promise.all([
      getPublishedPosts({ page, tagSlug }),
      getTagsInUse(),
      getAuthor(),
    ]);
    data = { tag, tags, author, ...listing };
  } catch (err) {
    // If the database isn't reachable while building, ship an empty /blog that
    // ISR replaces within the hour (or as soon as a post is saved in /admin).
    // At runtime, rethrow so Next keeps serving the last good cached page
    // instead of caching an empty one.
    if (process.env.NEXT_PHASE !== "phase-production-build") throw err;
    console.warn("Blog: database unavailable during build, rendering empty listing.");
    data = {
      tag: null,
      tags: [],
      author: await getAuthor(),
      posts: [],
      total: 0,
      totalPages: 1,
    };
  }
  const { tag, tags, author, posts, total, totalPages } = data;
  if (tagSlug && !tag) notFound();

  if (page > totalPages || (tag && total === 0)) notFound();

  const breadcrumbs = [
    { name: "Home", url: absoluteUrl("/") },
    { name: "Blog", url: absoluteUrl("/blog") },
    ...(tag ? [{ name: `#${tag.name}`, url: absoluteUrl(basePath) }] : []),
  ];

  return (
    <div className="section-container pb-24 pt-36">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": tag ? "CollectionPage" : "Blog",
              "@id": absoluteUrl(pageHref(basePath, page)),
              url: absoluteUrl(pageHref(basePath, page)),
              name: tag ? `#${tag.name} — ${author.name}` : `${author.name} — Blog`,
              inLanguage: "en",
              author: { "@type": "Person", name: author.name, url: absoluteUrl("/") },
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: breadcrumbs.map((b, i) => ({
                "@type": "ListItem",
                position: i + 1,
                name: b.name,
                item: b.url,
              })),
            },
          ],
        }}
      />

      <header className="max-w-3xl">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-accent-cyan">
          {tag ? "Topic" : "Writing"}
        </p>
        <h1 className="mt-4 font-creative text-4xl font-bold leading-tight text-white sm:text-5xl">
          {tag ? (
            <>
              <span className="text-gradient">#</span>
              {tag.name}
            </>
          ) : (
            <>
              Notes on building <span className="text-gradient">products</span>
            </>
          )}
        </h1>
        <p className="mt-5 text-lg leading-relaxed text-slate-400">
          {tag
            ? `${total} ${total === 1 ? "article" : "articles"} on ${tag.name}.`
            : "Lessons from shipping fintech, leading product teams and building for the web."}
        </p>
      </header>

      {tags.length > 0 && (
        <nav aria-label="Topics" className="mt-10">
          <ul className="flex flex-wrap gap-2">
            <li>
              <Link
                href="/blog"
                className={cn(
                  "inline-block rounded-full border px-4 py-1.5 text-sm transition",
                  !tag
                    ? "border-accent-violet/60 bg-accent-violet/15 text-white"
                    : "border-white/10 text-slate-400 hover:text-white"
                )}
              >
                All
              </Link>
            </li>
            {tags.map((t) => (
              <li key={t.slug}>
                <Link
                  href={`/blog/tag/${t.slug}`}
                  className={cn(
                    "inline-block rounded-full border px-4 py-1.5 text-sm transition",
                    t.slug === tag?.slug
                      ? "border-accent-violet/60 bg-accent-violet/15 text-white"
                      : "border-white/10 text-slate-400 hover:text-white"
                  )}
                >
                  {t.name} <span className="text-slate-600">{t.count}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}

      {posts.length === 0 ? (
        <p className="mt-16 text-slate-500">No posts published yet — check back soon.</p>
      ) : (
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post, i) => (
            <PostCard key={post.id} post={post} priority={page === 1 && i < 3} />
          ))}
        </div>
      )}

      <Pagination basePath={basePath} page={page} totalPages={totalPages} />
    </div>
  );
}
