import { execSync } from "child_process";

// Commit the build was made from, exposed by /api/health so you can confirm
// which deploy is live. Hosts that build without .git fall back to "unknown".
function buildCommit() {
  try {
    return execSync("git rev-parse --short HEAD", { stdio: ["ignore", "pipe", "ignore"] })
      .toString()
      .trim();
  } catch {
    return "unknown";
  }
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  env: {
    BUILD_COMMIT: buildCommit(),
    BUILD_TIME: new Date().toISOString(),
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**" },
      { protocol: "http", hostname: "**" },
    ],
  },
  eslint: {
    // Don't let lint warnings block production builds; run `npm run lint` separately.
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
