import { spawnSync } from 'node:child_process';

const plan = JSON.parse(process.env.DSA_CHECK_PLAN || '{}');
if (!['guide', 'examples'].includes(plan.mode)) throw new Error('Invalid focused guide plan');

function run(file, names, overrides = {}) {
  const args = ['--test'];
  if (names.length) {
    const escaped = names.map((name) => name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    args.push('--test-name-pattern=' + escaped.join('|'));
  }
  args.push(file);
  const result = spawnSync(process.execPath, args, {
    stdio: 'inherit',
    env: { ...process.env, ...overrides },
  });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status || 1);
}

// Keep the actual-guide integration assertions and source notation audit.
// These reuse the compiled diagrams; no cold fixture compiler or browser is needed.
run(
  'scripts/build-dsa.test.mjs',
  [
    'builds the actual guide including foundational analysis and all lesson diagrams',
    'guide prose uses math and code delimiters for common notation',
    'guide implementations display no assertions while hidden tests are retained',
    ...plan.groups,
  ],
  { DSA_CHANGED_ROUTES: JSON.stringify(plan.routes) },
);
if (plan.systems.length) run('scripts/system-implementations.test.mjs', plan.systems);
if (plan.slugs.length)
  run('scripts/leetcode-solutions.test.mjs', [], {
    DSA_CHANGED_LEETCODE: JSON.stringify(plan.slugs),
  });
