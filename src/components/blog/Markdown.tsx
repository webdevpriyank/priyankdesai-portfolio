import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import rehypeHighlight from "rehype-highlight";
import "highlight.js/styles/github-dark.css";
import { cn } from "@/lib/utils";

// Raw HTML inside Markdown is not rendered (react-markdown escapes it), so post
// content can never inject scripts into the page.

const components: Components = {
  a({ node: _node, href = "", children, ...rest }) {
    const external = /^https?:\/\//i.test(href) && !href.includes("priyankdesai.in");
    return (
      <a
        href={href}
        {...rest}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        {children}
      </a>
    );
  },
  img({ node: _node, alt = "", ...rest }) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img alt={alt} loading="lazy" decoding="async" {...rest} />;
  },
  table({ node: _node, ...rest }) {
    return (
      <div className="overflow-x-auto">
        <table {...rest} />
      </div>
    );
  },
};

export default function Markdown({
  content,
  className,
}: {
  content: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "prose prose-invert max-w-none prose-lg",
        "prose-headings:scroll-mt-28 prose-headings:font-display prose-headings:text-white",
        "prose-h2:mt-12 prose-h3:mt-8 prose-headings:no-underline",
        // Headings are wrapped in their own anchor links — keep them heading-coloured.
        "[&_:is(h1,h2,h3,h4)>a]:text-white [&_:is(h1,h2,h3,h4)>a]:no-underline",
        // highlight.js theme adds its own background/padding; the <pre> already has them.
        "[&_pre_code.hljs]:bg-transparent [&_pre_code.hljs]:p-0",
        "prose-a:text-accent-cyan prose-a:decoration-accent-cyan/40 hover:prose-a:decoration-accent-cyan",
        "prose-strong:text-white prose-code:text-fuchsia-300",
        "prose-code:before:content-none prose-code:after:content-none",
        "prose-pre:border prose-pre:border-white/10 prose-pre:bg-base-900",
        "prose-img:rounded-2xl prose-img:border prose-img:border-white/10",
        "prose-blockquote:border-l-accent-violet prose-blockquote:text-slate-300",
        "prose-hr:border-white/10",
        className
      )}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[
          rehypeSlug,
          [rehypeAutolinkHeadings, { behavior: "wrap" }],
          [rehypeHighlight, { detect: false }],
        ]}
        components={components}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
