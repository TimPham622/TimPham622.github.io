import { test } from 'node:test';
import assert from 'node:assert/strict';
import { classifyChanges } from './dsa/publish-scope.mjs';

const page = (file, before, after) => ({ file: 'dsa/content/' + file, before, after });
const pair = '~~~cpp\nint main() {}\n~~~\n\n~~~python\npass\n~~~\n';
const edited = pair.replace('pass', 'print(1)');
const solution = (slug, code) =>
  '[Problem](https://leetcode.com/problems/' +
  slug +
  '/)\n\n::: solution Solution\n' +
  code +
  ':::\n';

test('documentation and guide edits use narrow routes; mixed source and unknown paths fail closed', () => {
  assert.equal(classifyChanges([{ file: 'AGENTS.md' }, { file: 'dsa/README.md' }]).mode, 'docs');
  assert.equal(
    classifyChanges([page('Trees/index.md', 'Old', 'New'), { file: 'dsa/AGENTS.md' }]).mode,
    'guide',
  );
  assert.equal(
    classifyChanges([page('Trees/index.md', 'Old', 'New'), { file: 'src/App.tsx' }]).mode,
    'full',
  );
  assert.equal(classifyChanges([{ file: 'public/README.md' }]).mode, 'full');
  assert.equal(classifyChanges([page('Trees/New.md', undefined, 'New')]).mode, 'full');
  assert.equal(classifyChanges([page('Trees/index.md', 'Old', undefined)]).mode, 'full');
  assert.equal(classifyChanges([]).mode, 'full');
});

test('render-only changes include mathematics, diagrams and pseudocode; unknown fences use full CI', () => {
  for (const kind of ['tikz A node', 'heap', 'array', 'context', 'pseudocode', 'output']) {
    const old = '~~~' + kind + '\nold\n~~~\n';
    assert.equal(
      classifyChanges([page('Trees/index.md', old, old.replace('old', 'new'))]).mode,
      'guide',
    );
  }
  assert.equal(classifyChanges([page('Trees/index.md', '$x$', '$y$')]).mode, 'guide');
  assert.equal(
    classifyChanges([page('Trees/index.md', '~~~visualiser\na\n~~~', '~~~visualiser\nb\n~~~')])
      .mode,
    'full',
  );
  assert.equal(
    classifyChanges([page('Trees/index.md', pair, '~~~cpp\nint main() {}')]).mode,
    'full',
  );
});

test('selects known executable groups and only changed problem slugs', () => {
  const old = solution('first', pair) + '\n' + solution('second', pair);
  const next = solution('first', edited) + '\n' + solution('second', pair);
  const plan = classifyChanges([
    page('Tries/Applications.md', old, next),
    page('Arrays/Advanced-Patterns.md', pair, edited),
    page('Systems-in-Practice/LRU-Cache.md', pair, edited),
  ]);
  assert.equal(plan.mode, 'examples');
  assert.deepEqual(plan.slugs, ['first']);
  assert.deepEqual(plan.routes, ['Arrays/Advanced-Patterns.md']);
  assert.deepEqual(plan.groups, ['six integrated chapter extensions execute in C++17 and Python']);
  assert.deepEqual(plan.systems, ['LRU cache examples run in C++17 and Python']);
  assert.equal(classifyChanges([page('Heaps/Construction.md', pair, edited)]).mode, 'full');
  assert.equal(classifyChanges([page('Arrays/Operations.md', pair, '')]).mode, 'full');
  assert.equal(
    classifyChanges([
      page('Tries/Applications.md', old, next.replace('problems/second/', 'problems/third/')),
    ]).mode,
    'full',
  );
});

test('hidden assertion changes select the executable gate', () => {
  const before = '~~~python\ndef f(): return 1\n~~~\n\n~~~python-test\nassert f() == 1\n~~~\n';
  const after = before.replace('== 1', '== 2');
  const plan = classifyChanges([page('Arrays/Patterns.md', before, after)]);
  assert.equal(plan.mode, 'examples');
  assert.deepEqual(plan.groups, ['array examples compile and run in C++17 and Python']);
  assert.equal(
    classifyChanges([page('Arrays/Patterns.md', before, after.replace('python-test', 'cpp-test'))])
      .mode,
    'full',
  );
});
