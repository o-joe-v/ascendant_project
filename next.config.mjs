import fs from 'node:fs';

if (fs.existsSync('.env.dev') && typeof process.loadEnvFile === 'function') {
  try {
    process.loadEnvFile('.env.dev');
  } catch {
    // Ignore malformed .env.dev
  }
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
};

export default nextConfig;
