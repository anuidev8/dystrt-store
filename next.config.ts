import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: { root: __dirname },
  // COMING_SOON=1 at build time sends every page to the coming soon page.
  redirects: async () => process.env.COMING_SOON === "1" ? [{ source: "/:path((?!coming-soon|_next|favicon).*)", destination: "/coming-soon", permanent: false }] : [],
  images: { remotePatterns: [{ protocol: "https", hostname: "cdn.shopify.com" }] },
};

export default nextConfig;
