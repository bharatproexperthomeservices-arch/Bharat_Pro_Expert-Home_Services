import { spawnSync } from 'node:child_process';

const isVercelPreview = process.env.VERCEL === '1' && process.env.VERCEL_ENV === 'preview';
const npmExec = process.platform === 'win32' ? 'npx.cmd' : 'npx';

function run(args) {
  const result = spawnSync(npmExec, args, { stdio: 'inherit', env: process.env, shell: process.platform === 'win32' });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}

if (isVercelPreview) {
  // Preview builds validate the app without requiring Tina Cloud to authorize
  // every temporary PR branch. Production builds retain the authenticated Tina build.
  run(['tinacms', 'build', '--local', '--skip-cloud-checks']);
} else {
  run(['tinacms', 'build']);
}

const catalogueResult = spawnSync(process.execPath, ['scripts/generate-catalogue.js'], { stdio: 'inherit', env: process.env });
if (catalogueResult.error) throw catalogueResult.error;
if (catalogueResult.status !== 0) process.exit(catalogueResult.status ?? 1);

run(['vite', 'build']);
