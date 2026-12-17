import BlogIndex, { blogIndexMetadata } from "@/components/blog/BlogIndex";

// Statically cached, refreshed hourly and instantly whenever a post is saved
// in /admin (see revalidateBlog in src/lib/blog-admin.ts).
export const revalidate = 3600;

export function generateMetadata() {
  return blogIndexMetadata({ page: 1 });
}

export default function BlogPage() {
  return <BlogIndex page={1} />;
}
