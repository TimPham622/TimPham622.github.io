import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, writeFile, mkdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { buildGuide, renderMarkdown, heapDiagram } from './build-dsa.mjs';

test('renders mathematics, headings, numbered callouts, safe HTML and highlighted code', () => {
  const source = [
    '## A. Heap', '', 'A parent at $i$ has child $2i+1$.', '',
    '$$', 'x^2', '$$', '', '::: example First', '', 'A worked solution.', '', ':::', '',
    '::: example Second', '', 'Another worked solution.', '', ':::', '',
    '~~~cpp', 'int n = 1;', '~~~', '', '<script>alert(1)</script>', '',
    '[bad](javascript:alert(1))'
  ].join('\n');
  const { html, headings } = renderMarkdown(source);
  assert.match(html, /katex/);
  assert.match(html, /katex-display/);
  assert.match(html, /Example 1 — First/);
  assert.match(html, /Example 2 — Second/);
  assert.match(html, /hljs-/);
  assert.match(html, /line-numbers/);
  assert.doesNotMatch(html, /<script|href="javascript:/);
  assert.equal(headings[0].id, 'a-heap');
});

test('heap diagrams describe values and reject invalid indices', () => {
  assert.match(heapDiagram({ values: [4, 2, 1], highlight: [0], caption: 'Example' }), /role="img"/);
  assert.throws(() => heapDiagram({ values: [4], highlight: [1] }), /Invalid heap diagram/);
});

test('builds static routes and discovers a new Markdown lesson without routing changes', async () => {
  const temp = await mkdtemp(path.join(tmpdir(), 'dsa-guide-'));
  try {
    const source = path.join(temp, 'content'), site = path.join(temp, 'site');
    await mkdir(path.join(source, 'Heaps'), { recursive: true });
    await writeFile(path.join(source, 'index.md'), '---\ntitle: DSA Guide\n---\n');
    await writeFile(path.join(source, 'Heaps/index.md'), '---\ntitle: Heaps\ngroup: Data structures\n---\n');
    await writeFile(path.join(source, 'Heaps/Construction.md'), '---\ntitle: Construction\norder: 1\n---\n## A. Build\n\n$O(n)$\n');
    await writeFile(path.join(source, 'Heaps/Insertion.md'), '---\ntitle: Insertion\norder: 2\n---\n## A. Insert\n');
    await buildGuide({ source, site });
    const page = await readFile(path.join(site, 'DSA-Guide/Heaps/Construction/index.html'), 'utf8');
    const chapter = await readFile(path.join(site, 'DSA-Guide/Heaps/index.html'), 'utf8');
    assert.match(page, /id="a-build"/);
    assert.match(page, /katex/);
    assert.match(page, /\/DSA-Guide\/Heaps\/Insertion\//);
    assert.match(chapter, /\/DSA-Guide\/Heaps\/Construction\//);
    assert.match(chapter, /\/DSA-Guide\/Heaps\/Insertion\//);
    assert.doesNotMatch(page, /<script/);
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
});

test('builds the actual heap chapter and all lesson diagrams', async () => {
  const temp = await mkdtemp(path.join(tmpdir(), 'dsa-content-'));
  try {
    await buildGuide({ site: temp });
    const html = await readFile(path.join(temp, 'DSA-Guide/Heaps/Construction/index.html'), 'utf8');
    assert.match(html, /Step 5/);
    assert.match(html, /Example 3 — Bottom-up heap construction/);
    assert.match(html, /katex-display/);
    assert.match(html, /<svg/);
    assert.match(html, /C\+\+ implementation/);
    assert.match(html, /Python implementation/);
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
});
