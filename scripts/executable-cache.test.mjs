import { test } from 'node:test';
import assert from 'node:assert/strict';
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
