import { ImageResponse } from "next/og";
import { getAuthor, getPublishedPostBySlug } from "@/lib/blog";
import { SITE_URL } from "@/lib/site";

// Auto-generated 1200x630 social card for posts without a cover image.
// Rendered per request so title edits show up immediately; browsers and
// social crawlers cache it for an hour via Cache-Control.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: { slug: string } }) {
  const [post, author] = await Promise.all([
    getPublishedPostBySlug(params.slug),
    getAuthor(),
  ]);
  if (!post) return new Response("Not found", { status: 404 });

  const host = SITE_URL.replace(/^https?:\/\//, "");
  const title = post.title.length > 110 ? `${post.title.slice(0, 107)}…` : post.title;

  const image = new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px",
          backgroundColor: "#050508",
          backgroundImage:
            "radial-gradient(circle at 15% 10%, rgba(139,92,246,0.45), transparent 45%), radial-gradient(circle at 90% 90%, rgba(34,211,238,0.35), transparent 45%)",
          color: "white",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", gap: 12 }}>
          {post.tags.slice(0, 3).map((t) => (
            <div
              key={t.slug}
              style={{
                display: "flex",
                padding: "8px 20px",
                borderRadius: 999,
                border: "1px solid rgba(255,255,255,0.25)",
                fontSize: 24,
                color: "#c4b5fd",
              }}
            >
              #{t.name}
            </div>
          ))}
        </div>
        <div
          style={{
            display: "flex",
            fontSize: title.length > 60 ? 60 : 72,
            fontWeight: 700,
            lineHeight: 1.1,
            letterSpacing: "-0.02em",
          }}
        >
          {title}
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: 28,
            color: "#94a3b8",
          }}
        >
          <div style={{ display: "flex", color: "white", fontWeight: 600 }}>{author.name}</div>
          <div style={{ display: "flex" }}>{`${host}/blog`}</div>
        </div>
      </div>
    ),
    { width: 1200, height: 630 }
  );

  // ImageResponse defaults to a one-year immutable cache, which would pin an
  // outdated title on social platforms. Replace it with a one-hour cache.
  return new Response(image.body, {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
    },
  });
}
