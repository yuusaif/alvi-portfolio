import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The development badge would sit over the animated promenade.
  devIndicators: false,
  async headers() {
    return [{
      source: "/afterglow/:path*",
      headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
    }];
  },
};

export default nextConfig;
