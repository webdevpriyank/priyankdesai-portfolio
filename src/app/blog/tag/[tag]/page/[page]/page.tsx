import BlogIndex, { blogIndexMetadata, parsePageParam } from "@/components/blog/BlogIndex";

export const revalidate = 3600;

// Empty list = nothing pre-built; each URL is rendered on first visit and then
// cached (ISR) until the next revalidation.
export function generateStaticParams() {
  return [];
}

type Props = { params: { tag: string; page: string } };

export function generateMetadata({ params }: Props) {
  return blogIndexMetadata({ page: parsePageParam(params.page), tagSlug: params.tag });
}

export default function BlogTagPaginatedPage({ params }: Props) {
  return <BlogIndex page={parsePageParam(params.page)} tagSlug={params.tag} />;
}
