import { test } from 'node:test';
import { runInNewContext } from 'node:vm';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, writeFile, mkdir, rm, readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { buildGuide, renderMarkdown, guideHeader, assertSharedHeader } from './build-dsa.mjs';
import { contextMarkup, verifyPhoto } from './dsa/context.mjs';
import { configuredDiagramCache } from './dsa/diagram-cache.mjs';
import { heapTikz, rawTikz, diagramId, compileDiagram } from './dsa/tikz.mjs';

test('renders mathematics, headings, numbered callouts, safe HTML and highlighted code', () => {
  const source = [
    '## A. Heap',
    '',
    'A parent at $i$ has child $2i+1$.',
    '',
    '$$',
    'x^2',
    '$$',
    '',
    '::: example First',
    '',
    'A worked solution.',
    '',
    ':::',
    '',
    '::: example Second',
    '',
    'Another worked solution.',
    '',
    ':::',
    '',
    '~~~cpp',
    'int n = 1;',
    '~~~',
    '',
    '<script>alert(1)</script>',
    '',
    '[bad](javascript:alert(1))',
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

test('structured and raw diagrams produce TikZ sources, not handwritten SVG', () => {
  const diagram = heapTikz({ values: [4, 2, 1], highlight: [0], caption: 'Example' });
  assert.match(diagram.source, /\\begin\{tikzpicture\}/);
  assert.match(diagram.source, /dsa highlight/);
  assert.match(diagram.source, /\\draw\[dsa edge\] \(n0\) -- \(n2\)/);
  assert.match(diagram.alt, /4, 2, 1/);
  assert.doesNotMatch(diagram.source, /<svg/);
  assert.throws(() => heapTikz({ values: [4], highlight: [1] }), /Invalid heap diagram/);
  const raw = '\\begin{tikzpicture}\\node[dsa node] {A};\\end{tikzpicture}';
  const { html, diagrams } = renderMarkdown('~~~tikz Single node\n' + raw + '\n~~~');
  assert.match(html, /alt="Single node"/);
  assert.match(html, /assets\/diagrams\/[a-f0-9]+\.svg/);
  assert.equal(diagrams.get(diagramId(raw)), raw);
  assert.throws(() => rawTikz(raw, ''), /alt text/);
  assert.throws(() => renderMarkdown('![diagram](tree.svg)'), /TikZ/);
  assert.throws(() => renderMarkdown('<svg></svg>'), /TikZ/);
});

test('compiles a custom TikZ diagram with real TeX and PDF conversion', async () => {
  const temp = await mkdtemp(path.join(tmpdir(), 'dsa-tikz-test-'));
  try {
    const source = '\\begin{tikzpicture}\\node[dsa node] {A};\\end{tikzpicture}';
    const id = await compileDiagram(source, temp);
    assert.match(await readFile(path.join(temp, id + '.svg'), 'utf8'), /<svg\b/);
    assert.match(await readFile(path.join(temp, id + '.tex'), 'utf8'), /\\begin\{tikzpicture\}/);
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
});

test('builds static routes and discovers a new Markdown lesson without routing changes', async () => {
  const temp = await mkdtemp(path.join(tmpdir(), 'dsa-guide-'));
  try {
    const source = path.join(temp, 'content'),
      site = path.join(temp, 'site');
    await mkdir(path.join(source, 'Heaps'), { recursive: true });
    await writeFile(path.join(source, 'index.md'), '---\ntitle: DSA Guide\n---\n');
    await writeFile(
      path.join(source, 'Heaps/index.md'),
      '---\ntitle: Heaps\ngroup: Data structures\n---\n',
    );
    await writeFile(
      path.join(source, 'Heaps/Construction.md'),
      '---\ntitle: Construction\norder: 1\n---\nA short introduction.\n\n## A. Build\n\n$O(n)$\n',
    );
    await writeFile(
      path.join(source, 'Heaps/Insertion.md'),
      '---\ntitle: Insertion\norder: 2\n---\n## A. Insert\n',
    );
    const generated = await buildGuide({ source, site });
    for (const route of generated) {
      const html = await readFile(path.join(site, 'DSA-Guide', route.key, 'index.html'), 'utf8');
      assertSharedHeader(html, route.key);
      assert.ok(html.includes(guideHeader));
    }
    assert.equal(generated.length, 4);
    const page = await readFile(path.join(site, 'DSA-Guide/Heaps/Construction/index.html'), 'utf8');
    const chapter = await readFile(path.join(site, 'DSA-Guide/Heaps/index.html'), 'utf8');
    assert.match(page, /id="a-build"/);
    assert.match(page, /<details class="toc" open><summary>Contents /);
    assert.match(page, /<nav aria-label="On this page"><ol><li><a href="#a-build">A. Build<\/a>/);
    assert.ok(page.indexOf('A short introduction.') < page.indexOf('<details class="toc"'));
    assert.ok(page.indexOf('<details class="toc"') < page.indexOf('<h2 id="a-build"'));
    assert.equal((page.match(/A short introduction\./g) || []).length, 1);
    assert.doesNotMatch(chapter, /<details class="toc"/);
    const header = page.match(/<header class="guide-header">[\s\S]*?<\/header>/)[0];
    assert.match(header, /class="guide-brand" href="\/DSA-Guide\/">DSA Guide/);
    assert.match(header, /href="\/DSA-Guide\/">Contents/);
    assert.match(header, /href="https:\/\/github\.com\/TimPham622\/TimPham622\.github\.io">GitHub/);
    assert.match(header, /href="\/">Home/);
    assert.match(header, /class="header-toggle" aria-controls="guide-navigation"/);
    assert.ok(page.indexOf(header) < page.indexOf('<div class="shell">'));
    assert.doesNotMatch(page, /class="site-name"/);
    assert.match(chapter, /class="guide-header"/);
    const top = page.match(/<nav class="pager pager-top"[\s\S]*?<\/nav>/)[0];
    assert.match(top, /rel="prev" href="\/DSA-Guide\/Heaps\/"/);
    assert.match(top, /rel="next" href="\/DSA-Guide\/Heaps\/Insertion\/"/);
    assert.ok(page.indexOf(top) < page.indexOf('<h1>'));
    assert.match(chapter, /rel="next" href="\/DSA-Guide\/Heaps\/Construction\/"/);
    assert.match(page, /katex/);
    assert.match(page, /\/DSA-Guide\/Heaps\/Insertion\//);
    assert.match(chapter, /\/DSA-Guide\/Heaps\/Construction\//);
    assert.match(chapter, /\/DSA-Guide\/Heaps\/Insertion\//);
    assert.match(page, /<script defer src="\/DSA-Guide\/assets\/navigation.js"><\/script>/);
    assert.match(page, /aria-controls="guide-navigation" aria-expanded="true"/);
    assert.match(page, /<details open data-nav-key="chapter:Heaps">/);
    assert.match(page, /data-nav-key="group:Data structures"/);
    assert.match(
      await readFile(path.join(site, 'DSA-Guide/assets/navigation.js'), 'utf8'),
      /localStorage/,
    );
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
});

test('builds the actual guide including foundational analysis and all lesson diagrams', async () => {
  const temp = await mkdtemp(path.join(tmpdir(), 'dsa-content-'));
  try {
    // Share verified diagram outputs with the CLI builds; keep the rendered site isolated.
    const generated = await buildGuide({ site: temp, cache: configuredDiagramCache() });
    for (const route of generated) {
      const rendered = await readFile(
        path.join(temp, 'DSA-Guide', route.key, 'index.html'),
        'utf8',
      );
      assertSharedHeader(rendered, route.key);
      assert.ok(rendered.includes(guideHeader));
      assert.ok(
        rendered.includes('href="/DSA-Guide/assets/guide.css"'),
        'Every existing and future guide route must load the shared stylesheet',
      );
      const disclosures = [
        ...rendered.matchAll(
          /<details class="code-block" data-code-default="(open|closed)"( open)?><summary class="code-label">([^<]+)<\/summary>/g,
        ),
      ];
      assert.equal(disclosures.length, (rendered.match(/class="code-scroll"/g) || []).length);
      assert.equal(rendered.includes('class="code-controls"'), disclosures.length > 0);
      for (const [, state, openAttr, label] of disclosures) {
        const expected = label === 'Pseudocode' || label === 'Output';
        assert.equal(state, expected ? 'open' : 'closed');
        assert.equal(Boolean(openAttr), expected);
      }
    }
    const overview = await readFile(
      path.join(temp, 'DSA-Guide/Algorithm-Analysis/index.html'),
      'utf8',
    );
    const time = await readFile(
      path.join(temp, 'DSA-Guide/Algorithm-Analysis/Time-Complexity/index.html'),
      'utf8',
    );
    const space = await readFile(
      path.join(temp, 'DSA-Guide/Algorithm-Analysis/Space-Complexity/index.html'),
      'utf8',
    );
    const home = await readFile(path.join(temp, 'DSA-Guide/index.html'), 'utf8');
    assert.ok(
      home.indexOf('data-nav-key="group:Foundations"') <
        home.indexOf('data-nav-key="group:Data structures"'),
    );
    assert.match(overview, /rel="next" href="\/DSA-Guide\/Algorithm-Analysis\/Time-Complexity\/"/);
    assert.match(time, /rel="next" href="\/DSA-Guide\/Algorithm-Analysis\/Space-Complexity\/"/);
    assert.match(space, /rel="next" href="\/DSA-Guide\/Arrays\/"/);
    const arrayRoutes = ['', 'Operations', 'Patterns', 'Two-Dimensional', 'Advanced-Patterns'];
    const arrayPages = await Promise.all(
      arrayRoutes.map((key) =>
        readFile(path.join(temp, 'DSA-Guide/Arrays', key, 'index.html'), 'utf8'),
      ),
    );
    for (let i = 0; i < arrayPages.length; i++) {
      const next =
        i + 1 < arrayPages.length
          ? '/DSA-Guide/Arrays/' + arrayRoutes[i + 1] + '/'
          : '/DSA-Guide/Stacks-and-Queues/';
      assert.ok(arrayPages[i].includes('rel="next" href="' + next + '"'));
      assert.doesNotMatch(arrayPages[i], /leetcode\.com/);
      assert.match(arrayPages[i], /class="tikz-figure"/);
    }
    assert.match(arrayPages[1], /Length and capacity/);
    assert.match(arrayPages[2], /Two pointers/);
    assert.match(arrayPages[2], /Sliding windows/);
    assert.match(arrayPages[2], /Prefix sums/);
    assert.match(arrayPages[3], /Independent rows/);
    assert.match(arrayPages[3], /class="context-thumb"/);
    for (const phrase of [
      'Variable-size sliding windows',
      'Difference arrays',
      'Two-dimensional prefix sums',
    ])
      assert.ok(arrayPages[4].includes(phrase));
    for (const article of arrayPages.slice(1)) {
      assert.match(article, /data-code-default="open" open><summary class="code-label">Pseudocode/);
      assert.match(article, /data-code-default="closed"><summary class="code-label">C\+\+/);
      assert.match(article, /data-code-default="closed"><summary class="code-label">Python/);
    }
    assert.match(time, /Big Omega/);
    assert.match(time, /Big Theta/);
    assert.match(time, /Average: target exists once/);
    assert.match(space, /Total and auxiliary space/);
    assert.match(space, /call stack/);
    for (const article of [time, space]) {
      assert.match(article, /class="tikz-figure"/);
      assert.match(article, /class="code-label">Pseudocode</);
      assert.doesNotMatch(article, /class="code-label">(?:C\+\+|Python)</);
      assert.doesNotMatch(article, /leetcode\.com/);
      for (const [, id] of article.matchAll(
        /src="\/DSA-Guide\/assets\/diagrams\/([a-f0-9]+)\.svg"/g,
      )) {
        assert.match(
          await readFile(path.join(temp, 'DSA-Guide/assets/diagrams', id + '.svg'), 'utf8'),
          /<svg\b/,
        );
      }
    }
    const sq = await readFile(path.join(temp, 'DSA-Guide/Stacks-and-Queues/index.html'), 'utf8');
    assert.match(sq, /rel="prev" href="\/DSA-Guide\/Arrays\/Advanced-Patterns\/"/);
    assert.match(sq, /rel="next" href="\/DSA-Guide\/Stacks-and-Queues\/Monotonic-Structures\/"/);
    const recRoutes = ['', 'Understanding-Recursion', 'Call-Stack', 'Recursive-Algorithms'];
    const recPages = await Promise.all(
      recRoutes.map((key) =>
        readFile(path.join(temp, 'DSA-Guide/Recursion', key, 'index.html'), 'utf8'),
      ),
    );
    for (let i = 0; i < recPages.length; i++) {
      const page = recPages[i];
      assertSharedHeader(page, '/DSA-Guide/Recursion/');
      assert.match(page, /class="tikz-figure"/);
      assert.doesNotMatch(page, /data-dsa-visualiser=|assets\/visualisers\.js/);
      const next =
        i + 1 < recPages.length
          ? '/DSA-Guide/Recursion/' + recRoutes[i + 1] + '/'
          : '/DSA-Guide/Node-Based-Data-Structures/';
      assert.ok(page.includes('rel="next" href="' + next + '"'));
      if (i > 0) {
        assert.match(page, /data-code-default="open" open><summary class="code-label">Pseudocode/);
        assert.match(page, /data-code-default="closed"><summary class="code-label">C\+\+/);
        assert.match(page, /data-code-default="closed"><summary class="code-label">Python/);
      }
    }
    assert.match(
      recPages[0],
      /rel="prev" href="\/DSA-Guide\/Stacks-and-Queues\/Monotonic-Structures\/"/,
    );
    const mono = await readFile(
      path.join(temp, 'DSA-Guide/Stacks-and-Queues/Monotonic-Structures/index.html'),
      'utf8',
    );
    assertSharedHeader(mono, '/DSA-Guide/Stacks-and-Queues/Monotonic-Structures/');
    assert.match(mono, /rel="next" href="\/DSA-Guide\/Recursion\/"/);
    assert.match(mono, /rel="prev" href="\/DSA-Guide\/Stacks-and-Queues\/"/);
    assert.match(mono, /Sliding-window maximum/);
    assert.match(mono, /class="tikz-figure"/);
    assert.doesNotMatch(mono, /data-dsa-visualiser=|assets\/visualisers\.js/);
    assert.match(recPages[1], /Base and recursive cases/);
    assert.match(recPages[2], /Unwinding/);
    assert.match(recPages[2], /https:\/\/pythontutor\.com\/visualize\.html/);
    assert.match(recPages[3], /Repeated subproblems/);
    assert.equal((recPages[3].match(/<details class="worked-solution">/g) || []).length, 3);
    for (const slug of ['number-of-steps-to-reduce-a-number-to-zero', 'sqrtx', 'fibonacci-number'])
      assert.ok(recPages[3].includes('https://leetcode.com/problems/' + slug + '/'));
    const nodeBase = '/DSA-Guide/Node-Based-Data-Structures/';
    const nodeRoutes = [
      '',
      'Singly-Linked-Lists/',
      'Doubly-Linked-Lists/',
      'Fast-and-Slow-Pointers/',
    ];
    const nodePages = await Promise.all(
      nodeRoutes.map((key) => readFile(path.join(temp, nodeBase, key, 'index.html'), 'utf8')),
    );
    for (let i = 0; i < nodePages.length; ++i) {
      assertSharedHeader(nodePages[i], nodeBase + nodeRoutes[i]);
      assert.match(nodePages[i], /class="tikz-figure"/);
      const next =
        i + 1 < nodePages.length ? nodeBase + nodeRoutes[i + 1] : '/DSA-Guide/Hash-Tables/';
      assert.ok(nodePages[i].includes('rel="next" href="' + next + '"'));
    }
    assert.match(nodePages[1], /data-dsa-visualiser="singly-linked"/);
    assert.match(nodePages[2], /data-dsa-visualiser="doubly-linked"/);
    assert.match(nodePages[2], /class="context-thumb"/);
    assert.equal((nodePages[2].match(/<details class="worked-solution">/g) || []).length, 3);
    for (const slug of [
      'reverse-linked-list',
      'merge-two-sorted-lists',
      'middle-of-the-linked-list',
    ])
      assert.ok(nodePages[2].includes('https://leetcode.com/problems/' + slug + '/'));

    assert.match(sq, /Abstract data type/);
    assert.match(sq, /last in, first out/);
    assert.match(sq, /first in, first out/);
    assert.match(sq, /Double-ended queues/);
    assert.match(sq, /class="context-thumb"/);
    assert.match(sq, /class="tikz-figure"/);
    assert.deepEqual(
      [...sq.matchAll(/data-dsa-visualiser="([^"]+)"/g)].map((m) => m[1]),
      ['stack', 'queue', 'deque'],
    );
    assert.match(sq, /<script defer src="\/DSA-Guide\/assets\/visualisers\.js"><\/script>/);
    assert.doesNotMatch(home, /assets\/visualisers\.js/);
    assert.ok(sq.indexOf('id="b-stacks"') < sq.indexOf('data-dsa-visualiser="stack"'));
    assert.ok(sq.indexOf('data-dsa-visualiser="stack"') < sq.indexOf('id="c-queues"'));
    assert.ok(sq.indexOf('id="c-queues"') < sq.indexOf('data-dsa-visualiser="queue"'));
    assert.ok(sq.indexOf('data-dsa-visualiser="queue"') < sq.indexOf('id="d-double-ended-queues"'));
    assert.ok(sq.indexOf('id="d-double-ended-queues"') < sq.indexOf('data-dsa-visualiser="deque"'));
    assert.ok(
      sq.indexOf('data-dsa-visualiser="deque"') < sq.indexOf('id="e-storage-and-operation-costs"'),
    );
    assert.equal(
      await readFile(path.join(temp, 'DSA-Guide/assets/visualisers.js'), 'utf8'),
      await readFile(new URL('../dsa/visualisers.js', import.meta.url), 'utf8'),
    );
    assert.equal((sq.match(/<details class="worked-solution">/g) || []).length, 3);
    for (const slug of ['valid-parentheses', 'baseball-game', 'number-of-recent-calls']) {
      assert.ok(sq.includes('https://leetcode.com/problems/' + slug + '/'));
    }
    const hashRoutes = [
      '',
      'Understanding-Hash-Tables',
      'Collisions-and-Efficiency',
      'Implementation',
      'Interview-Applications',
    ];
    const hashPages = await Promise.all(
      hashRoutes.map((key) =>
        readFile(path.join(temp, 'DSA-Guide/Hash-Tables', key, 'index.html'), 'utf8'),
      ),
    );
    assert.match(
      hashPages[0],
      /rel="next" href="\/DSA-Guide\/Hash-Tables\/Understanding-Hash-Tables\/"/,
    );
    assert.match(hashPages[4], /rel="next" href="\/DSA-Guide\/Trees\/"/);
    const treeRoutes = [
      '',
      'Structure',
      'Traversal',
      'Binary-Search-Trees',
      'AVL-Trees',
      'Red-Black-Trees',
      'Applications',
    ];
    const treePages = await Promise.all(
      treeRoutes.map((key) =>
        readFile(path.join(temp, 'DSA-Guide/Trees', key, 'index.html'), 'utf8'),
      ),
    );
    for (let i = 0; i < treePages.length; i++) {
      const page = treePages[i];
      assertSharedHeader(page, '/DSA-Guide/Trees/');
      assert.match(page, /class="tikz-figure"/);
      assert.doesNotMatch(page, /data-dsa-visualiser=|assets\/visualisers\.js/);
      const next =
        i + 1 < treePages.length
          ? '/DSA-Guide/Trees/' + treeRoutes[i + 1] + '/'
          : '/DSA-Guide/Heaps/';
      assert.ok(page.includes('rel="next" href="' + next + '"'));
    }
    assert.match(treePages[1], /Depth and height/);
    assert.match(treePages[2], /Iterative depth-first search/);
    assert.match(treePages[2], /Breadth-first search/);
    assert.match(treePages[3], /https:\/\/visualgo\.net\/en\/bst/);
    assert.match(treePages[4], /https:\/\/visualgo\.net\/en\/avl/);
    assert.match(treePages[4], /Four cases/);
    assert.match(treePages[5], /left-leaning red-black tree/);
    assert.match(treePages[5], /Deletion/);
    assert.match(nodePages[3], /Finding the cycle entry/);
    assert.match(treePages[6], /class="context-thumb"/);
    assert.equal((treePages[6].match(/<details class="worked-solution">/g) || []).length, 5);
    for (const slug of [
      'binary-tree-inorder-traversal',
      'maximum-depth-of-binary-tree',
      'search-in-a-binary-search-tree',
      'balanced-binary-tree',
      'range-sum-of-bst',
    ])
      assert.ok(treePages[6].includes('https://leetcode.com/problems/' + slug + '/'));
    for (const article of treePages.slice(2)) {
      assert.match(article, /data-code-default="open" open><summary class="code-label">Pseudocode/);
      assert.match(article, /data-code-default="closed"><summary class="code-label">C\+\+/);
      assert.match(article, /data-code-default="closed"><summary class="code-label">Python/);
    }
    assert.match(hashPages[1], /A simple API/);
    assert.match(hashPages[1], /<summary class="code-label">Pseudocode/);
    assert.match(hashPages[2], /tombstone/);
    for (const [article, filename, creator, credit, licence] of [
      [hashPages[1], 'firefox-dns-cache.png', 'VulcanSphere', 'Screenshot:', 'MPL 2.0'],
      [hashPages[2], 'server-racks.jpg', 'CSIRO', 'Photo:', 'CC BY 3.0'],
      [arrayPages[3], 'gimp-editor.png', 'HeWhoE', 'Screenshot:', 'CC BY-SA 3.0'],
      [sq, 'laser-printer.jpg', 'Bidgee', 'Photo:', 'CC BY-SA 3.0 AU'],
      [sq, 'gimp-editor.png', 'HeWhoE', 'Screenshot:', 'CC BY-SA 3.0'],
      [nodePages[2], 'firefox-dns-cache.png', 'VulcanSphere', 'Screenshot:', 'MPL 2.0'],
      [
        treePages[1],
        'file-manager-tree.png',
        'Che (Czech Wikipedia)',
        'Screenshot:',
        'GPL-2.0-or-later',
      ],
      [treePages[6], 'server-racks.jpg', 'CSIRO', 'Photo:', 'CC BY 3.0'],
    ]) {
      assert.ok(article.includes('src="/DSA-Guide/assets/photos/' + filename + '"'));
      assert.ok(article.includes(creator));
      assert.ok(article.includes(credit));
      assert.ok(article.includes(licence));
      assert.match(article, /class="context-thumb"/);
      assert.match(article, /Original file, unmodified/);
      const bytes = await readFile(path.join(temp, 'DSA-Guide/assets/photos', filename));
      if (filename.endsWith('.png')) {
        assert.deepEqual([...bytes.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
      } else {
        assert.deepEqual([...bytes.subarray(0, 2)], [255, 216]);
      }
    }
    for (const article of [...hashPages, ...arrayPages, sq, ...nodePages, ...treePages]) {
      assert.doesNotMatch(
        article,
        /copyright-card-catalogue\.jpg|postal-sorting-tubs\.jpg|kansas-city-control-tower\.jpg/,
      );
    }
    assert.match(hashPages[3], /Standard library API at a glance/);
    assert.equal((hashPages[4].match(/<details class="worked-solution">/g) || []).length, 3);
    for (const article of hashPages) {
      assertSharedHeader(article, '/DSA-Guide/Hash-Tables/');
      for (const [, id] of article.matchAll(
        /src="\/DSA-Guide\/assets\/diagrams\/([a-f0-9]+)\.svg"/g,
      )) {
        assert.match(
          await readFile(path.join(temp, 'DSA-Guide/assets/diagrams', id + '.svg'), 'utf8'),
          /<svg\b/,
        );
      }
    }
    for (const article of hashPages.slice(1, 3)) {
      assert.doesNotMatch(article, /class="code-label">(?:C\+\+|Python)</);
    }
    const html = await readFile(path.join(temp, 'DSA-Guide/Heaps/Construction/index.html'), 'utf8');
    assert.match(html, /Step 5/);
    const pq = await readFile(
      path.join(temp, 'DSA-Guide/Heaps/Priority-Queues/index.html'),
      'utf8',
    );
    assert.match(pq, /Network simulations/);
    assert.match(html, /rel="next" href="\/DSA-Guide\/Heaps\/Priority-Queues\/"/);
    assert.equal((pq.match(/<details class="worked-solution">/g) || []).length, 3);
    assert.match(pq, /Last Stone Weight/);
    assert.match(pq, /Take Gifts From the Richest Pile/);
    assert.match(pq, /Kth Largest Element in a Stream/);
    assert.match(html, /class="code-label">Pseudocode</);
    assert.match(pq, /class="code-label">Pseudocode</);
    assert.ok(pq.indexOf('Application: scheduling named jobs') < pq.indexOf('C++ implementation'));
    assert.ok(pq.indexOf('C++ implementation') < pq.indexOf('Python implementation'));
    assert.match(
      home,
      /Start with <a href="\/DSA-Guide\/Algorithm-Analysis\/">Algorithm analysis<\/a>/,
    );

    assertSharedHeader(pq, '/DSA-Guide/Heaps/Priority-Queues/');
    const connections = await readFile(
      path.join(temp, 'DSA-Guide/Representing-Connections/index.html'),
      'utf8',
    );
    assertSharedHeader(connections, '/DSA-Guide/Representing-Connections/');
    assert.match(pq, /rel="next" href="\/DSA-Guide\/Tries\/"/);
    assert.match(
      connections,
      /rel="prev" href="\/DSA-Guide\/Non-Comparison-Sorting\/Applications\/"/,
    );
    assert.match(connections, /rel="next" href="\/DSA-Guide\/Graphs\/"/);
    assert.ok(home.includes('href="/DSA-Guide/Representing-Connections/"'));
    for (const section of [
      'b-edge-lists',
      'c-adjacency-matrices',
      'd-adjacency-lists',
      'e-direction-and-cost',
      'f-comparing-representations',
      'g-c-and-python',
    ]) {
      assert.ok(connections.includes('id="' + section + '"'), section);
    }
    assert.match(connections, /class="context-thumb"/);
    assert.match(connections, /home-router\.jpg/);
    assert.match(
      connections,
      /data-code-default="open" open><summary class="code-label">Pseudocode/,
    );
    assert.match(connections, /data-code-default="closed"><summary class="code-label">C\+\+/);
    assert.match(connections, /data-code-default="closed"><summary class="code-label">Python/);
    assert.doesNotMatch(connections, /leetcode\.com|data-dsa-visualiser=/);
    assert.ok((connections.match(/class="tikz-figure"/g) || []).length >= 6);
    for (const [, id] of connections.matchAll(
      /src="\/DSA-Guide\/assets\/diagrams\/([a-f0-9]+)\.svg"/g,
    )) {
      assert.match(
        await readFile(path.join(temp, 'DSA-Guide/assets/diagrams', id + '.svg'), 'utf8'),
        /<svg\b/,
      );
    }

    const expandedRoutes = [
      'Tries',
      'Tries/Applications',
      'Bit-Manipulation',
      'Searching',
      'Sorting-Fundamentals',
      'Efficient-Sorting',
      'Non-Comparison-Sorting',
      'Non-Comparison-Sorting/Applications',
      'Representing-Connections',
      'Graphs',
      'Graphs/Applications',
      'Greedy-Algorithms',
      'Greedy-Algorithms/Applications',
      'Shortest-Paths',
      'Shortest-Paths/Applications',
      'Disjoint-Set-Union',
      'Minimum-Spanning-Trees',
      'Minimum-Spanning-Trees/Applications',
      'Dynamic-Programming',
      'Dynamic-Programming/Applications',
      'Backtracking-and-Search',
      'Backtracking-and-Search/Applications',
      'Probabilistic-Data-Structures',
      'Computational-Complexity',
    ];
    for (let i = 0; i < expandedRoutes.length; i++) {
      const route = expandedRoutes[i];
      const article = await readFile(path.join(temp, 'DSA-Guide', route, 'index.html'), 'utf8');
      assertSharedHeader(article, '/DSA-Guide/' + route + '/');
      assert.match(article, /data-code-default="open" open><summary class="code-label">Pseudocode/);
      assert.match(article, /data-code-default="closed"><summary class="code-label">C\+\+/);
      assert.match(article, /data-code-default="closed"><summary class="code-label">Python/);
      assert.doesNotMatch(article, /data-dsa-visualiser=|assets\/visualisers\.js/);
      if (route.endsWith('/Applications')) {
        assert.equal((article.match(/<details class="worked-solution">/g) || []).length, 3, route);
        assert.equal(
          (article.match(/href="https:\/\/leetcode\.com\/problems\//g) || []).length,
          3,
          route,
        );
      } else {
        assert.match(article, /class="tikz-figure"/, route);
      }
      if (i + 1 < expandedRoutes.length)
        assert.ok(
          article.includes('rel="next" href="/DSA-Guide/' + expandedRoutes[i + 1] + '/"'),
          route,
        );
      if (i > 0)
        assert.ok(
          article.includes('rel="prev" href="/DSA-Guide/' + expandedRoutes[i - 1] + '/"'),
          route,
        );
      for (const [, id] of article.matchAll(
        /src="\/DSA-Guide\/assets\/diagrams\/([a-f0-9]+)\.svg"/g,
      )) {
        assert.match(
          await readFile(path.join(temp, 'DSA-Guide/assets/diagrams', id + '.svg'), 'utf8'),
          /<svg\b/,
        );
      }
    }
    // Contextual images remain local, unmodified and attributable.
    const reviewedMedia = JSON.parse(
      await readFile(new URL('../dsa/media/manifest.json', import.meta.url), 'utf8'),
    );
    const reviewedPlacements = [
      ['Sorting-Fundamentals', 'dolphin'],
      ['Tries', 'firefox-address'],
      ['Bit-Manipulation', 'permissions'],
      ['Recursion/Call-Stack', 'lldb'],
      ['Efficient-Sorting', 'hoare'],
      ['Stacks-and-Queues/Monotonic-Structures', 'wireshark'],
      ['Non-Comparison-Sorting', 'gimp'],
      ['Arrays/Advanced-Patterns', 'gimp'],
      ['Backtracking-and-Search', 'sudoku'],
      ['Backtracking-and-Search', 'route-planner'],
      ['Computational-Complexity', 'cook'],
    ];
    for (const [route, id] of reviewedPlacements) {
      const photo = reviewedMedia[id];
      const article = await readFile(path.join(temp, 'DSA-Guide', route, 'index.html'), 'utf8');
      assert.ok(article.includes('src="/DSA-Guide/assets/photos/' + photo.filename + '"'), route);
      assert.ok(article.includes('href="' + photo.source + '"'), route);
      assert.ok(article.includes('href="' + photo.licenseUrl + '"'), route);
      assert.ok(article.includes(photo.license), route);
      assert.ok(article.includes('Original file, unmodified.'), route);
      verifyPhoto(
        await readFile(path.join(temp, 'DSA-Guide/assets/photos', photo.filename)),
        photo,
      );
      assert.match(article, /class="tikz-figure"/, route);
    }
    const mathematicsConnections = [
      [
        'Algorithm-Analysis/Time-Complexity',
        'Exponential decay of candidate count',
        'Expected value',
      ],
      ['Arrays/Patterns', 'Four one-second speed intervals', 'Accumulated distance'],
      [
        'Arrays/Advanced-Patterns',
        'A temporary increase represented by two change markers',
        'discrete counterpart',
      ],
      ['Recursion/Understanding-Recursion', null, 'The inductive step'],
      [
        'Recursion/Call-Stack',
        'An outer calculation waits for two inner calculations',
        'composite function',
      ],
      [
        'Node-Based-Data-Structures/Fast-and-Slow-Pointers',
        'Relative motion on a loop',
        'relative-velocity',
      ],
      ['Trees/Structure', 'Success-failure experiment', 'probability experiment'],
      ['Heaps/Construction', 'Heap construction work by level', 'triangular stack'],
      ['Searching', 'An increasing function crosses a target', 'linear programming'],
      ['Representing-Connections', null, 'Two-step connections'],
      [
        'Graphs',
        'Breadth-first layers represent increasing numbers of connections',
        'critical path network',
      ],
      ['Shortest-Paths', 'Two routes reach the same destination', 'relaxation'],
      ['Disjoint-Set-Union', null, 'Doubling and depth'],
      ['Dynamic-Programming', 'The two cases for one knapsack state', 'linear programming'],
      ['Backtracking-and-Search', 'A direct displacement vector', 'A distance lower bound'],
      [
        'Probabilistic-Data-Structures',
        'The probability of at least r initial tails',
        'complementary probability',
      ],
    ];
    for (const [route, caption, phrase] of mathematicsConnections) {
      const article = await readFile(path.join(temp, 'DSA-Guide', route, 'index.html'), 'utf8');
      assert.ok(
        article.toLowerCase().includes(phrase.toLowerCase()),
        route + ': missing mathematical explanation',
      );
      if (caption) {
        assert.ok(
          article.includes('alt="' + caption),
          route + ': missing original TikZ illustration',
        );
        assert.match(article, /class="tikz-figure"/);
      }
    }
    assert.ok(generated.length >= 58);
    assert.match(home, /Grokking Algorithms/);
    assert.match(home, /General Mathematics/);
    assert.match(home, /Algorithms/);
    assert.match(home, /Advanced topics/);
    assert.match(html, /A faster way to build the heap/);
    assert.match(pq, /src="\/DSA-Guide\/assets\/photos\/home-router.jpg"/);
    assert.ok(
      (await readFile(path.join(temp, 'DSA-Guide/assets/photos/home-router.jpg'))).length > 0,
    );
    assert.ok(
      (await readFile(path.join(temp, 'DSA-Guide/assets/photos/edsger-dijkstra.jpg'))).length > 0,
    );
    assert.match(html, /Example 3 — Bottom-up construction/);
    assert.match(html, /katex-display/);
    assert.doesNotMatch(html, /<svg/);
    const images = [...html.matchAll(/src="\/DSA-Guide\/assets\/diagrams\/([a-f0-9]+)\.svg"/g)];
    assert.ok(images.length > 0);
    for (const [, id] of images) {
      assert.match(
        await readFile(path.join(temp, 'DSA-Guide/assets/diagrams', id + '.svg'), 'utf8'),
        /<svg\b/,
      );
    }
    assert.match(html, /C\+\+ implementation/);
    assert.match(html, /Python implementation/);
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
});

test('context photos use local assets, original captions and visible licence attribution', () => {
  const spec = {
    title: 'A connection',
    image: 'dijkstra',
    caption: 'A portrait.',
    paragraphs: ['An original explanation.'],
  };
  const { html, photos, diagrams } = renderMarkdown(
    '~~~context\n' + JSON.stringify(spec) + '\n~~~',
  );
  assert.match(html, /class="context-thumb"/);
  assert.match(html, /src="\/DSA-Guide\/assets\/photos\/edsger-dijkstra.jpg"/);
  assert.match(html, /Hamilton Richards/);
  assert.match(html, /CC BY-SA 3.0/);
  assert.match(html, /A portrait\./);
  assert.ok(photos.has('dijkstra'));
  assert.equal(diagrams.size, 0);
  assert.throws(
    () => contextMarkup({ ...spec, image: 'unknown' }, new Set(), '/DSA-Guide/'),
    /Unknown Commons/,
  );
  assert.throws(() => contextMarkup({ ...spec, caption: '' }, new Set(), '/DSA-Guide/'), /caption/);
  assert.throws(
    () => verifyPhoto(Buffer.from('not a JPEG'), { filename: 'test.jpg', sha1: 'invalid' }),
    /verification/,
  );
  assert.doesNotMatch(
    contextMarkup({ title: '<script>', paragraphs: ['<img>'] }, new Set(), '/DSA-Guide/'),
    /<script|<img/,
  );
});

test('shared header invariant rejects missing, duplicated and misplaced headers', () => {
  const shell = '<div class="shell"></div>';
  assert.doesNotThrow(() => assertSharedHeader(guideHeader + shell, '/DSA-Guide/'));
  assert.throws(
    () => assertSharedHeader(shell, '/DSA-Guide/New/'),
    /Missing, duplicated or misplaced/,
  );
  assert.throws(
    () => assertSharedHeader(guideHeader + guideHeader + shell, '/DSA-Guide/New/'),
    /Missing, duplicated or misplaced/,
  );
  assert.throws(
    () => assertSharedHeader(shell + guideHeader, '/DSA-Guide/New/'),
    /Missing, duplicated or misplaced/,
  );
});

test('worked solutions are closed by default and render math, code and diagrams', () => {
  const source = [
    '::: solution Show solution',
    '',
    'A result $x^2$.',
    '',
    '~~~cpp',
    'int x = 2;',
    '~~~',
    '',
    '~~~heap',
    '{"values":[2,1]}',
    '~~~',
    '',
    ':::',
  ].join('\n');
  const { html, diagrams } = renderMarkdown(source);
  assert.match(html, /<details class="worked-solution"><summary>Show solution<\/summary>/);
  assert.match(html, /katex/);
  assert.match(html, /hljs-/);
  assert.equal(diagrams.size, 1);
  assert.doesNotMatch(html, /<details[^>]*\bopen\b/);
});

test('hash table implementation snippets handle collisions, updates, deletion, negative keys and resizing', async () => {
  const temp = await mkdtemp(path.join(tmpdir(), 'dsa-hash-code-'));
  try {
    const source = await readFile(
      new URL('../dsa/content/Hash-Tables/Implementation.md', import.meta.url),
      'utf8',
    );
    const cpp = [...source.matchAll(/^~~~cpp\n([\s\S]*?)^~~~/gm)].map((m) => m[1]);
    const py = [...source.matchAll(/^~~~python\n([\s\S]*?)^~~~/gm)].map((m) => m[1]);
    assert.equal(cpp.length, 3);
    assert.equal(py.length, 3);
    for (const [i, name] of ['ChainedMap', 'ProbingMap'].entries()) {
      const check =
        '\n#include <unordered_map>\n#include <random>\n#include <limits>\nint main(){ ' +
        name +
        ' m; std::unordered_map<int,int> oracle; std::mt19937 rng(42); m.put(4,31); m.put(12,42); m.put(20,17); m.put(12,0); assert(m.size()==3 && m.get(12)==0); assert(m.remove(4) && m.get(20)==17 && !m.remove(4)); m.remove(12); m.remove(20); m.put(std::numeric_limits<int>::min(),0); assert(m.get(std::numeric_limits<int>::min())==0); m.remove(std::numeric_limits<int>::min()); for(int i=0;i<4000;++i){ int k=int(rng()%201)-100; int v=int(rng()%51)-25; switch(rng()%3){case 0: m.put(k,v); oracle[k]=v; break; case 1: assert(m.remove(k)==(oracle.erase(k)!=0)); break; default: {auto it=oracle.find(k); auto result=m.get(k); assert(result.has_value()==(it!=oracle.end())); if(result) assert(*result==it->second); break;}} assert(m.size()==oracle.size()); for(auto [k,v]:oracle) assert(m.contains(k) && m.get(k)==v); } }\n';
      const filename = path.join(temp, name + '.cpp'),
        binary = path.join(temp, name);
      await writeFile(filename, cpp[i] + check);
      execFileSync('g++', ['-std=c++17', '-Wall', '-Wextra', '-pedantic', filename, '-o', binary], {
        timeout: 30000,
      });
      execFileSync(binary, [], { timeout: 30000 });
      const pyCheck =
        '\nimport random\nm = ' +
        name +
        '()\nm.put(4,31)\nm.put(12,42)\nm.put(20,17)\nm.put(12,0)\nassert m.size()==3 and m.get(12)==0\nassert m.remove(4) and m.get(20)==17 and not m.remove(4)\nm.remove(12)\nm.remove(20)\nref = {}\nrng = random.Random(42)\nfor _ in range(4000):\n    k = rng.randrange(-100,101)\n    v = rng.randrange(-25,26)\n    op = rng.randrange(3)\n    if op == 0:\n        m.put(k,v)\n        ref[k]=v\n    elif op == 1:\n        assert m.remove(k)==(k in ref)\n        ref.pop(k,None)\n    else:\n        assert m.get(k)==ref.get(k)\n    assert m.size()==len(ref)\n    assert all(m.contains(k) and m.get(k)==v for k,v in ref.items())\n';
      const pyFile = path.join(temp, name + '.py');
      await writeFile(pyFile, py[i] + pyCheck);
      execFileSync('python3', [pyFile], { timeout: 30000 });
    }
    const stdFile = path.join(temp, 'standard.cpp'),
      stdBin = path.join(temp, 'standard');
    await writeFile(stdFile, cpp[2]);
    execFileSync('g++', ['-std=c++17', stdFile, '-o', stdBin], { timeout: 30000 });
    execFileSync(stdBin, [], { timeout: 30000 });
    await writeFile(path.join(temp, 'standard.py'), py[2]);
    execFileSync('python3', [path.join(temp, 'standard.py')], { timeout: 30000 });
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
});

test('every ordinary fenced code block is independently collapsible with mixed defaults', () => {
  const source = [
    '~~~pseudocode',
    'x ← 1',
    'x ← x + 1',
    '~~~',
    '',
    '~~~cpp',
    'int x = 1;',
    '~~~',
    '',
    '~~~python',
    'x = 1',
    '~~~',
    '',
    '~~~text',
    '1',
    '~~~',
    '',
    '~~~javascript',
    'const x = 1;',
    '~~~',
    '',
    '~~~heap',
    '{"values":[2,1]}',
    '~~~',
    '',
    '::: solution Show solution',
    '',
    '~~~pseudocode',
    'RETURN 1',
    '~~~',
    '',
    '~~~cpp',
    'return 1;',
    '~~~',
    '',
    ':::',
  ].join('\n');
  const { html, diagrams } = renderMarkdown(source);
  assert.match(
    html,
    /<details class="code-block" data-code-default="open" open><summary class="code-label">Pseudocode<\/summary>/,
  );
  assert.match(
    html,
    /<details class="code-block" data-code-default="open" open><summary class="code-label">Output<\/summary>/,
  );
  for (const name of ['C++', 'Python', 'javascript']) {
    assert.ok(
      html.includes(
        '<details class="code-block" data-code-default="closed"><summary class="code-label">' +
          name +
          '</summary>',
      ),
    );
  }
  assert.equal((html.match(/<details class="code-block"/g) || []).length, 7);
  assert.equal((html.match(/class="line-numbers"/g) || []).length, 7);
  assert.match(html, /aria-hidden="true">1\n2<\/pre>/);
  assert.match(html, /hljs-/);
  assert.match(html, /<details class="worked-solution"><summary>Show solution<\/summary>/);
  assert.equal(diagrams.size, 1);
});

test('page-wide code controls only toggle code, do not save preferences and reset on history restoration', async () => {
  const script = await readFile(new URL('../dsa/navigation.js', import.meta.url), 'utf8');
  const blocks = [
    { open: true, dataset: { codeDefault: 'open' } },
    { open: false, dataset: { codeDefault: 'closed' } },
    { open: true, dataset: { codeDefault: 'open' } },
  ];
  const solution = { open: false };
  const listeners = {};
  const controls = {
    hidden: true,
    querySelector(selector) {
      return {
        addEventListener(event, fn) {
          listeners[selector + ':' + event] = fn;
        },
      };
    },
  };
  const article = {
    querySelector(selector) {
      assert.equal(selector, '.code-controls');
      return controls;
    },
    querySelectorAll(selector) {
      assert.equal(selector, 'details.code-block');
      return blocks;
    },
  };
  const document = {
    querySelector(selector) {
      return selector === '.paper article' ? article : null;
    },
    getElementById() {
      return null;
    },
  };
  const window = {
    addEventListener(event, fn) {
      listeners[event] = fn;
    },
  };
  const localStorage = {
    getItem() {
      assert.fail('Code controls should not read storage');
    },
    setItem() {
      assert.fail('Code controls should not write storage');
    },
  };
  runInNewContext(script, { document, window, localStorage });
  assert.equal(controls.hidden, false);
  assert.deepEqual(
    blocks.map((b) => b.open),
    [true, false, true],
  );
  listeners['[data-code-action="expand"]:click']();
  assert.ok(blocks.every((b) => b.open));
  assert.equal(solution.open, false);
  listeners['[data-code-action="collapse"]:click']();
  assert.ok(blocks.every((b) => !b.open));
  listeners.pageshow({ persisted: true });
  assert.deepEqual(
    blocks.map((b) => b.open),
    [true, false, true],
  );
  assert.equal(solution.open, false);
});

// Canonicalise only the CSS syntax used by these source-level assertions.
// Keep descendant-selector spaces and spaces between value tokens significant.
function normaliseGuideCss(css) {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/'((?:Times New Roman|Courier New))'/g, '"$1"')
    .replace(/\s+/g, ' ')
    .replace(/\s*([{},;>])\s*/g, '$1')
    .replace(/:\s+/g, ':')
    .replace(/@media\s+\(/g, '@media(')
    .replace(/;}/g, '}')
    .trim();
}

test('Vector-inspired compact typography retains technical layout and full reading width', async () => {
  const css = normaliseGuideCss(
    await readFile(new URL('../dsa/guide.css', import.meta.url), 'utf8'),
  );
  const rule = css.match(
    /article>:is\(p,ul,ol,blockquote\),\s*article \.callout>\.inside>:is\(p,ul,ol,blockquote\),\s*article \.solution-body>:is\(p,ul,ol,blockquote\),\s*article \.context-box\s*\{([^}]+)\}/,
  );
  assert.ok(rule, 'Shared prose rule must cover ordinary, worked and contextual prose only');
  for (const declaration of [
    'font-family:Georgia,"Times New Roman",serif',
    'font-size:16px',
    'font-weight:400',
    'line-height:1.6',
    'letter-spacing:normal',
    'color:#222222',
    'max-width:none',
    'margin-inline:0',
  ]) {
    assert.ok(rule[1].includes(declaration + ';'), 'Missing reading style: ' + declaration);
  }
  assert.match(css, /\.paper\{background:#fff;padding:16px 24px 32px;min-width:0\}/);
  assert.match(css, /\.paper\{padding:14px 16px 28px\}/);
  assert.match(
    css,
    /\.shell\{display:grid;grid-template-columns:176px minmax\(0,1fr\);width:100%;min-height:100vh\}/,
  );
  assert.match(css, /article\{width:100%;min-width:0;max-width:none;margin:0\}/);
  assert.match(css, /\.shell\.sidebar-collapsed\{grid-template-columns:minmax\(0,1fr\)\}/);
  assert.match(css, /\.sidebar-collapsed \.paper\{padding-left:32px\}/);
  assert.match(css, /\.sidebar-collapsed \.paper\{padding-left:30px\}/);
  assert.match(css, /\.guide-header-inner\{width:100%;margin:0;/);
  assert.match(css, /@media\(max-width:740px\)\{\.shell\{display:block\}/);
  assert.doesNotMatch(css, /max-width:(?:70ch|900px|1100px|1440px)/);
  assert.match(css, /\.sidebar\{[^}]*font:13px\/1\.5 Arial,sans-serif/);
  assert.match(
    css,
    /\.code-scroll\{display:flex;overflow:auto;font:14px\/1\.55 Consolas,"Courier New",monospace\}/,
  );
  assert.match(css, /table\{border-collapse:collapse;width:100%;margin:12px 0;font-size:15px\}/);
  assert.match(
    css,
    /\.context-box \.context-thumb\{float:right;width:clamp\(180px,25%,280px\);margin:0 0 8px 16px/,
  );
  assert.match(
    css,
    /figure\.tikz-figure img\{display:block;width:auto;max-width:min\(100%,690px\);height:auto;margin:auto\}/,
  );
  assert.match(css, /\.toc\{display:block;width:fit-content;max-width:100%/);
  assert.match(css, /h1\{font:normal 32px\/1\.2 Georgia,serif/);
  assert.match(css, /\.context-thumb figcaption\{font:13px\/1\.42 Arial,sans-serif/);
  assert.match(css, /\.section-heading\{border-bottom:1px solid #862633/);
});

test('instructional boxes use subtle serif titles, content width and native solution disclosure', async () => {
  const css = normaliseGuideCss(
    await readFile(new URL('../dsa/guide.css', import.meta.url), 'utf8'),
  );
  assert.match(
    css,
    /\.callout,\.worked-solution\{width:fit-content;max-width:100%;min-width:0;[^}]*font:400 16px\/1\.6 Georgia,"Times New Roman",serif/,
  );
  assert.match(
    css,
    /\.callout>header\{font:700 16px\/1\.4 Georgia,"Times New Roman",serif;[^}]*background:transparent;[^}]*border:0/,
  );
  assert.match(
    css,
    /\.worked-solution>summary\{cursor:pointer;background:transparent;[^}]*font:700 16px\/1\.4 Georgia,"Times New Roman",serif/,
  );
  assert.match(css, /\.callout\.note\{background:#faf6e9;border-color:#b6a066\}/);
  assert.match(css, /\.callout\.example\{background:#fffaf0;border-color:#57806b\}/);
  assert.match(css, /\.worked-solution\{border:1px solid #57806b;background:#fffaf0\}/);
  assert.doesNotMatch(css, /\.worked-solution\[open\]>summary\{[^}]*background:/);
  const { html } = renderMarkdown(
    '::: note Bounds vs cases\n\nAn explanation.\n\n:::\n\n::: example Rehashing\n\nA worked example.\n\n:::\n\n::: solution Solution — Two Sum\n\nA solution.\n\n:::',
  );
  assert.match(html, /<header>Note — Bounds vs cases<\/header>/);
  assert.match(html, /<header>Example 1 — Rehashing<\/header>/);
  assert.match(html, /<details class="worked-solution"><summary>Solution — Two Sum<\/summary>/);
});

test('array examples compile and run in C++17 and Python', async () => {
  const temp = await mkdtemp(path.join(tmpdir(), 'dsa-arrays-'));
  try {
    for (const name of ['Operations', 'Patterns', 'Two-Dimensional']) {
      const src = await readFile(
        new URL('../dsa/content/Arrays/' + name + '.md', import.meta.url),
        'utf8',
      );
      const cpp = [...src.matchAll(/^~~~cpp\n([\s\S]*?)^~~~$/gm)];
      const py = [...src.matchAll(/^~~~python\n([\s\S]*?)^~~~$/gm)];
      assert.equal(cpp.length, 1);
      assert.equal(py.length, 1);
      const cppFile = path.join(temp, name + '.cpp'),
        bin = path.join(temp, name);
      await writeFile(cppFile, cpp[0][1]);
      execFileSync('g++', ['-std=c++17', '-Wall', '-Wextra', cppFile, '-o', bin], {
        timeout: 30000,
      });
      execFileSync(bin, [], { timeout: 30000 });
      const pyFile = path.join(temp, name + '.py');
      await writeFile(pyFile, py[0][1]);
      execFileSync('python3', [pyFile], { timeout: 30000 });
    }
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
});

test('stack and queue library examples and worked solutions execute in both languages', async () => {
  const temp = await mkdtemp(path.join(tmpdir(), 'dsa-stacks-queues-'));
  try {
    const src = await readFile(
      new URL('../dsa/content/Stacks-and-Queues/index.md', import.meta.url),
      'utf8',
    );
    const cpp = [...src.matchAll(/^~~~cpp\n([\s\S]*?)^~~~$/gm)].map((m) => m[1]);
    const py = [...src.matchAll(/^~~~python\n([\s\S]*?)^~~~$/gm)].map((m) => m[1]);
    assert.equal(cpp.length, 4);
    assert.equal(py.length, 4);
    const cppChecks = [
      '',
      '\n#include <cassert>\nint main(){ Solution s; assert(s.isValid("{([])}")); assert(!s.isValid("([)]")); assert(!s.isValid("]")); assert(!s.isValid("(")); assert(s.isValid("")); }\n',
      '\n#include <cassert>\nint main(){ Solution s; std::vector<std::string> a{"4","3","+","C","D"}; assert(s.calPoints(a)==13); std::vector<std::string> b{"-3","D","+"}; assert(s.calPoints(b)==-18); std::vector<std::string> c{"4","C"}; assert(s.calPoints(c)==0); }\n',
      '\n#include <cassert>\nint main(){ RecentCounter r; assert(r.ping(100)==1); assert(r.ping(200)==2); assert(r.ping(3100)==3); assert(r.ping(3201)==2); assert(r.ping(10000)==1); }\n',
    ];
    const pyChecks = [
      '',
      '\ns = Solution()\nassert s.isValid("{([])}")\nassert not s.isValid("([)]")\nassert not s.isValid("]")\nassert not s.isValid("(")\nassert s.isValid("")\n',
      '\ns = Solution()\nassert s.calPoints(["4","3","+","C","D"]) == 13\nassert s.calPoints(["-3","D","+"]) == -18\nassert s.calPoints(["4","C"]) == 0\n',
      '\nr = RecentCounter()\nassert [r.ping(t) for t in [100,200,3100,3201,10000]] == [1,2,3,2,1]\n',
    ];
    for (let i = 0; i < cpp.length; ++i) {
      const cppFile = path.join(temp, 'example' + i + '.cpp');
      const bin = path.join(temp, 'example' + i);
      await writeFile(cppFile, cpp[i] + cppChecks[i]);
      execFileSync('g++', ['-std=c++17', '-Wall', '-Wextra', cppFile, '-o', bin], {
        timeout: 30000,
      });
      execFileSync(bin, [], { timeout: 30000 });
      const pyFile = path.join(temp, 'example' + i + '.py');
      await writeFile(pyFile, py[i] + pyChecks[i]);
      execFileSync('python3', [pyFile], { timeout: 30000 });
    }
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
});

test('interactive visualiser fences are allowlisted, separate from ordinary code and TikZ', () => {
  for (const kind of ['stack', 'queue', 'deque']) {
    const { html, diagrams } = renderMarkdown('~~~visualiser\n' + kind + '\n~~~');
    assert.ok(html.includes('data-dsa-visualiser="' + kind + '"'));
    assert.match(html, /data-viz-controls hidden/);
    assert.match(html, /data-viz-fallback/);
    assert.match(html, /data-viz-value type="number"/);
    assert.match(html, /data-viz-status role="status"/);
    assert.match(html, /data-viz-history/);
    for (const action of ['size', 'empty', 'reset'])
      assert.ok(html.includes('data-viz-action="' + action + '"'));
    assert.doesNotMatch(html, /class="code-block"/);
    assert.equal(diagrams.size, 0);
  }
  assert.throws(
    () => renderMarkdown('~~~visualiser\n<script>alert(1)</script>\n~~~'),
    /Unknown interactive visualiser/,
  );
  assert.throws(() => renderMarkdown('~~~visualiser\nheap\n~~~'), /Unknown interactive visualiser/);
  assert.throws(
    () => renderMarkdown('~~~visualiser\nconstructor\n~~~'),
    /Unknown interactive visualiser/,
  );
});

test('interactive visualisers handle actual button events, ordering, errors and independent history', async () => {
  const script = await readFile(new URL('../dsa/visualisers.js', import.meta.url), 'utf8');
  function node(text = '') {
    return {
      textContent: text,
      className: '',
      value: '',
      hidden: true,
      children: [],
      listeners: {},
      append(child) {
        this.children.push(child);
      },
      replaceChildren() {
        this.children = [];
      },
      addEventListener(event, callback) {
        this.listeners[event] = callback;
      },
    };
  }
  function makeWidget(kind, actions) {
    const { html } = renderMarkdown('~~~visualiser\n' + kind + '\n~~~');
    const fields = Object.fromEntries(
      ['value', 'items', 'size', 'status', 'history', 'controls', 'fallback'].map((k) => [
        k,
        node(),
      ]),
    );
    const buttons = [...html.matchAll(/data-viz-action="([^"]+)">([^<]+)<\/button>/g)].map(
      ([, action, label]) => {
        const b = node(label);
        b.dataset = { vizAction: action };
        return b;
      },
    );
    assert.deepEqual(
      buttons.map((b) => b.dataset.vizAction),
      [...actions, 'size', 'empty', 'reset'],
    );
    return {
      dataset: { dsaVisualiser: kind },
      fields,
      querySelector(selector) {
        return fields[selector.slice(10, -1)];
      },
      querySelectorAll(selector) {
        assert.equal(selector, '[data-viz-action]');
        return buttons;
      },
      click(action, value) {
        if (value !== undefined) fields.value.value = String(value);
        const button = buttons.find((b) => b.dataset.vizAction === action);
        assert.ok(button, action);
        button.listeners.click();
      },
      values() {
        return fields.items.children
          .filter((c) => c.className.startsWith('viz-cell'))
          .map((c) => c.children[0].textContent);
      },
      highlighted() {
        return fields.items.children
          .filter((c) => c.className.includes('is-highlighted'))
          .map((c) => c.children[0].textContent);
      },
    };
  }
  const stack = makeWidget('stack', ['push', 'pop', 'top']);
  const queue = makeWidget('queue', ['enqueue', 'dequeue', 'front']);
  const deque = makeWidget('deque', [
    'push-front',
    'push-back',
    'pop-front',
    'pop-back',
    'front',
    'back',
  ]);
  const document = {
    querySelectorAll(selector) {
      assert.equal(selector, '[data-dsa-visualiser]');
      return [stack, queue, deque];
    },
    createElement() {
      return node();
    },
  };
  runInNewContext(script, { document });
  for (const w of [stack, queue, deque]) {
    assert.deepEqual(w.values(), []);
    assert.equal(w.fields.controls.hidden, false);
    assert.equal(w.fields.fallback.hidden, true);
    assert.equal(w.fields.size.textContent, 'Size: 0 · Empty: true');
  }
  stack.click('pop');
  assert.match(stack.fields.status.textContent, /empty/);
  stack.click('top');
  assert.match(stack.fields.status.textContent, /no value to read/);
  stack.click('push', '');
  assert.match(stack.fields.status.textContent, /whole number/);
  stack.click('push', '1.5');
  assert.match(stack.fields.status.textContent, /whole number/);
  stack.click('push', '9007199254740992');
  assert.match(stack.fields.status.textContent, /whole number/);
  stack.click('push', 4);
  stack.click('push', 7);
  stack.click('push', -2);
  assert.deepEqual(stack.values(), ['-2', '7', '4']);
  assert.deepEqual(stack.highlighted(), ['-2']);
  stack.click('top');
  assert.match(stack.fields.status.textContent, /Read -2/);
  assert.deepEqual(stack.values(), ['-2', '7', '4']);
  stack.click('pop');
  assert.match(stack.fields.status.textContent, /Removed -2/);
  assert.deepEqual(stack.values(), ['7', '4']);
  stack.click('size');
  assert.equal(stack.fields.status.textContent, 'Size: 2');
  stack.click('empty');
  assert.equal(stack.fields.status.textContent, 'Empty?: false');
  assert.deepEqual(queue.values(), []);
  queue.click('enqueue', 4);
  queue.click('enqueue', 7);
  queue.click('enqueue', 2);
  queue.click('front');
  assert.deepEqual(queue.highlighted(), ['4']);
  queue.click('dequeue');
  assert.deepEqual(queue.values(), ['7', '2']);
  assert.match(queue.fields.status.textContent, /Removed 4/);
  assert.deepEqual(stack.values(), ['7', '4']);
  deque.click('push-back', 7);
  deque.click('push-front', 4);
  deque.click('push-back', 2);
  assert.deepEqual(deque.values(), ['4', '7', '2']);
  deque.click('front');
  assert.deepEqual(deque.highlighted(), ['4']);
  deque.click('back');
  assert.deepEqual(deque.highlighted(), ['2']);
  deque.click('pop-front');
  deque.click('pop-back');
  assert.deepEqual(deque.values(), ['7']);
  deque.click('push-back', 7);
  assert.deepEqual(deque.values(), ['7', '7']);
  assert.match(deque.fields.history.children.at(-1).textContent, /Front to back: \[7, 7\]/);
  assert.ok(stack.fields.history.children.length > 5);
  assert.match(stack.fields.history.children.at(-1).textContent, /Bottom to top: \[4, 7\]/);
  stack.click('reset');
  assert.deepEqual(stack.values(), []);
  assert.equal(stack.fields.history.children.length, 1);
  assert.match(stack.fields.history.children[0].textContent, /Reset/);
  assert.deepEqual(queue.values(), ['7', '2']);
  for (let i = 0; i < 12; i++) stack.click('push', i);
  stack.click('push', 99);
  assert.equal(stack.values().length, 12);
  assert.match(stack.fields.status.textContent, /Display limit/);
  stack.click('reset');
  stack.fields.value.value = '5';
  let prevented = false;
  stack.fields.value.listeners.keydown({
    key: 'Enter',
    preventDefault() {
      prevented = true;
    },
  });
  assert.equal(prevented, true);
  assert.deepEqual(stack.values(), ['5']);
});

test('linked list code and three solutions execute in C++17 and Python', async () => {
  const temp = await mkdtemp(path.join(tmpdir(), 'dsa-linked-'));
  try {
    const pages = await Promise.all(
      ['Singly-Linked-Lists', 'Doubly-Linked-Lists'].map((name) =>
        readFile(
          new URL('../dsa/content/Node-Based-Data-Structures/' + name + '.md', import.meta.url),
          'utf8',
        ),
      ),
    );
    const cpp = pages.flatMap((s) =>
      [...s.matchAll(/^~~~cpp\n([\s\S]*?)^~~~$/gm)].map((m) => m[1]),
    );
    const py = pages.flatMap((s) =>
      [...s.matchAll(/^~~~python\n([\s\S]*?)^~~~$/gm)].map((m) => m[1]),
    );
    assert.equal(cpp.length, 5);
    assert.equal(py.length, 5);
    const preCpp =
      '#include <cassert>\nstruct ListNode {int val; ListNode* next; ListNode(int x, ListNode* n=nullptr):val(x),next(n){}};\n';
    const prePy =
      'class ListNode:\n    def __init__(self, val, next=None):\n        self.val, self.next = val, next\n';
    const cppChecks = [
      '',
      '',
      'int main(){ ListNode c(5),b(8,&c),a(3,&b); Solution s; assert(s.reverseList(&a)==&c); assert(c.next==&b && b.next==&a && !a.next); assert(!s.reverseList(nullptr)); }',
      'int main(){ ListNode b(6),a(2,&b),e(8),d(4,&e),c(1,&d); Solution s; assert(s.mergeTwoLists(&a,&c)==&c); assert(c.next==&a && a.next==&d && d.next==&b && b.next==&e && !e.next); assert(s.mergeTwoLists(nullptr,&e)==&e); }',
      'int main(){ ListNode d(4),c(3,&d),b(2,&c),a(1,&b); Solution s; assert(s.middleNode(&a)==&c); assert(s.middleNode(&b)==&c); assert(!s.middleNode(nullptr)); }',
    ];
    const pyChecks = [
      '',
      '',
      'c=ListNode(5)\nb=ListNode(8,c)\na=ListNode(3,b)\ns=Solution()\nassert s.reverseList(a) is c and c.next is b and b.next is a and a.next is None\nassert s.reverseList(None) is None',
      'b=ListNode(6)\na=ListNode(2,b)\ne=ListNode(8)\nd=ListNode(4,e)\nc=ListNode(1,d)\ns=Solution()\nassert s.mergeTwoLists(a,c) is c\nassert c.next is a and a.next is d and d.next is b and b.next is e and e.next is None\nassert s.mergeTwoLists(None,e) is e',
      'd=ListNode(4)\nc=ListNode(3,d)\nb=ListNode(2,c)\na=ListNode(1,b)\ns=Solution()\nassert s.middleNode(a) is c and s.middleNode(b) is c and s.middleNode(None) is None',
    ];
    for (let i = 0; i < 5; i++) {
      const cf = path.join(temp, 'example' + i + '.cpp'),
        bin = path.join(temp, 'example' + i);
      await writeFile(cf, (i >= 2 ? preCpp : '') + cpp[i] + '\n' + cppChecks[i]);
      execFileSync('g++', ['-std=c++17', '-Wall', '-Wextra', cf, '-o', bin], { timeout: 30000 });
      execFileSync(bin, [], { timeout: 30000 });
      const pf = path.join(temp, 'example' + i + '.py');
      await writeFile(pf, (i >= 2 ? prePy : '') + py[i] + '\n' + pyChecks[i]);
      execFileSync('python3', [pf], { timeout: 30000 });
    }
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
});

test('linked visualisers preserve node identity and follow forward/backward references', async () => {
  const script = await readFile(new URL('../dsa/visualisers.js', import.meta.url), 'utf8');
  function node(text = '') {
    return {
      textContent: text,
      className: '',
      value: '',
      hidden: true,
      children: [],
      listeners: {},
      append(child) {
        this.children.push(child);
      },
      replaceChildren() {
        this.children = [];
      },
      addEventListener(e, f) {
        this.listeners[e] = f;
      },
    };
  }
  function widget(kind) {
    const { html, diagrams } = renderMarkdown('~~~visualiser\n' + kind + '\n~~~');
    assert.equal(diagrams.size, 0);
    assert.match(html, /data-viz-index type="number"/);
    const fields = Object.fromEntries(
      ['value', 'index', 'items', 'size', 'status', 'history', 'controls', 'fallback'].map((k) => [
        k,
        node(),
      ]),
    );
    const buttons = [...html.matchAll(/data-viz-action="([^"]+)">([^<]+)<\/button>/g)].map(
      ([, action, label]) => {
        const b = node(label);
        b.dataset = { vizAction: action };
        return b;
      },
    );
    return {
      dataset: { dsaVisualiser: kind },
      fields,
      querySelector(s) {
        return fields[s.slice(10, -1)];
      },
      querySelectorAll() {
        return buttons;
      },
      click(action, i, x) {
        if (i !== undefined) fields.index.value = String(i);
        if (x !== undefined) fields.value.value = String(x);
        buttons.find((b) => b.dataset.vizAction === action).listeners.click();
      },
      cells() {
        return fields.items.children.filter((c) => c.className.startsWith('viz-cell'));
      },
      values() {
        return this.cells().map((c) => c.children[0].textContent);
      },
      ids() {
        return this.cells().map((c) => c.children[1].textContent.split(' ')[0]);
      },
    };
  }
  const single = widget('singly-linked'),
    double = widget('doubly-linked');
  runInNewContext(script, {
    document: {
      querySelectorAll() {
        return [single, double];
      },
      createElement() {
        return node();
      },
    },
  });
  for (const w of [single, double]) {
    assert.deepEqual(w.values(), []);
    w.click('erase', 0);
    assert.match(w.fields.status.textContent, /Invalid index/);
    w.click('insert', 0, 4);
    w.click('insert', 1, 7);
    w.click('insert', 1, 9);
    w.click('insert', 3, 7);
    assert.deepEqual(w.values(), ['4', '9', '7', '7']);
    assert.deepEqual(w.ids(), ['#1', '#3', '#2', '#4']);
    w.click('find', 0, 7);
    assert.match(w.fields.status.textContent, /index 2/);
    assert.match(w.fields.status.textContent, /#1 → #3 → #2/);
    w.click('find', 0, 99);
    assert.match(w.fields.status.textContent, /Not found/);
    w.click('read', 3);
    assert.match(w.fields.status.textContent, /Read 7/);
    if (w === single) assert.match(w.fields.status.textContent, /#1 → #3 → #2 → #4/);
    else assert.match(w.fields.status.textContent, /Visited: #4\./);
    w.click('erase', 1);
    assert.deepEqual(w.ids(), ['#1', '#2', '#4']);
    w.click('erase', 2);
    w.click('erase', 0);
    w.click('erase', 0);
    assert.deepEqual(w.values(), []);
    w.click('insert', 0, -2);
    assert.deepEqual(w.values(), ['-2']);
    w.click('insert', 1, 1.5);
    assert.match(w.fields.status.textContent, /whole number/);
    w.click('insert', -1, 2);
    assert.match(w.fields.status.textContent, /Invalid index/);
    w.click('size');
    assert.equal(w.fields.status.textContent, 'Size: 1');
  }
  single.click('reset');
  assert.deepEqual(single.values(), []);
  assert.deepEqual(double.values(), ['-2']);
  assert.equal(single.fields.history.children.length, 1);
  for (let i = 0; i < 12; i++) single.click('insert', i, i);
  single.click('insert', 12, 12);
  assert.equal(single.values().length, 12);
  assert.match(single.fields.status.textContent, /Display limit/);
});

test('tree traversal, BST, AVL and all five solutions execute in C++17 and Python', async () => {
  const temp = await mkdtemp(path.join(tmpdir(), 'dsa-trees-'));
  try {
    const pages = await Promise.all(
      ['Traversal', 'Binary-Search-Trees', 'AVL-Trees', 'Applications'].map((name) =>
        readFile(new URL('../dsa/content/Trees/' + name + '.md', import.meta.url), 'utf8'),
      ),
    );
    const cpp = pages.flatMap((s) =>
      [...s.matchAll(/^~~~cpp\n([\s\S]*?)^~~~$/gm)].map((m) => m[1]),
    );
    const py = pages.flatMap((s) =>
      [...s.matchAll(/^~~~python\n([\s\S]*?)^~~~$/gm)].map((m) => m[1]),
    );
    assert.equal(cpp.length, 8);
    assert.equal(py.length, 8);
    const preCpp =
      '#include <cassert>\nstruct TreeNode {int val; TreeNode* left=nullptr; TreeNode* right=nullptr;};\n';
    const prePy =
      'class TreeNode:\n    def __init__(self,val,left=None,right=None):\n        self.val,self.left,self.right=val,left,right\n';
    const cChecks = [
      '',
      '',
      '',
      'int main(){TreeNode l{9},r{2},p{5,&l,&r};Solution s;assert((s.inorderTraversal(&p)==std::vector<int>{9,5,2}));assert(s.inorderTraversal(nullptr).empty());}',
      'int main(){TreeNode a{6},b{4,nullptr,&a},c{12},p{8,&b,&c};Solution s;assert(s.maxDepth(&p)==3);assert(s.maxDepth(nullptr)==0);}',
      'int main(){TreeNode a{4},b{12},p{8,&a,&b};Solution s;assert(s.searchBST(&p,12)==&b);assert(!s.searchBST(&p,5));}',
      'int main(){TreeNode a{1},b{2,&a},c{3,&b},d{4},p{5,&c,&d};Solution s;assert(!s.isBalanced(&c));assert(!s.isBalanced(&p));assert(s.isBalanced(&b));assert(s.isBalanced(nullptr));}',
      'int main(){TreeNode a{2},b{6},c{10},d{14},e{4,&a,&b},f{12,&c,&d},p{8,&e,&f};Solution s;assert(s.rangeSumBST(&p,4,10)==28);assert(s.rangeSumBST(&p,8,8)==8);assert(s.rangeSumBST(&p,20,30)==0);}',
    ];
    const pChecks = [
      '',
      '',
      '',
      'p=TreeNode(5,TreeNode(9),TreeNode(2))\ns=Solution()\nassert s.inorderTraversal(p)==[9,5,2] and s.inorderTraversal(None)==[]',
      'p=TreeNode(8,TreeNode(4,None,TreeNode(6)),TreeNode(12))\ns=Solution()\nassert s.maxDepth(p)==3 and s.maxDepth(None)==0',
      'p=TreeNode(8,TreeNode(4),TreeNode(12))\ns=Solution()\nassert s.searchBST(p,12) is p.right and s.searchBST(p,5) is None',
      'a=TreeNode(1)\nb=TreeNode(2,a)\nc=TreeNode(3,b)\ns=Solution()\nassert not s.isBalanced(c) and s.isBalanced(b) and s.isBalanced(None)\np=None\nfor i in range(6000): p=TreeNode(i,p)\nassert not s.isBalanced(p)',
      'p=TreeNode(8,TreeNode(4,TreeNode(2),TreeNode(6)),TreeNode(12,TreeNode(10),TreeNode(14)))\ns=Solution()\nassert s.rangeSumBST(p,4,10)==28 and s.rangeSumBST(p,8,8)==8 and s.rangeSumBST(p,20,30)==0',
    ];
    for (let i = 0; i < 8; i++) {
      const cf = path.join(temp, 'tree' + i + '.cpp'),
        bin = path.join(temp, 'tree' + i);
      await writeFile(cf, (i >= 3 ? preCpp : '') + cpp[i] + '\n' + cChecks[i]);
      execFileSync('g++', ['-std=c++17', '-Wall', '-Wextra', cf, '-o', bin], { timeout: 30000 });
      execFileSync(bin, [], { timeout: 30000 });
      const pf = path.join(temp, 'tree' + i + '.py');
      await writeFile(pf, (i >= 3 ? prePy : '') + py[i] + '\n' + pChecks[i]);
      execFileSync('python3', [pf], { timeout: 30000 });
    }
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
});

test('context screenshots preserve the verified PNG original and reject incorrect formats', async () => {
  const manifest = JSON.parse(
    await readFile(new URL('../dsa/media/manifest.json', import.meta.url), 'utf8'),
  );
  assert.ok(manifest.dijkstra);
  for (const obsolete of ['kci-tower', 'postal-sorting', 'copyright-catalogue'])
    assert.equal(manifest[obsolete], undefined);
  const spec = {
    title: 'Browser DNS cache',
    image: 'firefox-dns',
    caption: 'DNS records in Firefox.',
    paragraphs: ['Cached records support key lookup.'],
  };
  const { html, photos, diagrams } = renderMarkdown(
    '~~~context\n' + JSON.stringify(spec) + '\n~~~',
  );
  assert.match(html, /Screenshot: Mozilla Foundation and contributors; screenshot by VulcanSphere/);
  assert.match(html, /width="1673" height="443"/);
  assert.match(html, /MPL 2\.0/);
  assert.match(html, /firefox-dns-cache\.png/);
  assert.ok(photos.has('firefox-dns'));
  assert.equal(diagrams.size, 0);
  const bytes = Buffer.alloc(24);
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]).copy(bytes);
  bytes.write('IHDR', 12, 'ascii');
  bytes.writeUInt32BE(1673, 16);
  bytes.writeUInt32BE(443, 20);
  assert.throws(() => verifyPhoto(bytes, manifest['firefox-dns']), /verification/);
  assert.throws(
    () => verifyPhoto(Buffer.from([255, 216, 255, 217]), manifest['firefox-dns']),
    /verification/,
  );
});

test('connection representations preserve edges, direction, isolated nodes and zero weights in both languages', async () => {
  const temp = await mkdtemp(path.join(tmpdir(), 'dsa-connections-'));
  try {
    const src = await readFile(
      new URL('../dsa/content/Representing-Connections/index.md', import.meta.url),
      'utf8',
    );
    const cpp = [...src.matchAll(/^~~~cpp\n([\s\S]*?)^~~~$/gm)].map((m) => m[1]);
    const py = [...src.matchAll(/^~~~python\n([\s\S]*?)^~~~$/gm)].map((m) => m[1]);
    assert.equal(cpp.length, 1);
    assert.equal(py.length, 1);
    const cf = path.join(temp, 'connections.cpp'),
      bin = path.join(temp, 'connections');
    await writeFile(cf, cpp[0]);
    execFileSync('g++', ['-std=c++17', '-Wall', '-Wextra', cf, '-o', bin], { timeout: 30000 });
    execFileSync(bin, [], { timeout: 30000 });
    const pf = path.join(temp, 'connections.py');
    await writeFile(pf, py[0]);
    execFileSync('python3', [pf], { timeout: 30000 });
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
});

test('recursion examples and three worked solutions execute in C++17 and Python', async () => {
  const temp = await mkdtemp(path.join(tmpdir(), 'dsa-recursion-'));
  try {
    const pages = await Promise.all(
      ['Understanding-Recursion', 'Call-Stack', 'Recursive-Algorithms'].map((name) =>
        readFile(new URL('../dsa/content/Recursion/' + name + '.md', import.meta.url), 'utf8'),
      ),
    );
    const cpp = pages.flatMap((s) =>
      [...s.matchAll(/^~~~cpp\n([\s\S]*?)^~~~$/gm)].map((m) => m[1]),
    );
    const py = pages.flatMap((s) =>
      [...s.matchAll(/^~~~python\n([\s\S]*?)^~~~$/gm)].map((m) => m[1]),
    );
    assert.equal(cpp.length, 6);
    assert.equal(py.length, 6);
    const cChecks = [
      '',
      '',
      '',
      'int main(){Solution s;assert(s.numberOfSteps(0)==0);assert(s.numberOfSteps(1)==1);assert(s.numberOfSteps(14)==6);assert(s.numberOfSteps(8)==4);}',
      'int main(){Solution s;assert(s.mySqrt(0)==0);assert(s.mySqrt(1)==1);assert(s.mySqrt(20)==4);assert(s.mySqrt(49)==7);assert(s.mySqrt(2147483647)==46340);}',
      'int main(){Solution s;assert(s.fib(0)==0);assert(s.fib(1)==1);assert(s.fib(5)==5);assert(s.fib(10)==55);assert(s.fib(30)==832040);}',
    ];
    const pChecks = [
      '',
      '',
      '',
      's=Solution()\nassert s.numberOfSteps(0)==0 and s.numberOfSteps(1)==1 and s.numberOfSteps(14)==6 and s.numberOfSteps(8)==4',
      's=Solution()\nassert s.mySqrt(0)==0 and s.mySqrt(1)==1 and s.mySqrt(20)==4 and s.mySqrt(49)==7 and s.mySqrt(2147483647)==46340',
      's=Solution()\nassert s.fib(0)==0 and s.fib(1)==1 and s.fib(5)==5 and s.fib(10)==55 and s.fib(30)==832040',
    ];
    for (let i = 0; i < 6; i++) {
      const cf = path.join(temp, 'recursion' + i + '.cpp'),
        bin = path.join(temp, 'recursion' + i);
      await writeFile(cf, (i >= 3 ? '#include <cassert>\n' : '') + cpp[i] + '\n' + cChecks[i]);
      execFileSync('g++', ['-std=c++17', '-Wall', '-Wextra', cf, '-o', bin], { timeout: 30000 });
      execFileSync(bin, [], { timeout: 30000 });
      const pf = path.join(temp, 'recursion' + i + '.py');
      await writeFile(pf, py[i] + '\n' + pChecks[i]);
      execFileSync('python3', [pf], { timeout: 30000 });
    }
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
});

test('bulk curriculum examples and all 24 worked problems run in C++17 and Python', async () => {
  const temp = await mkdtemp(path.join(tmpdir(), 'dsa-expanded-'));
  try {
    const routes = [
      'Tries/index.md',
      'Tries/Applications.md',
      'Sorting-Fundamentals/index.md',
      'Efficient-Sorting/index.md',
      'Non-Comparison-Sorting/index.md',
      'Non-Comparison-Sorting/Applications.md',
      'Graphs/index.md',
      'Graphs/Applications.md',
      'Greedy-Algorithms/index.md',
      'Greedy-Algorithms/Applications.md',
      'Shortest-Paths/index.md',
      'Shortest-Paths/Applications.md',
      'Disjoint-Set-Union/index.md',
      'Minimum-Spanning-Trees/index.md',
      'Minimum-Spanning-Trees/Applications.md',
      'Dynamic-Programming/index.md',
      'Dynamic-Programming/Applications.md',
      'Backtracking-and-Search/index.md',
      'Backtracking-and-Search/Applications.md',
      'Probabilistic-Data-Structures/index.md',
      'Computational-Complexity/index.md',
    ];
    let total = 0;
    for (const route of routes) {
      const source = await readFile(new URL('../dsa/content/' + route, import.meta.url), 'utf8');
      const cpp = [...source.matchAll(/^~~~cpp\n([\s\S]*?)^~~~$/gm)].map((m) => m[1]);
      const py = [...source.matchAll(/^~~~python\n([\s\S]*?)^~~~$/gm)].map((m) => m[1]);
      assert.equal(cpp.length, route.endsWith('Applications.md') ? 3 : 1, route);
      assert.equal(py.length, cpp.length, route);
      for (let i = 0; i < cpp.length; i++) {
        const cf = path.join(temp, 'example.cpp'),
          bin = path.join(temp, 'example');
        const pf = path.join(temp, 'example.py');
        await writeFile(cf, cpp[i]);
        await writeFile(pf, py[i]);
        try {
          execFileSync('g++', ['-std=c++17', '-O2', '-Wall', '-Wextra', cf, '-o', bin], {
            timeout: 30000,
          });
          execFileSync(bin, [], { timeout: 30000 });
          execFileSync('python3', [pf], { timeout: 30000 });
        } catch (error) {
          throw new Error(route + ' example ' + (i + 1) + ': ' + error.message, { cause: error });
        }
        total++;
      }
    }
    assert.equal(total, 37);
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
});

test('six integrated chapter extensions execute in C++17 and Python', async () => {
  const temp = await mkdtemp(path.join(tmpdir(), 'dsa-integrated-'));
  try {
    const routes = [
      'Arrays/Advanced-Patterns.md',
      'Stacks-and-Queues/Monotonic-Structures.md',
      'Node-Based-Data-Structures/Fast-and-Slow-Pointers.md',
      'Trees/Red-Black-Trees.md',
      'Bit-Manipulation/index.md',
      'Searching/index.md',
    ];
    for (const route of routes) {
      const source = await readFile(new URL('../dsa/content/' + route, import.meta.url), 'utf8');
      const cpp = [...source.matchAll(/^~~~cpp\n([\s\S]*?)^~~~$/gm)].map((m) => m[1]);
      const py = [...source.matchAll(/^~~~python\n([\s\S]*?)^~~~$/gm)].map((m) => m[1]);
      assert.equal(cpp.length, 1, route);
      assert.equal(py.length, 1, route);
      const cf = path.join(temp, 'example.cpp'),
        bin = path.join(temp, 'example'),
        pf = path.join(temp, 'example.py');
      await writeFile(cf, cpp[0]);
      await writeFile(pf, py[0]);
      try {
        execFileSync('g++', ['-std=c++17', '-O2', '-Wall', '-Wextra', cf, '-o', bin], {
          timeout: 30000,
        });
        execFileSync(bin, [], { timeout: 30000 });
        execFileSync('python3', [pf], { timeout: 30000 });
      } catch (error) {
        throw new Error(route + ': ' + error.message, { cause: error });
      }
    }
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
});

test('guide prose uses math and code delimiters for common notation', async () => {
  const root = new URL('../dsa/content/', import.meta.url);
  async function audit(dir) {
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      const url = new URL(entry.name + (entry.isDirectory() ? '/' : ''), dir);
      if (entry.isDirectory()) {
        await audit(url);
        continue;
      }
      if (!entry.name.endsWith('.md')) continue;
      const source = await readFile(url, 'utf8');
      // Fences include pseudocode, language code, TikZ and JSON. Captions
      // inside JSON deliberately remain plain text; headings retain anchors.
      const prose = source
        .replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '')
        .replace(/^~~~[^\n]*\n[\s\S]*?^~~~[ \t]*$/gm, '')
        .replace(/^#{1,6}\s.*$/gm, '')
        .replace(/^\$\$[ \t]*\n[\s\S]*?^\$\$[ \t]*$/gm, '')
        .replace(/\x60+[^\x60\n]+\x60+/g, '')
        .replace(/\$[^$\n]+\$/g, '')
        .replace(/\[[^\]\n]+\]\([^)]+\)/g, '');
      const label = url.pathname;
      assert.doesNotMatch(
        prose,
        /(?:^|[^\w])(?:O|Θ|Ω)\([^\n)]+/m,
        label + ': wrap complexity bounds in math',
      );
      assert.doesNotMatch(
        prose,
        /\b(?:\d+|[A-Za-z])\^(?:[A-Za-z0-9]|\()/,
        label + ': wrap powers in math',
      );
      assert.doesNotMatch(
        prose,
        /\b(?:std::[A-Za-z_]\w*|u?int(?:8|16|32|64)_t)\b/,
        label + ': wrap identifiers in backticks',
      );
    }
  }
  await audit(root);
  const bit = await readFile(new URL('Bit-Manipulation/index.md', root), 'utf8');
  const paths = await readFile(new URL('Shortest-Paths/index.md', root), 'utf8');
  assert.ok(bit.includes('$2^i$'));
  assert.ok(bit.includes('$2^w-1$'));
  assert.ok(bit.includes('\x60uint32_t\x60'));
  assert.ok(paths.includes('$O(VE+V)$'));
  const rendered = renderMarkdown(
    'Bit $i$ has place value $2^i$. C++ uses \x60uint32_t\x60.\n\nTime is $O(VE+V)$.',
  ).html;
  assert.match(rendered, /class="katex"/);
  assert.match(rendered, /<code>uint32_t<\/code>/);
  assert.doesNotMatch(rendered, /<p>[^<]*Time is O\(VE\+V\)/);
});
