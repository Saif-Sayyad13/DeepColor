import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: 'export',
  images: {
    unoptimized: true,
  },
  trailingSlash: true,
  typescript: {
    ignoreBuildErrors: true,
  },
  turbopack: {
    resolveAlias: {
      // Prevent Node.js-only modules from being bundled in browser
      'onnxruntime-node': false,
      sharp: false,
    },
  },
};

export default nextConfig;