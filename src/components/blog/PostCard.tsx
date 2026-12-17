import Link from "next/link";
import { formatDate, type PostCardData } from "@/lib/blog";

export default function PostCard({
  post,
  priority = false,
}: {
  post: PostCardData;
  priority?: boolean;
}) {
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03] transition hover:-translate-y-1 hover:border-accent-violet/40 hover:bg-white/[0.05]">
      {post.coverImageUrl ? (
        <div className="aspect-[1200/630] overflow-hidden border-b border-white/5 bg-base-800">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={post.coverImageUrl}
            alt={post.coverImageAlt || post.title}
            loading={priority ? "eager" : "lazy"}
            decoding="async"
            width={1200}
            height={630}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
          />
        </div>
      ) : (
        <div className="aspect-[1200/630] border-b border-white/5 bg-gradient-to-br from-accent-violet/25 via-base-800 to-accent-cyan/20" />
      )}

      <div className="flex flex-1 flex-col p-6">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
          {post.publishedAt && (
            <time dateTime={post.publishedAt.toISOString()}>
              {formatDate(post.publishedAt)}
            </time>
          )}
          <span aria-hidden>•</span>
          <span>{post.readingMinutes} min read</span>
        </div>

        <h2 className="mt-3 font-display text-xl font-semibold leading-snug text-white">
          <Link href={`/blog/${post.slug}`} className="after:absolute after:inset-0">
            {post.title}
          </Link>
        </h2>

        <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-slate-400">
          {post.excerpt}
        </p>

        {post.tags.length > 0 && (
          <ul className="relative z-10 mt-auto flex flex-wrap gap-2 pt-5">
            {post.tags.slice(0, 3).map((tag) => (
              <li key={tag.slug}>
                <Link
                  href={`/blog/tag/${tag.slug}`}
                  className="rounded-full border border-white/10 px-3 py-1 text-xs text-slate-300 transition hover:border-accent-cyan/50 hover:text-white"
                >
                  #{tag.name}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  );
}
