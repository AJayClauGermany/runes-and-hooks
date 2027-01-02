import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // The workspace packages ship their TypeScript source.
  transpilePackages: ['@repo/exercises', '@repo/react'],
  experimental: { reactCompiler: true },
  webpack: (config, { webpack }) => {
    // A module's id is a number made from its path, and it can be 0. Next.js 15.5 takes a 0 for no id, and
    // the build stops at "Could not find the module in the React Client Manifest". A hash is never 0.
    config.optimization.moduleIds = false;
    config.plugins.push(new webpack.ids.HashedModuleIdsPlugin());
    return config;
  },
};

export default nextConfig;
