/** @type {import('next').NextConfig} */
const nextConfig = {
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
  // Exclude large WASM file from output tracing (for both webpack and turbopack)
  outputFileTracingExcludes: {
    '*': [
      '**/ort-wasm-simd-threaded.jsep*.wasm',
    ],
  },
};

module.exports = nextConfig;