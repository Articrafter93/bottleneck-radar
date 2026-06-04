import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // React-PDF uses Node APIs — keep the submit route on Node runtime, not Edge
  experimental: {},
};

export default nextConfig;
