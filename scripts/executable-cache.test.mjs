import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { verifyExecutable } from './dsa/executable-cache.mjs';

test('only matching successful executable results can be reused', async () => {
  const cache = await mkdtemp(path.join(tmpdir(), 'dsa-executable-cache-'));
  try {
    let executions = 0;
    const config = {
      cache,
      fingerprint: 'toolchain-and-harness',
      program: { language: 'cpp', source: 'int main() {}', flags: ['-std=c++17'], timeout: 30000 },
      execute: async () => {
        executions++;
      },
    };
    assert.equal(await verifyExecutable(config), 'executed');
    assert.equal(await verifyExecutable(config), 'cached');
    assert.equal(executions, 1);
    const [record] = await readdir(cache);
    await writeFile(path.join(cache, record), 'corrupt');
    assert.equal(await verifyExecutable(config), 'executed');
    assert.equal(await verifyExecutable({ ...config, refresh: true }), 'executed');
    assert.equal(await verifyExecutable({ ...config, fingerprint: 'new-toolchain' }), 'executed');
    assert.equal(await verifyExecutable({ ...config, fingerprint: '' }), 'executed');
    assert.equal(await verifyExecutable({ ...config, cache: null }), 'executed');
    for (const change of [
      { source: 'int main() { return 1; }' },
      { flags: ['-std=c++20'] },
      { timeout: 1000 },
      { language: 'python' },
    ]) {
      assert.equal(
        await verifyExecutable({ ...config, program: { ...config.program, ...change } }),
        'executed',
      );
    }
    const failed = { ...config, program: { ...config.program, source: 'failed assertion' } };
    await assert.rejects(
      verifyExecutable({
        ...failed,
        execute: async () => {
          throw new Error('failure');
        },
      }),
      /failure/,
    );
    assert.equal(await verifyExecutable(failed), 'executed');
    assert.equal(await verifyExecutable(failed), 'cached');
  } finally {
    await rm(cache, { recursive: true, force: true });
  }
});
