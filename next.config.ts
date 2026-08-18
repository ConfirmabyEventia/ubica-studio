import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: "/ubica/studio",
        destination: "/dashboard",
        permanent: false,
      },
      {
        source: "/ubica/studio/:path*",
        destination: "/:path*",
        permanent: false,
      },
    ];
  },

  async rewrites() {
    return [
      {
        source: "/login",
        destination: "/ubica/studio/login",
      },
      {
        source: "/dashboard",
        destination: "/ubica/studio",
      },
      {
        source: "/new",
        destination: "/ubica/studio/new",
      },
      {
        source: "/celebrations/:path*",
        destination: "/ubica/studio/celebrations/:path*",
      },
    ];
  },
};

export default nextConfig;