import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { deploymentEnvironment, reuseGuide, verifyDeployment } from './predeploy.mjs';

test('deployment verifies every stage and keeps fixture and production work ordered', async () => {
  const events = [];
  const run = async (name, args = []) => {
    events.push(name);
    if (name === 'lint') assert.deepEqual(args, ['--max-warnings=0']);
    if (name === 'build:ci') {
      for (const required of ['format:check', 'lint', 'typecheck', 'test:ci']) {
        assert.ok(events.includes(required));
      }
    }
    if (name === 'test:browser') assert.ok(events.includes('build:ci'));
  };
  await verifyDeployment(run, async () => {
    assert.ok(events.includes('build:ci'));
    events.push('production');
  });
  assert.deepEqual(events.sort(), [
    'build:ci',
    'format:check',
    'lint',
    'production',
    'test:browser',
    'test:ci',
    'typecheck',
  ]);
});

test('failed verification prevents later stages; browser failure blocks deployment', async () => {
  for (const failure of ['format:check', 'test:ci', 'build:ci', 'test:browser']) {
    const events = [];
    await assert.rejects(
      verifyDeployment(
        async (name) => {
          events.push(name);
          if (name === failure) throw new Error(failure);
        },
        async () => {
          events.push('production');
        },
      ),
    );
    if (failure !== 'test:browser') assert.ok(!events.includes('production'));
    if (failure !== 'test:browser' && failure !== 'build:ci') {
      assert.ok(!events.includes('build:ci'));
    }
  }
  await assert.rejects(
    verifyDeployment(
      async () => {},
      async () => {
        throw new Error('production failed');
      },
    ),
  );
});

test('only the fresh guide is copied, never fixture portfolio or blog content', async () => {
  const directory = await mkdtemp(path.join(tmpdir(), 'deploy-copy-'));
  try {
    const fixture = path.join(directory, 'fixture');
    const production = path.join(directory, 'production');
    for (const site of [fixture, production]) {
      await mkdir(path.join(site, 'DSA-Guide'), { recursive: true });
      await mkdir(path.join(site, 'blog'), { recursive: true });
      await writeFile(path.join(site, 'index.html'), site);
      await writeFile(path.join(site, 'blog/index.html'), site);
    }
    await writeFile(path.join(fixture, 'DSA-Guide/index.html'), 'guide');
    await writeFile(path.join(fixture, 'DSA-Guide/sitemap.xml'), 'sitemap');
    await writeFile(path.join(production, 'DSA-Guide/obsolete.html'), 'old');
    await reuseGuide(fixture, production);
    assert.equal(await readFile(path.join(production, 'DSA-Guide/index.html'), 'utf8'), 'guide');
    assert.equal(await readFile(path.join(production, 'DSA-Guide/sitemap.xml'), 'utf8'), 'sitemap');
    assert.equal(await readFile(path.join(production, 'index.html'), 'utf8'), production);
    assert.equal(await readFile(path.join(production, 'blog/index.html'), 'utf8'), production);
    const obsolete = path.join(production, 'DSA-Guide/obsolete.html');
    await assert.rejects(readFile(obsolete), { code: 'ENOENT' });
    await rm(path.join(fixture, 'DSA-Guide/sitemap.xml'));
    await assert.rejects(reuseGuide(fixture, production));
    assert.equal(await readFile(path.join(production, 'DSA-Guide/index.html'), 'utf8'), 'guide');
    await assert.rejects(reuseGuide(production, production));
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test('deployment executable cache is stable, environment-aware and can be bypassed', async () => {
  const first = await deploymentEnvironment({ PATH: '/compiler' }, '/repo');
  const same = await deploymentEnvironment({ PATH: '/compiler' }, '/repo');
  const changed = await deploymentEnvironment({ PATH: '/other' }, '/repo');
  assert.equal(first.DSA_EXECUTABLE_CACHE, same.DSA_EXECUTABLE_CACHE);
  assert.notEqual(first.DSA_EXECUTABLE_CACHE, changed.DSA_EXECUTABLE_CACHE);
  assert.match(first.DSA_EXECUTABLE_CACHE, /dsa-deploy-executables/);
  const disabled = await deploymentEnvironment({ DSA_EXECUTABLE_CACHE: 'off' });
  const full = await deploymentEnvironment({ DSA_EXECUTABLE_FULL: '1' });
  assert.equal(disabled.DSA_EXECUTABLE_CACHE, '');
  assert.equal(full.DSA_EXECUTABLE_FULL, '1');
});
