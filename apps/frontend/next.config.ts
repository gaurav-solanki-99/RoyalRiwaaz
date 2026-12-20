import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['@wedding/ui', '@wedding/shared-types', '@wedding/shared-utils'],
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**.amazonaws.com',
      },
      {
        protocol: 'https',
        hostname: '**.cloudfront.net',
      },
    ],
  },
};

export default nextConfig;
