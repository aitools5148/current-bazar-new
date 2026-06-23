import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "placehold.co" },
      { protocol: "http", hostname: "localhost", port: "5000" },
      { protocol: "http", hostname: "127.0.0.1", port: "5000" },
      { protocol: "https", hostname: "localhost", port: "5000" },
      { protocol: "https", hostname: "127.0.0.1", port: "5000" },
    ],
  },
  turbopack: {
    root: process.cwd(),
  },
};

export default nextConfig;
