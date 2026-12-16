import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cp, readFile, rm, stat } from 'node:fs/promises';
import { release } from 'node:os';
import path from 'node:path';
import { performance } from 'node:perf_hooks';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));

// Wait for both lanes to finish, even on failure. Never proceed to publication
// with a failed or unfinished verification stage.
async function parallel(...tasks) {
  const results = await Promise.allSettled(tasks.map((task) => Promise.resolve().then(task)));
  const errors = results.filter((result) => result.status === 'rejected');
  if (errors.length) {
    const reasons = errors.map((result) => result.reason);
    throw new AggregateError(reasons, 'Deployment checks failed');
  }
}

export async function verifyDeployment(run, production) {
  await parallel(
    async () => {
      await run('format:check');
      await run('lint', ['--max-warnings=0']);
      await run('typecheck');
    },
    () => run('test:ci'),
  );
  // Let the tests populate the shared TikZ cache before building the fixture.
  await run('build:ci');
  await parallel(() => run('test:browser'), production);
}

// The guide generator depends on repository source and TeX, not the Vite/CMS
// fixture environment. Copy only its output from this deployment's fresh build.
export async function reuseGuide(fixture, production) {
  const source = path.join(fixture, 'DSA-Guide');
  const target = path.join(production, 'DSA-Guide');
  if (path.resolve(source) === path.resolve(target)) throw new Error('Guide paths must differ');
  for (const name of ['index.html', 'sitemap.xml']) {
    if (!(await stat(path.join(source, name))).isFile()) throw new Error('Incomplete guide build');
  }
  await rm(target, { recursive: true, force: true });
  await cp(source, target, { recursive: true });
}

// Use a separate local archive namespace. The program helper also keys each
// record on the complete program, flags, timeout and actual toolchain versions.
export async function deploymentEnvironment(env, directory = root) {
  const helper = await readFile(new URL('./dsa/executable-cache.mjs', import.meta.url));
  const relevant = new Set([
    'PATH',
    'SDKROOT',
    'DEVELOPER_DIR',
    'MACOSX_DEPLOYMENT_TARGET',
    'CPATH',
    'CPLUS_INCLUDE_PATH',
    'C_INCLUDE_PATH',
    'LIBRARY_PATH',
    'COMPILER_PATH',
    'GCC_EXEC_PREFIX',
    'LANG',
  ]);
  const environment = Object.keys(env)
    .filter((key) => relevant.has(key) || /^(?:LC_|PYTHON|DYLD_|LD_)/.test(key))
    .sort()
    .map((key) => [key, env[key]]);
  const namespace = createHash('sha256')
    .update(helper)
    .update(JSON.stringify([release(), environment]))
    .digest('hex');
  const defaultCache = path.join(directory, '.cache/dsa-deploy-executables', namespace);
  const cache = env.DSA_EXECUTABLE_CACHE;
  return { ...env, DSA_EXECUTABLE_CACHE: cache === 'off' ? '' : cache || defaultCache };
}

function command(args, env, label) {
  const started = performance.now();
  console.log('\n[deploy] ' + label);
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, args, { cwd: root, env, stdio: 'inherit' });
    child.once('error', reject);
    child.once('exit', (code, signal) => {
      const elapsed = ((performance.now() - started) / 1000).toFixed(2);
      console.log('[deploy] ' + label + ': ' + elapsed + 's');
      if (code === 0) resolve();
      else reject(new Error(label + ' failed (' + (signal || code) + ')'));
    });
  });
}

async function main() {
  const npm = process.env.npm_execpath;
  if (!npm) throw new Error('Run npm run deploy.');
  if (
    process.env.BUILD_PATH &&
    path.resolve(root, process.env.BUILD_PATH) !== path.join(root, 'build')
  ) {
    throw new Error('Deployment must use the build directory.');
  }
  const env = await deploymentEnvironment(process.env);
  const run = (name, args = [], overrides = {}) => {
    const cli = [npm, 'run', name, ...(args.length ? ['--', ...args] : [])];
    return command(cli, { ...env, ...overrides }, name);
  };
  const started = performance.now();
  await verifyDeployment(run, async () => {
    const production = path.join(root, 'build');
    await run('build:client', [], { BUILD_PATH: 'build' });
    await reuseGuide(path.join(root, 'build-ci'), production);
    const { validateGuide } = await import('./dsa/validate-guide.mjs');
    await validateGuide(path.join(production, 'DSA-Guide'));
    await command(
      [fileURLToPath(new URL('./sync-blog.mjs', import.meta.url))],
      { ...env, BUILD_PATH: 'build' },
      'production blog',
    );
  });
  const elapsed = ((performance.now() - started) / 1000).toFixed(2);
  console.log('[deploy] All verification and production build stages passed in ' + elapsed + 's');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await main();
}
