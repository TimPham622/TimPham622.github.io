import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  compileCachedDiagram,
  configuredDiagramCache,
  readCachedDiagram,
} from './dsa/diagram-cache.mjs';
import { diagramId } from './dsa/tikz.mjs';
import { buildGuide, countMissingDiagrams } from './build-dsa.mjs';
import { isMarkdownOnly, publicationMode, unchangedExecutables } from './dsa/publish-scope.mjs';
import { validateGuide } from './dsa/validate-guide.mjs';

test('full guide builds share a repository-local cache with explicit overrides', () => {
  const expected = fileURLToPath(new URL('../.cache/dsa-diagrams', import.meta.url));
  assert.equal(configuredDiagramCache({}), expected);
  assert.equal(configuredDiagramCache({ DSA_DIAGRAM_CACHE: '' }), expected);
  assert.equal(
    configuredDiagramCache({ DSA_DIAGRAM_CACHE: 'custom-cache' }),
    path.resolve('custom-cache'),
  );
  assert.equal(configuredDiagramCache({ DSA_DIAGRAM_CACHE: 'off' }), null);
});

test('only pure lesson Markdown changes qualify for the fast route', () => {
  assert.equal(isMarkdownOnly(['dsa/content/Trees/index.md']), true);
  assert.equal(isMarkdownOnly(['dsa/content/index.md', 'dsa/content/new lesson.md']), true);
  for (const file of [
    'dsa/guide.css',
    'scripts/build-dsa.mjs',
    'package-lock.json',
    '.github/workflows/dsa-guide.yml',
    'src/App.tsx',
    'dsa/content/diagram.svg',
    'dsa/README.md',
  ])
    assert.equal(isMarkdownOnly(['dsa/content/index.md', file]), false, file);
  assert.equal(isMarkdownOnly([]), false);
});

test('fast publishing requires unchanged executable fences and readable revisions', () => {
  const cpp = '~~~cpp\nint main() {}\n~~~\n';
  const python = '```py\nassert True\n```\n';
  const source = 'Before\n' + cpp + python;
  assert.equal(unchangedExecutables(source, 'After\n' + cpp + python), true);
  assert.equal(unchangedExecutables(source, source.replace('True', 'False')), false);
  assert.equal(
    unchangedExecutables(source, source.replace('int main() {}', 'int main() { }')),
    false,
  );
  assert.equal(unchangedExecutables(source, source + cpp), false);
  assert.equal(unchangedExecutables(source, 'Before\n' + cpp), false);
  assert.equal(unchangedExecutables('~~~python\npass', '~~~python\npass'), false);
  const files = ['dsa/content/index.md'];
  const readSource = (ref) => (ref === 'old' ? source : 'After\n' + cpp + python);
  assert.equal(publicationMode(files, 'old', 'new', readSource), 'markdown');
  assert.equal(
    publicationMode(files, 'old', 'new', () => {
      throw new Error('missing');
    }),
    'full',
  );
  assert.equal(publicationMode(files, '', 'new', readSource), 'full');
});

test('cache reuses verified TeX and SVG, fails closed and recovers from corruption', async () => {
  const temp = await mkdtemp(path.join(tmpdir(), 'dsa-publish-cache-'));
  try {
    const cache = path.join(temp, 'cache');
    const source = '\\begin{tikzpicture}\\node {A};\\end{tikzpicture}';
    const id = diagramId(source);
    const first = path.join(temp, 'first');
    const second = path.join(temp, 'second');
    assert.equal(await compileCachedDiagram(source, first, cache), false);
    assert.equal(await compileCachedDiagram(source, second, cache, { cacheOnly: true }), true);
    for (const ext of ['.svg', '.tex']) {
      assert.equal(
        await readFile(path.join(first, id + ext), 'utf8'),
        await readFile(path.join(second, id + ext), 'utf8'),
      );
    }
    const file = path.join(cache, id + '.json');
    const record = JSON.parse(await readFile(file, 'utf8'));
    await writeFile(file, JSON.stringify({ ...record, svg: '<svg>corrupted</svg>' }));
    assert.equal(await readCachedDiagram(source, cache), null);
    await assert.rejects(
      compileCachedDiagram(source, second, cache, { cacheOnly: true }),
      /Missing or invalid cached/,
    );
    assert.equal(await compileCachedDiagram(source, second, cache), false);
    assert.ok(await readCachedDiagram(source, cache));
    assert.equal(await readCachedDiagram(source.replace('{A}', '{B}'), cache), null);
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
});

test('warm builds discover changed lessons and remove obsolete pages and diagrams', async () => {
  const temp = await mkdtemp(path.join(tmpdir(), 'dsa-publish-guide-'));
  try {
    const source = path.join(temp, 'content');
    const site = path.join(temp, 'site');
    const cache = path.join(temp, 'cache');
    await mkdir(source);
    const root = path.join(source, 'index.md');
    const lesson = path.join(source, 'Lesson.md');
    await writeFile(root, '---\ntitle: Guide\n---\n[Lesson](Lesson/)\n');
    await writeFile(
      lesson,
      '---\ntitle: Lesson\n---\n~~~tikz A node\n\\begin{tikzpicture}\\node {A};\\end{tikzpicture}\n~~~\n',
    );
    assert.equal(await countMissingDiagrams(source, cache), 1);
    await buildGuide({ source, site, cache });
    assert.equal(await countMissingDiagrams(source, cache), 0);
    const output = path.join(site, 'DSA-Guide');
    assert.equal(await validateGuide(output), 2);
    await buildGuide({ source, site, cache, cacheOnly: true });
    await rm(lesson);
    await writeFile(root, '---\ntitle: Guide\n---\n## New section\n');
    await buildGuide({ source, site, cache, cacheOnly: true });
    assert.equal(await validateGuide(output), 1);
    await assert.rejects(readFile(path.join(output, 'Lesson/index.html')), { code: 'ENOENT' });
    const id = diagramId('\\begin{tikzpicture}\\node {A};\\end{tikzpicture}');
    await assert.rejects(readFile(path.join(output, 'assets/diagrams', id + '.svg')), {
      code: 'ENOENT',
    });
    await writeFile(root, '---\ntitle: Guide\n---\n[Broken](Missing/)\n');
    await buildGuide({ source, site, cache, cacheOnly: true });
    await assert.rejects(validateGuide(output), /missing file/);
    await writeFile(root, '---\ntitle: Guide\n---\n[Broken](#missing)\n');
    await buildGuide({ source, site, cache, cacheOnly: true });
    await assert.rejects(validateGuide(output), /missing fragment/);
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
});
