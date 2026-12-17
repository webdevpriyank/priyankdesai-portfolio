import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/health — reports whether the app can reach its database and which
// build is live. It never returns credentials: only the TYPE of a database
// failure and a few yes/no checks on how DATABASE_URL is written.

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type DbStatus =
  | "connected"
  | "env_missing"
  | "url_invalid"
  | "unreachable"
  | "auth_failed"
  | "database_missing"
  | "timeout"
  | "tables_missing"
  | "unknown_error";

function inspectUrl(raw: string | undefined) {
  if (!raw) return { set: false } as const;
  const checks = {
    set: true,
    hasQuotes: /^["']|["']$/.test(raw),
    // A raw "#" ends the URL early: everything after it is dropped as a fragment.
    hasRawHash: raw.includes("#"),
    hasWhitespace: /\s/.test(raw),
    parses: false,
    protocol: null as string | null,
    hostKind: null as "localhost" | "remote" | null,
    port: null as string | null,
    hasPassword: false,
    hasDatabaseName: false,
  };
  try {
    const url = new URL(raw.trim().replace(/^["']|["']$/g, ""));
    checks.parses = true;
    checks.protocol = url.protocol.replace(":", "");
    checks.hostKind = ["localhost", "127.0.0.1", "::1"].includes(url.hostname) ? "localhost" : "remote";
    checks.port = url.port || "3306 (default)";
    checks.hasPassword = url.password.length > 0;
    checks.hasDatabaseName = url.pathname.length > 1;
  } catch {
    /* parses stays false */
  }
  return checks;
}

function classify(err: unknown): { status: DbStatus; code: string | null } {
  const e = err as { errorCode?: string; code?: string; message?: string };
  const code = e?.errorCode ?? e?.code ?? null;
  const msg = String(e?.message ?? "");
  if (/Environment variable not found/i.test(msg)) return { status: "env_missing", code };
  if (code === "P1013" || /provided database string is invalid|must start with the protocol/i.test(msg)) {
    return { status: "url_invalid", code };
  }
  if (code === "P1000" || /Authentication failed|Access denied/i.test(msg)) return { status: "auth_failed", code };
  if (code === "P1001" || /Can't reach database server/i.test(msg)) return { status: "unreachable", code };
  if (code === "P1003" || /does not exist on the database server|Unknown database/i.test(msg)) return { status: "database_missing", code };
  if (code === "P1002" || code === "P1008" || /timed out/i.test(msg)) return { status: "timeout", code };
  if (code === "P2021" || /table .* does not exist/i.test(msg)) return { status: "tables_missing", code };
  return { status: "unknown_error", code };
}

const HINTS: Record<DbStatus, string> = {
  connected: "Database connection is working.",
  env_missing: "DATABASE_URL is not set for the running app. Add it in the hosting panel and redeploy.",
  url_invalid: "DATABASE_URL is not a valid mysql:// URL. Remove quotes/spaces and URL-encode special characters in the password.",
  unreachable: "The database host can't be reached. Check the host (try the remote MySQL hostname instead of localhost) and Remote MySQL access.",
  auth_failed: "The database rejected the username/password. Check the password and encode special characters (# -> %23, @ -> %40).",
  database_missing: "Connected, but the database name doesn't exist. Check the name after the last '/'.",
  timeout: "Connecting to the database timed out. Check the host and that Remote MySQL allows this server.",
  tables_missing: "Connected, but the tables are missing. Run `npm run db:deploy` against this database.",
  unknown_error: "Unexpected database error. Check the app's runtime logs.",
};

export async function GET() {
  const startedAt = Date.now();
  let db: { status: DbStatus; code: string | null };
  let posts: number | null = null;

  try {
    await prisma.$queryRaw`SELECT 1`;
    posts = await prisma.post.count({ where: { status: "PUBLISHED" } });
    db = { status: "connected", code: null };
  } catch (err) {
    db = classify(err);
  }

  const ok = db.status === "connected";
  return NextResponse.json(
    {
      ok,
      database: {
        ...db,
        hint: HINTS[db.status],
        latencyMs: Date.now() - startedAt,
        publishedPosts: posts,
      },
      databaseUrl: inspectUrl(process.env.DATABASE_URL),
      build: {
        commit: process.env.BUILD_COMMIT ?? "unknown",
        builtAt: process.env.BUILD_TIME ?? "unknown",
        node: process.version,
      },
    },
    { status: ok ? 200 : 503, headers: { "Cache-Control": "no-store" } }
  );
}
