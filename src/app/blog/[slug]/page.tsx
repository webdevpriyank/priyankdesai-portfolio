import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FiArrowLeft } from "react-icons/fi";
import { prisma } from "@/lib/prisma";
import {
  formatDate,
  getAuthor,
  getPublishedPostBySlug,
  getRelatedPosts,
} from "@/lib/blog";
import { extractHeadings, plainTextSummary } from "@/lib/markdown";
import { absoluteUrl } from "@/lib/site";
import Markdown from "@/components/blog/Markdown";
import PostCard from "@/components/blog/PostCard";
import JsonLd from "@/components/blog/JsonLd";

// Pre-rendered at build time, cached, refreshed hourly and immediately
// whenever the post is saved in /admin. New slugs render on first request.
export const revalidate = 3600;

type Props = { params: { slug: string } };

export async function generateStaticParams() {
  try {
    const posts = await prisma.post.findMany({
      where: { status: "PUBLISHED", publishedAt: { lte: new Date() } },
      select: { slug: true },
      orderBy: { publishedAt: "desc" },
      take: 200, // the rest render on demand and are then cached
    });
    return posts.map((p) => ({ slug: p.slug }));
  } catch {
    // Database unreachable during the build — render everything on demand.
    return [];
  }
}

function ogImageFor(post: { slug: string; coverImageUrl: string | null }) {
  return post.coverImageUrl || `/og/blog/${post.slug}`;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getPublishedPostBySlug(params.slug);
  if (!post) return { title: "Post not found", robots: { index: false } };

  const author = await getAuthor();
  const title = post.metaTitle || post.title;
  const description =
    post.metaDescription || post.excerpt || plainTextSummary(post.content);
  const path = `/blog/${post.slug}`;
  const image = ogImageFor(post);

  return {
    title: { absolute: `${title} | ${author.name}` },
    description,
    authors: [{ name: author.name, url: absoluteUrl("/") }],
    keywords: post.tags.map((t) => t.name),
    alternates: {
      canonical: post.canonicalUrl || path,
      types: { "application/rss+xml": "/blog/rss.xml" },
    },
    robots: post.noIndex ? { index: false, follow: true } : undefined,
    openGraph: {
      type: "article",
      url: path,
      title,
      description,
      siteName: author.name,
      locale: "en_IN",
      publishedTime: post.publishedAt?.toISOString(),
      modifiedTime: post.updatedAt.toISOString(),
      authors: [absoluteUrl("/")],
      tags: post.tags.map((t) => t.name),
      images: [{ url: image, width: 1200, height: 630, alt: post.coverImageAlt || title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const post = await getPublishedPostBySlug(params.slug);
  if (!post) notFound();

  const [author, related] = await Promise.all([
    getAuthor(),
    getRelatedPosts(
      post.id,
      post.tags.map((t) => t.slug)
    ),
  ]);

  const headings = extractHeadings(post.content);
  const url = absoluteUrl(`/blog/${post.slug}`);
  const description =
    post.metaDescription || post.excerpt || plainTextSummary(post.content);
  const wordCount = post.content.split(/\s+/).filter(Boolean).length;

  return (
    <article className="pb-24 pt-32">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "BlogPosting",
              "@id": `${url}#article`,
              mainEntityOfPage: { "@type": "WebPage", "@id": url },
              url,
              headline: post.title,
              description,
              image: [absoluteUrl(ogImageFor(post))],
              datePublished: post.publishedAt?.toISOString(),
              dateModified: post.updatedAt.toISOString(),
              wordCount,
              timeRequired: `PT${post.readingMinutes}M`,
              keywords: post.tags.map((t) => t.name).join(", "),
              articleSection: post.tags[0]?.name,
              inLanguage: "en",
              author: {
                "@type": "Person",
                name: author.name,
                jobTitle: author.title,
                url: absoluteUrl("/"),
                ...(author.sameAs.length ? { sameAs: author.sameAs } : {}),
              },
              publisher: {
                "@type": "Person",
                name: author.name,
                url: absoluteUrl("/"),
              },
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
                { "@type": "ListItem", position: 2, name: "Blog", item: absoluteUrl("/blog") },
                { "@type": "ListItem", position: 3, name: post.title, item: url },
              ],
            },
          ],
        }}
      />

      <div className="section-container">
        <nav aria-label="Breadcrumb" className="text-sm text-slate-500">
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link href="/" className="hover:text-white">Home</Link>
            </li>
            <li aria-hidden>/</li>
            <li>
              <Link href="/blog" className="hover:text-white">Blog</Link>
            </li>
            <li aria-hidden>/</li>
            <li aria-current="page" className="line-clamp-1 text-slate-400">
              {post.title}
            </li>
          </ol>
        </nav>

        <header className="mx-auto mt-10 max-w-3xl text-center">
          {post.tags.length > 0 && (
            <ul className="flex flex-wrap justify-center gap-2">
              {post.tags.map((tag) => (
                <li key={tag.slug}>
                  <Link
                    href={`/blog/tag/${tag.slug}`}
                    className="rounded-full border border-accent-violet/40 bg-accent-violet/10 px-3 py-1 text-xs font-medium text-violet-200 transition hover:bg-accent-violet/20"
                  >
                    #{tag.name}
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <h1 className="mt-6 font-display text-4xl font-bold leading-tight text-white sm:text-5xl">
            {post.title}
          </h1>
          <p className="mt-6 text-lg leading-relaxed text-slate-400">{post.excerpt}</p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-sm text-slate-500">
            <span className="text-slate-300">{author.name}</span>
            <span aria-hidden>•</span>
            {post.publishedAt && (
              <time dateTime={post.publishedAt.toISOString()}>
                {formatDate(post.publishedAt)}
              </time>
            )}
            <span aria-hidden>•</span>
            <span>{post.readingMinutes} min read</span>
          </div>
        </header>

        {post.coverImageUrl && (
          <figure className="mx-auto mt-12 max-w-5xl overflow-hidden rounded-3xl border border-white/10">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={post.coverImageUrl}
              alt={post.coverImageAlt || post.title}
              width={1200}
              height={630}
              fetchPriority="high"
              className="h-auto w-full object-cover"
            />
          </figure>
        )}

        <div className="mx-auto mt-14 grid max-w-6xl grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1fr)_240px]">
          <div className="min-w-0 max-w-3xl lg:mx-auto">
            <Markdown content={post.content} />

            <div className="mt-16 flex items-center gap-4 rounded-3xl border border-white/10 bg-white/[0.03] p-6">
              {author.avatarUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={author.avatarUrl}
                  alt={author.name}
                  width={64}
                  height={64}
                  loading="lazy"
                  className="h-16 w-16 flex-none rounded-full object-cover"
                />
              )}
              <div>
                <p className="text-xs uppercase tracking-widest text-slate-500">Written by</p>
                <p className="mt-1 font-display text-lg font-semibold text-white">{author.name}</p>
                <p className="text-sm text-slate-400">{author.title}</p>
              </div>
              <Link
                href="/#contact"
                className="ml-auto hidden rounded-full bg-gradient-to-r from-accent-violet to-accent-cyan px-4 py-2 text-sm font-semibold text-white sm:block"
              >
                Get in touch
              </Link>
            </div>
          </div>

          {headings.length > 2 && (
            <aside className="hidden lg:block">
              <nav aria-label="Table of contents" className="sticky top-28">
                <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">
                  On this page
                </p>
                <ul className="mt-4 space-y-2 border-l border-white/10 text-sm">
                  {headings.map((h) => (
                    <li key={h.id} className={h.depth === 3 ? "pl-7" : "pl-4"}>
                      <a href={`#${h.id}`} className="text-slate-400 transition hover:text-white">
                        {h.text}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            </aside>
          )}
        </div>

        {related.length > 0 && (
          <section className="mx-auto mt-24 max-w-6xl">
            <div className="flex items-end justify-between">
              <h2 className="font-display text-2xl font-bold text-white">Keep reading</h2>
              <Link href="/blog" className="flex items-center gap-2 text-sm text-slate-400 hover:text-white">
                <FiArrowLeft /> All posts
              </Link>
            </div>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((p) => (
                <PostCard key={p.id} post={p} />
              ))}
            </div>
          </section>
        )}
      </div>
    </article>
  );
}
