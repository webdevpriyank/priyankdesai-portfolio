import BlogIndex, { blogIndexMetadata, parsePageParam } from "@/components/blog/BlogIndex";

export const revalidate = 3600;

// Empty list = nothing pre-built; each URL is rendered on first visit and then
// cached (ISR) until the next revalidation.
export function generateStaticParams() {
  return [];
}

type Props = { params: { page: string } };

export function generateMetadata({ params }: Props) {
  return blogIndexMetadata({ page: parsePageParam(params.page) });
}

export default function BlogPaginatedPage({ params }: Props) {
  return <BlogIndex page={parsePageParam(params.page)} />;
}
