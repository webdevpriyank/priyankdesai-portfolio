import { readFile } from "fs/promises";
import path from "path";
import { EXTENSION_TYPES, SAFE_UPLOAD_NAME, uploadDir } from "@/lib/uploads";

// Serves images saved by /api/admin/upload from UPLOAD_DIR. `next start` only
// serves files that were in /public at build time, so runtime uploads need
// this route. Files committed to /public/uploads still take precedence.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: { path: string[] } }) {
  const name = params.path.length === 1 ? params.path[0] : "";
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  const type = EXTENSION_TYPES[ext];
  if (!SAFE_UPLOAD_NAME.test(name) || name.includes("..") || !type) {
    return new Response("Not found", { status: 404 });
  }

  try {
    const data = await readFile(path.join(uploadDir(), name));
    return new Response(new Uint8Array(data), {
      headers: {
        "Content-Type": type,
        // Upload names are unique and never reused.
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
        // SVGs can carry scripts — render them inert.
        ...(ext === "svg"
          ? { "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox" }
          : {}),
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
