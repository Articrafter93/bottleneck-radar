import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: [
    // React-PDF uses Node.js canvas/fontkit natives — must not be bundled
    "@react-pdf/renderer",
    "canvas",
  ],
  // The submit route reads the bundled Source Serif 4 TTFs from public/fonts via
  // fs at runtime. Next's file tracing does not include static public/ assets in
  // the serverless function bundle by default, so register them explicitly or the
  // PDF render fails on Vercel with ENOENT.
  outputFileTracingIncludes: {
    "/api/submit": ["./public/fonts/**"],
  },
};

export default nextConfig;
