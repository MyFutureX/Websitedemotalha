import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  devIndicators: false,
  // Keep `next dev` from generating repository instruction files.
  agentRules: false,
  experimental: { agentUpgrade: false },
  allowedDevOrigins: ['127.0.0.1'],
};

export default nextConfig;
