import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const fixture = fileURLToPath(new URL('../browser-tests/fixtures/blog/', import.meta.url));
const npm = process.env.npm_execpath;

if (!npm) throw new Error('Run this script with npm run build:ci.');

const result = spawnSync(process.execPath, [npm, 'run', 'build'], {
  cwd: root,
  stdio: 'inherit',
  env: {
    ...process.env,
    BUILD_PATH: 'build-ci',
    CMS_BLOG_SOURCE: fixture,
    VITE_CMS_BASE_URL: '/__fixture_cms',
    VITE_LASTFM_API_KEY: '',
    VITE_TMDB_API_KEY: '',
  },
});

if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
