import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: { qualities: [85] },
  // Hostinger blocks connections inside its build server, which Turbopack needs by default. This works
  // on Node 22, not on 24.13.1 or newer: there Next.js goes back to the default by itself.
  experimental: { turbopackPluginRuntimeStrategy: "workerThreads" },
};

export default nextConfig;
