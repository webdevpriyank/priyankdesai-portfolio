import path from "path";

// Where locally stored uploads live when Vercel Blob isn't configured.
// On Hostinger set UPLOAD_DIR to a folder OUTSIDE the app directory (e.g.
// /home/<user>/portfolio-uploads) so files survive git redeploys. Files are
// served by src/app/uploads/[...path]/route.ts at /uploads/<name>.
export function uploadDir(): string {
  return path.resolve(process.env.UPLOAD_DIR || path.join(process.cwd(), "uploads"));
}

/** Allowed upload types; the extension is derived from the MIME type, never the filename. */
export const IMAGE_TYPES: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
  "image/svg+xml": "svg",
};

export const EXTENSION_TYPES: Record<string, string> = Object.fromEntries(
  Object.entries(IMAGE_TYPES).map(([mime, ext]) => [ext, mime])
);
EXTENSION_TYPES.jpeg = "image/jpeg";

/** Only plain generated names like 1734412345-ab12cd.png are ever served. */
export const SAFE_UPLOAD_NAME = /^[A-Za-z0-9][A-Za-z0-9._-]{0,200}$/;
