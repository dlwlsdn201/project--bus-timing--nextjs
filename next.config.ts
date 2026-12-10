import type { NextConfig } from 'next';

const config: NextConfig = {
  // Keep the Human-led policy under project ownership during development.
  agentRules: false,
  experimental: { agentUpgrade: false },
  turbopack: { root: import.meta.dirname },
};

export default config;
