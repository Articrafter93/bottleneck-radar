import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: [
    // React-PDF uses Node.js canvas/fontkit natives — must not be bundled
    "@react-pdf/renderer",
    "canvas",
  ],
};

export default nextConfig;
