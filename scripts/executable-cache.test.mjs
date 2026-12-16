import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { executableContent } from './dsa/publish-scope.mjs';
import { programKey } from './dsa/executable-cache.mjs';

test('executable keys change with program, harness, flags, timeout and toolchain', () => {
  const key = programKey('cpp', 'source', ['-O2'], 30000, ['compiler']);
  assert.equal(key, programKey('cpp', 'source', ['-O2'], 30000, ['compiler']));
  assert.notEqual(key, programKey('cpp', 'source changed', ['-O2'], 30000, ['compiler']));
  assert.notEqual(key, programKey('cpp', 'source', ['-O0'], 30000, ['compiler']));
  assert.notEqual(key, programKey('cpp', 'source', ['-O2'], 5000, ['compiler']));
  assert.notEqual(key, programKey('cpp', 'source', ['-O2'], 30000, ['new compiler']));
  assert.notEqual(key, programKey('python', 'source', ['-O2'], 30000, ['compiler']));
});

test('prose edits preserve executable fingerprints but code edits do not', () => {
  const source = 'Introduction\n~~~cpp\nint main() {}\n~~~\n';
  assert.deepEqual(
    executableContent(source),
    executableContent(source.replace('Introduction', 'Prose')),
  );
  assert.notDeepEqual(
    executableContent(source),
    executableContent(source.replace('main', 'other')),
  );
});

test('successful records are reused, changed programs run, and full mode bypasses reuse', async () => {
  const directory = await mkdtemp(path.join(tmpdir(), 'dsa-exec-cache-test-'));
  try {
    const cache = path.join(directory, 'cache');
    const filename = path.join(directory, 'example.py');
    const helper = new URL('./dsa/executable-cache.mjs', import.meta.url).href;
    const invocation = 'import { verifyProgram } from ' + JSON.stringify(helper) + ';';
    const program = invocation + 'await verifyProgram("python", process.argv[1]);';
    const run = (full = '0') =>
      execFileSync(process.execPath, ['--input-type=module', '-e', program, filename], {
        encoding: 'utf8',
        env: { ...process.env, DSA_EXECUTABLE_CACHE: cache, DSA_EXECUTABLE_FULL: full },
      });

    await writeFile(filename, 'assert 2 + 2 == 4\n');
    assert.match(run(), /Executable verified: python/);
    const [record] = await readdir(cache);
    assert.equal(await readFile(path.join(cache, record), 'utf8'), record);

    assert.match(run(), /Executable cache hit: python/);
    assert.deepEqual(await readdir(cache), [record]);
    assert.match(run('1'), /Executable verified: python/);

    await writeFile(filename, 'assert 2 + 3 == 5\n');
    assert.match(run(), /Executable verified: python/);
    assert.equal((await readdir(cache)).length, 2);

    await writeFile(filename, 'assert False\n');
    const failed = spawnSync(process.execPath, ['--input-type=module', '-e', program, filename], {
      encoding: 'utf8',
      env: { ...process.env, DSA_EXECUTABLE_CACHE: cache, DSA_EXECUTABLE_FULL: '0' },
    });
    assert.equal(failed.status, 1);
    assert.equal((await readdir(cache)).length, 2);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
