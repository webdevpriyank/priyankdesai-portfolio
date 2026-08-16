/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    outputFileTracingIncludes: {
      "/": ["./prisma/dev.db"],
    },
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
