import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

// Load env files in priority order (process.loadEnvFile does not overwrite existing vars)
for (const envFile of ['.env.local', '.env.dev', '.env.development', '.env']) {
  if (fs.existsSync(envFile) && typeof process.loadEnvFile === 'function') {
    try {
      process.loadEnvFile(envFile);
    } catch {
      // Ignore malformed env file
    }
  }
}

function resolvePortFromEnv() {
  const explicitPort = process.env.PORT?.trim();
  if (explicitPort && /^\d{2,5}$/.test(explicitPort)) {
    return explicitPort;
  }

  const rawSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!rawSiteUrl) return null;

  // Support bare port number (e.g. NEXT_PUBLIC_SITE_URL=3005)
  if (/^\d{2,5}$/.test(rawSiteUrl)) {
    return rawSiteUrl;
  }

  try {
    const withProtocol = /^https?:\/\//i.test(rawSiteUrl)
      ? rawSiteUrl
      : `http://${rawSiteUrl}`;
    const parsed = new URL(withProtocol);
    return parsed.port || null;
  } catch {
    return null;
  }
}

const [, , subcommand = 'dev', ...restArgs] = process.argv;
const hasExplicitPortArg = restArgs.some(
  (arg) => arg === '-p' || arg === '--port' || arg.startsWith('--port=')
);

const resolvedPort = !hasExplicitPortArg ? resolvePortFromEnv() : null;
const nextBin = path.resolve('node_modules', 'next', 'dist', 'bin', 'next');
const nextArgs = [
  nextBin,
  subcommand,
  ...(resolvedPort ? ['-p', resolvedPort] : []),
  ...restArgs,
];

const child = spawn(process.execPath, nextArgs, {
  stdio: 'inherit',
  env: process.env,
});

child.on('exit', (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
  } else {
    process.exit(code ?? 0);
  }
});
