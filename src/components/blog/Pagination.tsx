import Link from "next/link";
import { FiArrowLeft, FiArrowRight } from "react-icons/fi";

/** Builds the URL for a listing page: page 1 is the bare base path. */
export function pageHref(basePath: string, page: number) {
  return page <= 1 ? basePath : `${basePath}/page/${page}`;
}

export default function Pagination({
  basePath,
  page,
  totalPages,
}: {
  basePath: string;
  page: number;
  totalPages: number;
}) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1
  );

  const linkCls =
    "flex h-10 min-w-10 items-center justify-center gap-2 rounded-xl border border-white/10 px-3 text-sm text-slate-300 transition hover:border-accent-violet/50 hover:text-white";

  return (
    <nav aria-label="Pagination" className="mt-14 flex flex-wrap items-center justify-center gap-2">
      {page > 1 && (
        <Link href={pageHref(basePath, page - 1)} rel="prev" className={linkCls}>
          <FiArrowLeft /> Newer
        </Link>
      )}
      {pages.map((p, i) => (
        <span key={p} className="flex items-center gap-2">
          {i > 0 && p - pages[i - 1] > 1 && <span className="text-slate-600">…</span>}
          {p === page ? (
            <span
              aria-current="page"
              className="flex h-10 min-w-10 items-center justify-center rounded-xl bg-gradient-to-r from-accent-violet to-accent-cyan px-3 text-sm font-semibold text-white"
            >
              {p}
            </span>
          ) : (
            <Link href={pageHref(basePath, p)} className={linkCls}>
              {p}
            </Link>
          )}
        </span>
      ))}
      {page < totalPages && (
        <Link href={pageHref(basePath, page + 1)} rel="next" className={linkCls}>
          Older <FiArrowRight />
        </Link>
      )}
    </nav>
  );
}
