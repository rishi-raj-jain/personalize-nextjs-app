// File: next.config.ts

import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "bunny.net",
        pathname: "/static/**",
      },
    ],
  },
};

export default nextConfig;
