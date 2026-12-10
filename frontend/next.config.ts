import type { NextConfig } from 'next';
import { existsSync } from 'node:fs';
import path from 'node:path';

// Load the single shared .env from the repo root (one level up from frontend/).
// Variables already set in the environment take precedence over the file.
const rootEnv = path.resolve(__dirname, '..', '.env');
if (existsSync(rootEnv)) {
  process.loadEnvFile(rootEnv);
}

const nextConfig: NextConfig = {
  // Hide the Next.js dev badge so it doesn't appear in demo recordings.
  devIndicators: false,
};

export default nextConfig;
