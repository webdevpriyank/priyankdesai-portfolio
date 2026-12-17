"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FiPlus, FiEdit2, FiTrash2, FiExternalLink } from "react-icons/fi";
import { cn } from "@/lib/utils";

type PostRow = {
  id: string;
  slug: string;
  title: string;
  status: "DRAFT" | "PUBLISHED";
  publishedAt: string | null;
  updatedAt: string;
  readingMinutes: number;
  tags: { name: string }[];
};

function statusOf(post: PostRow) {
  if (post.status === "DRAFT") return { label: "Draft", cls: "bg-white/10 text-slate-300" };
  if (post.publishedAt && new Date(post.publishedAt) > new Date())
    return { label: "Scheduled", cls: "bg-amber-500/15 text-amber-300" };
  return { label: "Published", cls: "bg-emerald-500/15 text-emerald-300" };
}

export default function BlogAdminPage() {
  const [posts, setPosts] = useState<PostRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/posts")
      .then((r) => r.json())
      .then(setPosts)
      .finally(() => setLoading(false));
  }, []);

  async function handleDelete(post: PostRow) {
    if (!confirm(`Delete "${post.title}"? This cannot be undone.`)) return;
    await fetch(`/api/admin/posts/${post.id}`, { method: "DELETE" });
    setPosts((prev) => prev.filter((p) => p.id !== post.id));
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Blog</h1>
          <p className="mt-1 text-sm text-slate-500">
            Write posts in Markdown. Published posts go live at /blog instantly.
          </p>
        </div>
        <Link
          href="/admin/blog/new"
          className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-accent-violet to-accent-cyan px-4 py-2.5 text-sm font-semibold text-white hover:brightness-110"
        >
          <FiPlus /> New post
        </Link>
      </div>

      <div className="mt-8 space-y-3">
        {loading && <p className="text-sm text-slate-500">Loading...</p>}
        {!loading && posts.length === 0 && (
          <p className="text-sm text-slate-500">No posts yet — write your first one.</p>
        )}
        {posts.map((post) => {
          const status = statusOf(post);
          return (
            <div
              key={post.id}
              className="flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.02] p-5"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-3">
                  <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-medium", status.cls)}>
                    {status.label}
                  </span>
                  <Link
                    href={`/admin/blog/${post.id}`}
                    className="truncate font-semibold text-white hover:underline"
                  >
                    {post.title}
                  </Link>
                </div>
                <p className="mt-1.5 truncate text-xs text-slate-500">
                  /blog/{post.slug} · {post.readingMinutes} min ·{" "}
                  {post.tags.map((t) => t.name).join(", ") || "no tags"} · updated{" "}
                  {new Date(post.updatedAt).toLocaleDateString()}
                </p>
              </div>
              <div className="flex flex-none items-center gap-1">
                {status.label === "Published" && (
                  <a
                    href={`/blog/${post.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg p-2 text-slate-500 hover:bg-white/5 hover:text-white"
                    title="View live"
                  >
                    <FiExternalLink size={16} />
                  </a>
                )}
                <Link
                  href={`/admin/blog/${post.id}`}
                  className="rounded-lg p-2 text-slate-500 hover:bg-white/5 hover:text-white"
                  title="Edit"
                >
                  <FiEdit2 size={16} />
                </Link>
                <button
                  onClick={() => handleDelete(post)}
                  className="rounded-lg p-2 text-slate-500 hover:bg-white/5 hover:text-red-400"
                  title="Delete"
                >
                  <FiTrash2 size={16} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
