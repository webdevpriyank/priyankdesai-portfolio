"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { FiArrowLeft, FiExternalLink, FiImage } from "react-icons/fi";
import { Checkbox, Field, Input, Textarea } from "@/components/admin/FormControls";
import ImageUploader from "@/components/admin/ImageUploader";
import Markdown from "@/components/blog/Markdown";
import { plainTextSummary, slugify } from "@/lib/markdown";
import { cn } from "@/lib/utils";

type Draft = {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImageUrl: string | null;
  coverImageAlt: string;
  tags: string;
  status: "DRAFT" | "PUBLISHED";
  publishedAt: string; // datetime-local value, in the browser's timezone
  metaTitle: string;
  metaDescription: string;
  canonicalUrl: string;
  noIndex: boolean;
};

const EMPTY: Draft = {
  title: "",
  slug: "",
  excerpt: "",
  content: "",
  coverImageUrl: null,
  coverImageAlt: "",
  tags: "",
  status: "DRAFT",
  publishedAt: "",
  metaTitle: "",
  metaDescription: "",
  canonicalUrl: "",
  noIndex: false,
};

const SITE_HOST = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.priyankdesai.in").replace(
  /^https?:\/\/|\/+$/g,
  ""
);

function toLocalInput(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

/** Shape returned by /api/admin/posts/[id]. */
type ApiPost = Omit<Draft, "tags" | "publishedAt" | "coverImageAlt" | "metaTitle" | "metaDescription" | "canonicalUrl"> & {
  id: string;
  tags: { name: string }[];
  publishedAt: string | null;
  coverImageAlt: string | null;
  metaTitle: string | null;
  metaDescription: string | null;
  canonicalUrl: string | null;
};

function fromApi(post: ApiPost): Draft {
  return {
    title: post.title,
    slug: post.slug,
    excerpt: post.excerpt,
    content: post.content,
    coverImageUrl: post.coverImageUrl,
    coverImageAlt: post.coverImageAlt ?? "",
    tags: post.tags.map((t) => t.name).join(", "),
    status: post.status,
    publishedAt: toLocalInput(post.publishedAt),
    metaTitle: post.metaTitle ?? "",
    metaDescription: post.metaDescription ?? "",
    canonicalUrl: post.canonicalUrl ?? "",
    noIndex: post.noIndex,
  };
}

function Counter({ value, ideal }: { value: string; ideal: [number, number] }) {
  const n = value.length;
  const ok = n >= ideal[0] && n <= ideal[1];
  return (
    <span className={cn("text-xs", n === 0 ? "text-slate-600" : ok ? "text-emerald-400" : "text-amber-400")}>
      {n} chars · aim for {ideal[0]}–{ideal[1]}
    </span>
  );
}

export default function PostEditorPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const isNew = params.id === "new";

  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [savedSlug, setSavedSlug] = useState<string | null>(null);
  const [savedStatus, setSavedStatus] = useState<Draft["status"]>("DRAFT");
  const [slugTouched, setSlugTouched] = useState(false);
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [tab, setTab] = useState<"write" | "preview">("write");
  const [uploading, setUploading] = useState(false);
  const contentRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isNew) return;
    fetch(`/api/admin/posts/${params.id}`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((post) => {
        setDraft(fromApi(post));
        setSavedSlug(post.slug);
        setSavedStatus(post.status);
        setSlugTouched(true);
      })
      .catch(() => setMessage({ kind: "error", text: "Post not found." }))
      .finally(() => setLoading(false));
  }, [isNew, params.id]);

  // Warn before leaving with unsaved edits.
  useEffect(() => {
    if (!dirty) return;
    const handler = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);

  function update<K extends keyof Draft>(key: K, value: Draft[K]) {
    setDirty(true);
    setDraft((prev) => {
      const next = { ...prev, [key]: value };
      if (key === "title" && !slugTouched) next.slug = slugify(value as string);
      return next;
    });
  }

  const save = useCallback(
    async (overrides: Partial<Draft> = {}) => {
      const payload = { ...draft, ...overrides };
      setSaving(true);
      setMessage(null);
      try {
        const res = await fetch(isNew ? "/api/admin/posts" : `/api/admin/posts/${params.id}`, {
          method: isNew ? "POST" : "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...payload,
            publishedAt: payload.publishedAt ? new Date(payload.publishedAt).toISOString() : "",
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Save failed");
        setDraft(fromApi(data));
        setSavedSlug(data.slug);
        setSavedStatus(data.status);
        setSlugTouched(true);
        setDirty(false);
        setMessage({
          kind: "ok",
          text: data.status === "PUBLISHED" ? "Saved — live on the site." : "Draft saved.",
        });
        if (isNew) router.replace(`/admin/blog/${data.id}`);
      } catch (err) {
        setMessage({ kind: "error", text: err instanceof Error ? err.message : "Save failed" });
      } finally {
        setSaving(false);
      }
    },
    [draft, isNew, params.id, router]
  );

  // Cmd/Ctrl + S saves.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        if (!saving) save();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [save, saving]);

  async function insertImage(file: File) {
    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");
      const alt = file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ");
      const snippet = `\n![${alt}](${data.url})\n`;
      const el = contentRef.current;
      const pos = el?.selectionStart ?? draft.content.length;
      update("content", draft.content.slice(0, pos) + snippet + draft.content.slice(pos));
    } catch (err) {
      setMessage({ kind: "error", text: err instanceof Error ? err.message : "Upload failed" });
    } finally {
      setUploading(false);
    }
  }

  if (loading) return <p className="text-sm text-slate-500">Loading...</p>;

  const isLive =
    savedStatus === "PUBLISHED" &&
    (!draft.publishedAt || new Date(draft.publishedAt) <= new Date());
  const slugChangedOnLivePost = isLive && savedSlug && draft.slug !== savedSlug;
  const seoTitle = draft.metaTitle || draft.title || "Post title";
  const seoDescription =
    draft.metaDescription || draft.excerpt || plainTextSummary(draft.content) || "Post description…";

  const panel = "rounded-2xl border border-white/10 bg-white/[0.02] p-6";

  return (
    <div className="pb-16">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link href="/admin/blog" className="flex items-center gap-2 text-sm text-slate-400 hover:text-white">
          <FiArrowLeft /> All posts
        </Link>
        <div className="flex items-center gap-2">
          {isLive && savedSlug && (
            <a
              href={`/blog/${savedSlug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm text-slate-300 hover:bg-white/5"
            >
              <FiExternalLink /> View
            </a>
          )}
          {draft.status === "PUBLISHED" ? (
            <button
              onClick={() => save({ status: "DRAFT" })}
              disabled={saving}
              className="rounded-xl border border-white/10 px-4 py-2.5 text-sm text-slate-300 hover:bg-white/5 disabled:opacity-60"
            >
              Unpublish
            </button>
          ) : (
            <button
              onClick={() => save({ status: "DRAFT" })}
              disabled={saving}
              className="rounded-xl border border-white/10 px-4 py-2.5 text-sm text-slate-300 hover:bg-white/5 disabled:opacity-60"
            >
              Save draft
            </button>
          )}
          <button
            onClick={() => save({ status: "PUBLISHED" })}
            disabled={saving}
            className="rounded-xl bg-gradient-to-r from-accent-violet to-accent-cyan px-5 py-2.5 text-sm font-semibold text-white hover:brightness-110 disabled:opacity-60"
          >
            {saving ? "Saving..." : draft.status === "PUBLISHED" ? "Update" : "Publish"}
          </button>
        </div>
      </div>

      {message && (
        <p
          className={cn(
            "mt-4 rounded-xl px-4 py-3 text-sm",
            message.kind === "ok" ? "bg-emerald-500/10 text-emerald-300" : "bg-red-500/10 text-red-300"
          )}
        >
          {message.text}
        </p>
      )}

      <div className="mt-6 space-y-6">
        <section className={panel}>
          <Field label="Title">
            <input
              value={draft.title}
              onChange={(e) => update("title", e.target.value)}
              placeholder="How we scaled payments to a million users"
              className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 font-display text-xl font-semibold text-white outline-none transition focus:border-accent-violet"
            />
          </Field>

          <Field label={`URL  —  ${SITE_HOST}/blog/${draft.slug || "…"}`} className="mt-4">
            <Input
              value={draft.slug}
              onChange={(v) => {
                setSlugTouched(true);
                update("slug", slugify(v));
              }}
              placeholder="auto-generated-from-title"
            />
          </Field>
          {slugChangedOnLivePost && (
            <p className="mt-2 text-xs text-amber-400">
              This post is live — changing the slug breaks existing links and resets its search
              ranking. Only do this if the post is new.
            </p>
          )}

          <Field label="Excerpt (shown on cards; also the default meta description)" className="mt-4">
            <Textarea
              rows={3}
              value={draft.excerpt}
              onChange={(v) => update("excerpt", v)}
              placeholder="One or two sentences that make someone want to read the post."
            />
          </Field>
          <div className="mt-1">
            <Counter value={draft.excerpt} ideal={[120, 160]} />
          </div>

          <Field label="Tags (comma separated)" className="mt-4">
            <Input
              value={draft.tags}
              onChange={(v) => update("tags", v)}
              placeholder="Product Management, Fintech, Next.js"
            />
          </Field>
        </section>

        <section className={panel}>
          <div className="mb-3 flex items-center justify-between">
            <div className="flex gap-1 rounded-xl bg-black/30 p-1">
              {(["write", "preview"] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  className={cn(
                    "rounded-lg px-4 py-1.5 text-sm capitalize",
                    tab === t ? "bg-white/10 text-white" : "text-slate-400 hover:text-white"
                  )}
                >
                  {t}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs text-slate-500">
                Markdown · use ## for sections (one # title is added automatically)
              </span>
              <button
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
                className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-1.5 text-xs text-slate-300 hover:bg-white/5 disabled:opacity-60"
              >
                <FiImage /> {uploading ? "Uploading..." : "Insert image"}
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) insertImage(f);
                  e.target.value = "";
                }}
              />
            </div>
          </div>

          {tab === "write" ? (
            <textarea
              ref={contentRef}
              value={draft.content}
              onChange={(e) => update("content", e.target.value)}
              rows={28}
              spellCheck
              placeholder={"## Introduction\n\nStart writing…"}
              className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 font-mono text-sm leading-relaxed text-slate-100 outline-none transition focus:border-accent-violet"
            />
          ) : (
            <div className="min-h-[24rem] rounded-xl border border-white/10 bg-base-950 px-6 py-4">
              {draft.content.trim() ? (
                <Markdown content={draft.content} />
              ) : (
                <p className="text-sm text-slate-500">Nothing to preview yet.</p>
              )}
            </div>
          )}
        </section>

        <section className={panel}>
          <h2 className="mb-4 text-sm font-semibold text-white">Cover image</h2>
          <ImageUploader
            value={draft.coverImageUrl}
            onChange={(url) => update("coverImageUrl", url)}
            label="Cover (1200×630 recommended — used for social sharing too)"
          />
          <Field label="Cover alt text (describe the image for screen readers & Google Images)" className="mt-4">
            <Input value={draft.coverImageAlt} onChange={(v) => update("coverImageAlt", v)} />
          </Field>
          {!draft.coverImageUrl && (
            <p className="mt-2 text-xs text-slate-500">
              No cover? A branded social card is generated automatically from the title.
            </p>
          )}
        </section>

        <section className={panel}>
          <h2 className="text-sm font-semibold text-white">Search & social</h2>
          <p className="mt-1 text-xs text-slate-500">
            Optional overrides. Leave empty to use the title and excerpt.
          </p>

          <div className="mt-4 rounded-xl bg-white p-4">
            <p className="text-xs text-[#4d5156]">{SITE_HOST} › blog › {draft.slug || "…"}</p>
            <p className="mt-1 line-clamp-1 text-lg text-[#1a0dab]">{seoTitle}</p>
            <p className="mt-1 line-clamp-2 text-sm text-[#4d5156]">{seoDescription}</p>
          </div>

          <Field label="Meta title" className="mt-4">
            <Input value={draft.metaTitle} onChange={(v) => update("metaTitle", v)} placeholder={draft.title} />
          </Field>
          <div className="mt-1">
            <Counter value={seoTitle === "Post title" ? "" : seoTitle} ideal={[30, 60]} />
          </div>

          <Field label="Meta description" className="mt-4">
            <Textarea
              rows={2}
              value={draft.metaDescription}
              onChange={(v) => update("metaDescription", v)}
              placeholder={draft.excerpt}
            />
          </Field>
          <div className="mt-1">
            <Counter value={draft.metaDescription || draft.excerpt} ideal={[120, 160]} />
          </div>

          <Field label="Canonical URL (only if this post was first published elsewhere)" className="mt-4">
            <Input
              value={draft.canonicalUrl}
              onChange={(v) => update("canonicalUrl", v)}
              placeholder="https://medium.com/@you/original-post"
            />
          </Field>

          <div className="mt-4">
            <Checkbox
              checked={draft.noIndex}
              onChange={(v) => update("noIndex", v)}
              label="Hide from search engines (noindex)"
            />
          </div>
        </section>

        <section className={panel}>
          <h2 className="text-sm font-semibold text-white">Publishing</h2>
          <Field label="Publish date (set a future date to schedule)" className="mt-4">
            <input
              type="datetime-local"
              value={draft.publishedAt}
              onChange={(e) => update("publishedAt", e.target.value)}
              className="rounded-xl border border-white/10 bg-black/20 px-4 py-2.5 text-sm text-white outline-none [color-scheme:dark] focus:border-accent-violet"
            />
          </Field>
          <p className="mt-2 text-xs text-slate-500">
            Empty = now, when you click Publish. Scheduled posts appear within an hour of their date.
          </p>
        </section>
      </div>
    </div>
  );
}
