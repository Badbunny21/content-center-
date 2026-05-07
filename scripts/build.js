import { execSync } from 'child_process';

// Build frontend
execSync('vite build', { stdio: 'inherit' });

// Build backend
execSync(
  'esbuild api/boot.ts --platform=node --bundle --format=esm --outdir=dist --banner:js="import { createRequire } from \'module\';const require = createRequire(import.meta.url);"',
  { stdio: 'inherit' }
);
