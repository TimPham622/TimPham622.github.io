import { test } from 'node:test';
import { JSDOM } from 'jsdom';
import { runInNewContext } from 'node:vm';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, writeFile, mkdir, rm, readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildGuide, renderMarkdown, guideHeader, assertSharedHeader } from './build-dsa.mjs';
import { contextMarkup, verifyPhoto } from './dsa/context.mjs';
import { verifyProgram } from './dsa/executable-cache.mjs';
import { prepareExampleMarkdown } from './dsa/example-tests.mjs';
import { configuredDiagramCache } from './dsa/diagram-cache.mjs';
import { heapTikz, rawTikz, diagramId, compileDiagram } from './dsa/tikz.mjs';
import { diagramDisplayWidth } from './dsa/diagram-sizing.mjs';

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

test('retired heading anchors retain deep links without headings or raw HTML', () => {
  const source = [
    '## A. Topic',
    '',
    '### Repeated',
    '',
    'First explanation.',
    '',
    '<!-- dsa-anchor: repeated-2 -->',
    '',
    'Second explanation.',
    '',
    '### Repeated',
    '',
    'Third explanation.',
    '',
    'Text <!-- dsa-anchor: inline -->',
    '',
    '<!-- dsa-anchor: bad" onclick="alert(1) -->',
    '',
    '~~~text',
    '<!-- dsa-anchor: code-only -->',
    '~~~',
  ].join('\n');
  const { html, headings } = renderMarkdown(source);
  assert.deepEqual(
    headings.map(({ id }) => id),
    ['a-topic', 'repeated', 'repeated-3'],
  );
  assert.match(html, /<div id="repeated-2" aria-hidden="true"><\/div>/);
  assert.ok(html.indexOf('id="repeated-2"') < html.indexOf('Second explanation.'));
  assert.doesNotMatch(html, /id="(?:inline|code-only)"|onclick="alert/);
  assert.throws(
    () => renderMarkdown('### Topic\n\n<!-- dsa-anchor: topic -->'),
    /Duplicate DSA anchor: topic/,
  );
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
      '---\ntitle: Construction\norder: 1\n---\nA short introduction.\n\n## A. Build\n\n<!-- dsa-anchor: old-step -->\n\n$O(n)$\n',
    );
    await writeFile(
      path.join(source, 'Heaps/Insertion.md'),
      '---\ntitle: Insertion\norder: 2\n---\n## A. Insert\n',
    );
    await writeFile(
      path.join(source, 'Heaps/Former-Construction.md'),
      '---\ntitle: Former construction\nredirect: Heaps/Construction\n---\n[Construction](/DSA-Guide/Heaps/Construction/)\n',
    );
    const generated = await buildGuide({ source, site });
    for (const route of generated) {
      const html = await readFile(path.join(site, 'DSA-Guide', route.key, 'index.html'), 'utf8');
      assertSharedHeader(html, route.key);
      assert.ok(html.includes(guideHeader));
    }
    assert.equal(generated.length, 5);
    const alias = await readFile(
      path.join(site, 'DSA-Guide/Heaps/Former-Construction/index.html'),
      'utf8',
    );
    assert.match(
      alias,
      /location\.replace\("\/DSA-Guide\/Heaps\/Construction\/" \+ location\.search \+ location\.hash\)/,
    );
    assert.match(
      alias,
      /rel="canonical" href="https:\/\/timpham622\.github\.io\/DSA-Guide\/Heaps\/Construction\/"/,
    );
    const script = alias.match(/<script>(location\.replace[\s\S]*?)<\/script>/)[1];
    let destination;
    runInNewContext(script, {
      location: {
        search: '?example=1',
        hash: '#old-step',
        replace: (url) => {
          destination = url;
        },
      },
    });
    assert.equal(destination, '/DSA-Guide/Heaps/Construction/?example=1#old-step');
    assert.match(alias, /name="robots" content="noindex"/);
    assert.doesNotMatch(alias, /rel="(?:prev|next)"/);
    const sitemap = await readFile(path.join(site, 'DSA-Guide/sitemap.xml'), 'utf8');
    assert.doesNotMatch(sitemap, /Former-Construction/);
    const page = await readFile(path.join(site, 'DSA-Guide/Heaps/Construction/index.html'), 'utf8');
    const chapter = await readFile(path.join(site, 'DSA-Guide/Heaps/index.html'), 'utf8');
    assert.match(page, /id="a-build"/);
    assert.match(page, /id="old-step"/);
    assert.doesNotMatch(page, /href="#old-step"/);
    assert.match(page, /<details class="toc" open><summary>Contents /);
    assert.match(page, /<nav aria-label="On this page"><ol><li><a href="#a-build">A. Build<\/a>/);
    assert.ok(page.indexOf('A short introduction.') < page.indexOf('<details class="toc"'));
    assert.ok(page.indexOf('<details class="toc"') < page.indexOf('<h2 id="a-build"'));
    assert.equal((page.match(/A short introduction\./g) || []).length, 1);
    assert.doesNotMatch(chapter, /<details class="toc"/);
    assert.doesNotMatch(chapter, /Former-Construction/);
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
      // Check local diagram assets and accessible descriptions, not exact caption prose.
      for (const [tag] of rendered.matchAll(/<img\b[^>]*assets\/diagrams\/[^>]+>/g)) {
        assert.match(tag, /\balt="[^"\s][^"]*"/, route.key);
        const id = tag.match(/assets\/diagrams\/([a-f0-9]+)\.svg/);
        assert.ok(id, route.key + ': missing diagram asset path');
        const svg = await readFile(
          path.join(temp, 'DSA-Guide/assets/diagrams', id[1] + '.svg'),
          'utf8',
        );
        assert.match(svg, /<svg\b/);
        assert.ok(tag.includes('width="' + diagramDisplayWidth(svg) + '"'), route.key);
      }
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
    assert.match(space, /rel="next" href="\/DSA-Guide\/Introduction-to-Data-Structures\/"/);
    const dataIntro = await readFile(
      path.join(temp, 'DSA-Guide/Introduction-to-Data-Structures/index.html'),
      'utf8',
    );
    assertSharedHeader(dataIntro, '/DSA-Guide/Introduction-to-Data-Structures/');
    assert.match(
      dataIntro,
      /rel="prev" href="\/DSA-Guide\/Algorithm-Analysis\/Space-Complexity\/"/,
    );
    assert.match(dataIntro, /rel="next" href="\/DSA-Guide\/Arrays\/"/);
    assert.doesNotMatch(dataIntro, /class="code-controls"/);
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
          : '/DSA-Guide/Arrays/Applications/';
      assert.ok(arrayPages[i].includes('rel="next" href="' + next + '"'));
      assert.doesNotMatch(arrayPages[i], /leetcode\.com/);
      assert.match(arrayPages[i], /class="tikz-figure"/);
    }
    assert.match(arrayPages[1], /data-dsa-visualiser="dynamic-array"/);
    assert.ok(
      arrayPages[1].indexOf('id="e-length-and-capacity"') <
        arrayPages[1].indexOf('data-dsa-visualiser="dynamic-array"'),
    );
    assert.ok(
      arrayPages[1].indexOf('data-dsa-visualiser="dynamic-array"') <
        arrayPages[1].indexOf('id="f-operation-costs"'),
    );
    assert.match(arrayPages[1], /assets\/visualisers\.js/);
    for (const [index, article] of arrayPages.entries()) {
      if (index !== 1) assert.doesNotMatch(article, /data-dsa-visualiser=|assets\/visualisers\.js/);
    }
    assert.match(arrayPages[3], /class="context-thumb"/);
    for (const article of arrayPages.slice(1)) {
      assert.match(article, /data-code-default="open" open><summary class="code-label">Pseudocode/);
      assert.match(article, /data-code-default="closed"><summary class="code-label">C\+\+/);
      assert.match(article, /data-code-default="closed"><summary class="code-label">Python/);
    }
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
    assert.match(sq, /rel="prev" href="\/DSA-Guide\/Arrays\/Applications\/"/);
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
          : '/DSA-Guide/Recursion/Applications/';
      assert.ok(page.includes('rel="next" href="' + next + '"'));
      if (i > 0) {
        assert.match(page, /data-code-default="open" open><summary class="code-label">Pseudocode/);
        assert.match(page, /data-code-default="closed"><summary class="code-label">C\+\+/);
        assert.match(page, /data-code-default="closed"><summary class="code-label">Python/);
      }
    }
    assert.match(recPages[0], /rel="prev" href="\/DSA-Guide\/Stacks-and-Queues\/Applications\/"/);
    const mono = await readFile(
      path.join(temp, 'DSA-Guide/Stacks-and-Queues/Monotonic-Structures/index.html'),
      'utf8',
    );
    assertSharedHeader(mono, '/DSA-Guide/Stacks-and-Queues/Monotonic-Structures/');
    assert.match(mono, /rel="next" href="\/DSA-Guide\/Stacks-and-Queues\/Applications\/"/);
    assert.match(mono, /rel="prev" href="\/DSA-Guide\/Stacks-and-Queues\/"/);
    assert.match(mono, /class="tikz-figure"/);
    assert.doesNotMatch(mono, /data-dsa-visualiser=|assets\/visualisers\.js/);
    assert.match(recPages[2], /https:\/\/pythontutor\.com\/visualize\.html/);
    assert.doesNotMatch(recPages[3], /<details class="worked-solution">|leetcode\.com/);
    const recApplications = await readFile(
      path.join(temp, 'DSA-Guide/Recursion/Applications/index.html'),
      'utf8',
    );
    for (const slug of ['number-of-steps-to-reduce-a-number-to-zero', 'sqrtx', 'fibonacci-number'])
      assert.ok(recApplications.includes('https://leetcode.com/problems/' + slug + '/'));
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
        i + 1 < nodePages.length ? nodeBase + nodeRoutes[i + 1] : nodeBase + 'Applications/';
      assert.ok(nodePages[i].includes('rel="next" href="' + next + '"'));
    }
    assert.match(nodePages[1], /data-dsa-visualiser="singly-linked"/);
    assert.match(nodePages[2], /data-dsa-visualiser="doubly-linked"/);
    assert.match(nodePages[2], /class="context-thumb"/);
    assert.doesNotMatch(nodePages[2], /<details class="worked-solution">|leetcode\.com/);
    const nodeApplications = await readFile(
      path.join(temp, 'DSA-Guide/Node-Based-Data-Structures/Applications/index.html'),
      'utf8',
    );
    for (const slug of [
      'reverse-linked-list',
      'merge-two-sorted-lists',
      'middle-of-the-linked-list',
    ])
      assert.ok(nodeApplications.includes('https://leetcode.com/problems/' + slug + '/'));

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
    assert.doesNotMatch(sq, /<details class="worked-solution">|leetcode\.com/);
    const stackApplications = await readFile(
      path.join(temp, 'DSA-Guide/Stacks-and-Queues/Applications/index.html'),
      'utf8',
    );
    for (const slug of ['valid-parentheses', 'baseball-game', 'number-of-recent-calls']) {
      assert.ok(stackApplications.includes('https://leetcode.com/problems/' + slug + '/'));
    }
    const hashRoutes = [
      '',
      'Understanding-Hash-Tables',
      'Collisions-and-Efficiency',
      'Implementation',
      'Applications',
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
      'Ordered-Collections',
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
    assert.match(treePages[3], /https:\/\/visualgo\.net\/en\/bst/);
    assert.match(treePages[4], /https:\/\/visualgo\.net\/en\/avl/);
    assert.match(treePages[6], /class="context-thumb"/);
    assert.doesNotMatch(treePages[6], /<details class="worked-solution">|leetcode\.com/);
    assert.equal((treePages[7].match(/<details class="worked-solution">/g) || []).length, 5);
    for (const slug of [
      'binary-tree-inorder-traversal',
      'maximum-depth-of-binary-tree',
      'search-in-a-binary-search-tree',
      'balanced-binary-tree',
      'range-sum-of-bst',
    ])
      assert.ok(treePages[7].includes('https://leetcode.com/problems/' + slug + '/'));
    for (const article of treePages.slice(2)) {
      assert.match(article, /data-code-default="open" open><summary class="code-label">Pseudocode/);
      assert.match(article, /data-code-default="closed"><summary class="code-label">C\+\+/);
      assert.match(article, /data-code-default="closed"><summary class="code-label">Python/);
    }
    assert.match(hashPages[1], /<summary class="code-label">Pseudocode/);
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
    assert.equal((hashPages[4].match(/<details class="worked-solution">/g) || []).length, 5);
    for (const slug of [
      'contains-duplicate',
      'valid-anagram',
      'two-sum',
      'longest-substring-without-repeating-characters',
      'subarray-sum-equals-k',
    ])
      assert.ok(hashPages[4].includes('https://leetcode.com/problems/' + slug + '/'));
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
    const pq = await readFile(
      path.join(temp, 'DSA-Guide/Heaps/Priority-Queues/index.html'),
      'utf8',
    );
    assert.match(html, /rel="next" href="\/DSA-Guide\/Heaps\/Priority-Queues\/"/);
    assert.doesNotMatch(pq, /<details class="worked-solution">|leetcode\.com/);
    const heapApplications = await readFile(
      path.join(temp, 'DSA-Guide/Heaps/Applications/index.html'),
      'utf8',
    );
    for (const slug of [
      'last-stone-weight',
      'take-gifts-from-the-richest-pile',
      'kth-largest-element-in-a-stream',
    ])
      assert.ok(heapApplications.includes('https://leetcode.com/problems/' + slug + '/'));
    assert.match(html, /class="code-label">Pseudocode</);
    assert.match(pq, /class="code-label">Pseudocode</);
    assert.ok(home.includes('href="/DSA-Guide/Algorithm-Analysis/"'));

    assertSharedHeader(pq, '/DSA-Guide/Heaps/Priority-Queues/');
    const connections = await readFile(
      path.join(temp, 'DSA-Guide/Representing-Connections/index.html'),
      'utf8',
    );
    assertSharedHeader(connections, '/DSA-Guide/Representing-Connections/');
    assert.match(pq, /rel="next" href="\/DSA-Guide\/Heaps\/Applications\/"/);
    assert.match(connections, /rel="prev" href="\/DSA-Guide\/Sorting-Worked-Problems\/"/);
    assert.match(connections, /rel="next" href="\/DSA-Guide\/Graphs\/"/);
    assert.ok(home.includes('href="/DSA-Guide/Representing-Connections/"'));
    for (const section of [
      'b-edge-lists',
      'c-adjacency-matrices',
      'd-adjacency-lists',
      'e-direction-and-cost',
      'f-comparing-representations',
      'g-implementations',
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
      'Introduction-to-Algorithms',
      'Bit-Manipulation',
      'Bit-Manipulation/Applications',
      'Searching',
      'Searching/Applications',
      'Sorting-Fundamentals',
      'Efficient-Sorting',
      'Non-Comparison-Sorting',
      'Sorting-Worked-Problems',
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
      if (route === 'Introduction-to-Algorithms') {
        assert.doesNotMatch(article, /class="code-controls"/);
        assert.match(article, /rel="prev" href="\/DSA-Guide\/Tries\/Applications\/"/);
        assert.match(article, /rel="next" href="\/DSA-Guide\/Bit-Manipulation\/"/);
        continue;
      }
      assert.match(article, /data-code-default="open" open><summary class="code-label">Pseudocode/);
      assert.match(article, /data-code-default="closed"><summary class="code-label">C\+\+/);
      assert.match(article, /data-code-default="closed"><summary class="code-label">Python/);
      assert.doesNotMatch(article, /data-dsa-visualiser=|assets\/visualisers\.js/);
      if (route.endsWith('/Applications') || route === 'Sorting-Worked-Problems') {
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
    for (const [route, previous, next, count] of [
      ['Arrays/Applications', 'Arrays/Advanced-Patterns', 'Stacks-and-Queues', 3],
      ['Stacks-and-Queues/Applications', 'Stacks-and-Queues/Monotonic-Structures', 'Recursion', 6],
      ['Recursion/Applications', 'Recursion/Recursive-Algorithms', 'Node-Based-Data-Structures', 3],
      [
        'Node-Based-Data-Structures/Applications',
        'Node-Based-Data-Structures/Fast-and-Slow-Pointers',
        'Hash-Tables',
        6,
      ],
      ['Hash-Tables/Applications', 'Hash-Tables/Implementation', 'Trees', 5],
      ['Trees/Applications', 'Trees/Ordered-Collections', 'Heaps', 5],
      ['Heaps/Applications', 'Heaps/Priority-Queues', 'Tries', 3],
    ]) {
      const article = await readFile(path.join(temp, 'DSA-Guide', route, 'index.html'), 'utf8');
      assertSharedHeader(article, route);
      assert.equal((article.match(/<details class="worked-solution">/g) || []).length, count);
      assert.equal(
        (article.match(/href="https:\/\/leetcode\.com\/problems\//g) || []).length,
        count,
      );
      assert.ok(article.includes('rel="prev" href="/DSA-Guide/' + previous + '/"'));
      assert.ok(article.includes('rel="next" href="/DSA-Guide/' + next + '/"'));
    }
    for (const [old, target] of [
      ['Stacks-and-Queues/Monotonic-Applications', 'Stacks-and-Queues/Applications'],
      [
        'Node-Based-Data-Structures/Fast-and-Slow-Applications',
        'Node-Based-Data-Structures/Applications',
      ],
      ['Hash-Tables/Interview-Applications', 'Hash-Tables/Applications'],
    ]) {
      const alias = await readFile(path.join(temp, 'DSA-Guide', old, 'index.html'), 'utf8');
      assert.ok(
        alias.includes(
          'location.replace("/DSA-Guide/' + target + '/" + location.search + location.hash)',
        ),
      );
      assert.doesNotMatch(alias, /<details class="worked-solution">/);
      assert.ok(!home.includes('href="/DSA-Guide/' + old + '/"'));
    }
    const oldSorting = await readFile(
      path.join(temp, 'DSA-Guide/Non-Comparison-Sorting/Applications/index.html'),
      'utf8',
    );
    assert.match(
      oldSorting,
      /location\.replace\("\/DSA-Guide\/Sorting-Worked-Problems\/" \+ location\.search \+ location\.hash\)/,
    );
    assert.doesNotMatch(oldSorting, /<details class="worked-solution">/);
    assert.doesNotMatch(home, /href="\/DSA-Guide\/Non-Comparison-Sorting\/Applications\/"/);
    // Contextual images remain local, unmodified and attributable.
    const reviewedMedia = JSON.parse(
      await readFile(new URL('../dsa/media/manifest.json', import.meta.url), 'utf8'),
    );
    for (const id of ['sudoku', 'route-planner', 'cook']) {
      const photo = reviewedMedia[id];
      verifyPhoto(
        await readFile(new URL('../dsa/media/' + photo.filename, import.meta.url)),
        photo,
      );
    }
    const reviewedPlacements = [
      ['Sorting-Fundamentals', 'dolphin'],
      ['Tries', 'firefox-address'],
      ['Bit-Manipulation', 'permissions'],
      ['Recursion/Call-Stack', 'lldb'],
      ['Efficient-Sorting', 'hoare'],
      ['Stacks-and-Queues/Monotonic-Structures', 'wireshark'],
      ['Non-Comparison-Sorting', 'gimp'],
      ['Arrays/Advanced-Patterns', 'gimp'],
      ['Trees/Structure', 'directory-tree'],
      ['Heaps', 'dijkstra'],
      ['Probabilistic-Data-Structures', 'servers'],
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
    const contentRoot = new URL('../dsa/content/', import.meta.url);
    const sources = await readdir(contentRoot, { recursive: true, withFileTypes: true });
    const expectedRoutes = sources
      .filter((entry) => entry.isFile() && entry.name.endsWith('.md'))
      .map((entry) =>
        path
          .relative(fileURLToPath(contentRoot), path.join(entry.parentPath, entry.name))
          .split(path.sep)
          .join('/')
          .replace(/(?:^|\/)index\.md$/, '')
          .replace(/\.md$/, ''),
      )
      .sort();
    assert.deepEqual(generated.map((page) => page.key).sort(), expectedRoutes);
    assert.match(pq, /src="\/DSA-Guide\/assets\/photos\/home-router.jpg"/);
    assert.ok(
      (await readFile(path.join(temp, 'DSA-Guide/assets/photos/home-router.jpg'))).length > 0,
    );
    assert.ok(
      (await readFile(path.join(temp, 'DSA-Guide/assets/photos/edsger-dijkstra.jpg'))).length > 0,
    );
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

test('canonical guide pages follow the chapter structure conventions', async () => {
  const content = new URL('../dsa/content/', import.meta.url);
  const chapterOrders = [];
  async function visit(dir) {
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      const file = new URL(entry.name + (entry.isDirectory() ? '/' : ''), dir);
      if (entry.isDirectory()) {
        await visit(file);
        continue;
      }
      if (!entry.name.endsWith('.md')) continue;
      const route = file.pathname.slice(content.pathname.length);
      const source = await readFile(file, 'utf8');
      const [, metadata, body] = /^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/.exec(source);
      if (/^redirect:/m.test(metadata)) continue;
      assert.match(metadata, /^description:\s*\S.*$/m, route);
      if (/^[^/]+\/index\.md$/.test(route)) {
        const order = /^order: (\d+)$/m.exec(metadata);
        assert.ok(order, route);
        chapterOrders.push(Number(order[1]));
      }
      const prose = body.replace(/^~~~[^\n]*\n[\s\S]*?^~~~[ \t]*$/gm, '');
      assert.doesNotMatch(prose, /^\| Lesson\s*\|/m, route);
      const sections = [...prose.matchAll(/^## (.+)$/gm)];
      for (const [i, section] of sections.entries()) {
        assert.ok(section[1].startsWith(String.fromCharCode(65 + i) + '. '), route);
        if (/^[A-Z]\. Implementations$/.test(section[1])) {
          const end = sections[i + 1]?.index ?? prose.length;
          const implementation = prose.slice(section.index, end);
          const cpp = implementation.search(/^### C\+\+17$/m);
          const python = implementation.search(/^### Python$/m);
          assert.ok(cpp >= 0 && python > cpp, route);
        }
      }
    }
  }
  await visit(content);
  assert.deepEqual(
    chapterOrders.sort((a, b) => a - b),
    chapterOrders.map((_, i) => (i + 1) * 10),
  );
});

test('LeetCode worked problems use consistent dedicated pages and closed solutions', async () => {
  const content = new URL('../dsa/content/', import.meta.url);
  const harnesses = JSON.parse(
    await readFile(new URL('./dsa/leetcode-harnesses.json', import.meta.url), 'utf8'),
  );
  const seen = new Set();
  async function visit(dir) {
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      const file = new URL(entry.name + (entry.isDirectory() ? '/' : ''), dir);
      if (entry.isDirectory()) {
        await visit(file);
        continue;
      }
      if (!entry.name.endsWith('.md')) continue;
      const source = await readFile(file, 'utf8');
      if (!source.includes('https://leetcode.com/problems/')) continue;
      const route = file.pathname.slice(content.pathname.length);
      assert.match(
        route,
        /^(?:[^/]+\/Applications\.md|Sorting-Worked-Problems\/index\.md)$/,
        route,
      );
      const body = source.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '');
      for (const [, solution] of body.matchAll(/^::: solution Solution\n([\s\S]*?)^:::$/gm)) {
        const cpp = solution.search(/^~~~cpp\n/m);
        const python = solution.search(/^~~~python\n/m);
        assert.ok(cpp >= 0 && python > cpp, route);
        const explanation = solution.slice(0, cpp).replace(/^~~~[^\n]*\n[\s\S]*?^~~~[ \t]*$/gm, '');
        assert.match(explanation, /\$(?:[^$\n]*?)(?:O\(|\\Theta|\\Omega)/, route);
        const endOfPython = /^~~~python\n[\s\S]*?^~~~[ \t]*$/m.exec(solution.slice(python));
        assert.ok(endOfPython, route);
        assert.equal(solution.slice(python + endOfPython[0].length).trim(), '', route);
      }
      const rendered = renderMarkdown(body);
      const dom = new JSDOM(rendered.html);
      try {
        const document = dom.window.document;
        const children = [...document.body.children].filter(
          (node) => !(node.tagName === 'DIV' && node.getAttribute('aria-hidden') === 'true'),
        );
        const introEnd = children.findIndex((node) => node.tagName === 'H2');
        assert.ok(introEnd >= 1, route);
        const intro = children.slice(0, introEnd);
        assert.ok(intro.length <= 2, route);
        assert.ok(
          intro.every((node) => node.tagName === 'P'),
          route,
        );
        assert.ok(intro[0].textContent.trim().split(/\s+/).length <= 40, route);
        const sections = children.slice(introEnd);
        assert.equal(sections.length % 4, 0, route);
        for (let i = 0; i < sections.length; i += 4) {
          const [heading, link, description, solution] = sections.slice(i, i + 4);
          assert.equal(heading.tagName, 'H2', route);
          const letter = heading.querySelector('.letter');
          assert.equal(letter?.textContent, String.fromCharCode(65 + i / 4), route);
          const a = link.querySelector('a');
          assert.equal(link.tagName, 'P', route);
          assert.match(a?.textContent || '', /^LeetCode \d+ — (Easy|Medium|Hard)$/, route);
          const slug = a
            ?.getAttribute('href')
            ?.match(/^https:\/\/leetcode\.com\/problems\/([^/]+)\/$/)?.[1];
          assert.ok(slug && !seen.has(slug), route);
          seen.add(slug);
          assert.equal(description.tagName, 'P', route + ': ' + slug);
          assert.ok(description.textContent.trim().split(/\s+/).length <= 40, route + ': ' + slug);
          assert.equal(solution.tagName, 'DETAILS', route);
          assert.equal(solution.className, 'worked-solution', route);
          assert.ok(!solution.hasAttribute('open'), route);
          assert.equal(solution.querySelector(':scope > summary')?.textContent, 'Solution', route);
          assert.ok(!solution.querySelector('h2, h3'), route);
          const labels = [...solution.querySelectorAll('summary.code-label')].map(
            (node) => node.textContent,
          );
          assert.ok(labels.includes('Pseudocode'), route + ': ' + slug);
          for (const label of ['C++', 'Python']) {
            assert.equal(
              labels.filter((value) => value === label).length,
              1,
              route + ': ' + slug + ' ' + label,
            );
          }
        }
      } finally {
        dom.window.close();
      }
    }
  }
  await visit(content);
  assert.deepEqual([...seen].sort(), Object.keys(harnesses).sort());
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
    const cpp = [
      ...prepareExampleMarkdown(source, { includeTests: true }).matchAll(
        /^~~~cpp\n([\s\S]*?)^~~~/gm,
      ),
    ].map((m) => m[1]);
    const py = [
      ...prepareExampleMarkdown(source, { includeTests: true }).matchAll(
        /^~~~python\n([\s\S]*?)^~~~/gm,
      ),
    ].map((m) => m[1]);
    assert.equal(cpp.length, 3);
    assert.equal(py.length, 3);
    for (const name of ['ChainedMap', 'ProbingMap']) {
      const cppImplementation = cpp.find((code) => code.includes('class ' + name));
      const pyImplementation = py.find((code) => code.includes('class ' + name + ':'));
      assert.ok(cppImplementation && pyImplementation, name);
      const check =
        '\n#include <unordered_map>\n#include <random>\n#include <limits>\nint main(){ ' +
        name +
        ' m; std::unordered_map<int,int> oracle; std::mt19937 rng(42); m.put(4,31); m.put(12,42); m.put(20,17); m.put(12,0); assert(m.size()==3 && m.get(12)==0); assert(m.remove(4) && m.get(20)==17 && !m.remove(4)); m.remove(12); m.remove(20); m.put(std::numeric_limits<int>::min(),0); assert(m.get(std::numeric_limits<int>::min())==0); m.remove(std::numeric_limits<int>::min()); for(int i=0;i<4000;++i){ int k=int(rng()%201)-100; int v=int(rng()%51)-25; switch(rng()%3){case 0: m.put(k,v); oracle[k]=v; break; case 1: assert(m.remove(k)==(oracle.erase(k)!=0)); break; default: {auto it=oracle.find(k); auto result=m.get(k); assert(result.has_value()==(it!=oracle.end())); if(result) assert(*result==it->second); break;}} assert(m.size()==oracle.size()); for(auto [k,v]:oracle) assert(m.contains(k) && m.get(k)==v); } }\n';
      const filename = path.join(temp, name + '.cpp');
      await writeFile(filename, cppImplementation + check);
      await verifyProgram('cpp', filename, ['-std=c++17', '-Wall', '-Wextra', '-pedantic']);
      const pyCheck =
        '\nimport random\nm = ' +
        name +
        '()\nm.put(4,31)\nm.put(12,42)\nm.put(20,17)\nm.put(12,0)\nassert m.size()==3 and m.get(12)==0\nassert m.remove(4) and m.get(20)==17 and not m.remove(4)\nm.remove(12)\nm.remove(20)\nref = {}\nrng = random.Random(42)\nfor _ in range(4000):\n    k = rng.randrange(-100,101)\n    v = rng.randrange(-25,26)\n    op = rng.randrange(3)\n    if op == 0:\n        m.put(k,v)\n        ref[k]=v\n    elif op == 1:\n        assert m.remove(k)==(k in ref)\n        ref.pop(k,None)\n    else:\n        assert m.get(k)==ref.get(k)\n    assert m.size()==len(ref)\n    assert all(m.contains(k) and m.get(k)==v for k,v in ref.items())\n';
      const pyFile = path.join(temp, name + '.py');
      await writeFile(pyFile, pyImplementation + pyCheck);
      await verifyProgram('python', pyFile);
    }
    const stdFile = path.join(temp, 'standard.cpp');
    const standardCpp = cpp.find((code) => !/class (ChainedMap|ProbingMap)/.test(code));
    const standardPython = py.find((code) => !/class (ChainedMap|ProbingMap)/.test(code));
    assert.ok(standardCpp && standardPython);
    await writeFile(stdFile, standardCpp);
    await verifyProgram('cpp', stdFile, ['-std=c++17']);
    await writeFile(path.join(temp, 'standard.py'), standardPython);
    await verifyProgram('python', path.join(temp, 'standard.py'));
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

test('instructional boxes render titles and native solution disclosure', () => {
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
      const cpp = [
        ...prepareExampleMarkdown(src, { includeTests: true }).matchAll(
          /^~~~cpp\n([\s\S]*?)^~~~$/gm,
        ),
      ];
      const py = [
        ...prepareExampleMarkdown(src, { includeTests: true }).matchAll(
          /^~~~python\n([\s\S]*?)^~~~$/gm,
        ),
      ];
      assert.equal(cpp.length, 1);
      assert.equal(py.length, 1);
      const cppFile = path.join(temp, name + '.cpp');
      await writeFile(cppFile, cpp[0][1]);
      await verifyProgram('cpp', cppFile, ['-std=c++17', '-Wall', '-Wextra']);
      const pyFile = path.join(temp, name + '.py');
      await writeFile(pyFile, py[0][1]);
      await verifyProgram('python', pyFile);
    }
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
});

// Worked LeetCode submissions are exercised separately with slug-keyed harnesses.
function standaloneSource(source) {
  return source.replace(/^::: solution[^\n]*\n[\s\S]*?^:::[ \t]*$/gm, '');
}

test('stack and queue library examples execute in both languages', async () => {
  const temp = await mkdtemp(path.join(tmpdir(), 'dsa-stacks-queues-'));
  try {
    const src = await readFile(
      new URL('../dsa/content/Stacks-and-Queues/index.md', import.meta.url),
      'utf8',
    );
    const cpp = [
      ...prepareExampleMarkdown(standaloneSource(src), { includeTests: true }).matchAll(
        /^~~~cpp\n([\s\S]*?)^~~~$/gm,
      ),
    ].map((m) => m[1]);
    const py = [
      ...prepareExampleMarkdown(standaloneSource(src), { includeTests: true }).matchAll(
        /^~~~python\n([\s\S]*?)^~~~$/gm,
      ),
    ].map((m) => m[1]);
    assert.equal(cpp.length, 1);
    assert.equal(py.length, 1);
    for (let i = 0; i < cpp.length; i++) {
      const cf = path.join(temp, 'example' + i + '.cpp');
      await writeFile(cf, cpp[i]);
      await verifyProgram('cpp', cf, ['-std=c++17', '-Wall', '-Wextra']);
      const pf = path.join(temp, 'example' + i + '.py');
      await writeFile(pf, py[i]);
      await verifyProgram('python', pf);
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

test('linked list implementations execute in C++17 and Python', async () => {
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
      [
        ...prepareExampleMarkdown(standaloneSource(s), { includeTests: true }).matchAll(
          /^~~~cpp\n([\s\S]*?)^~~~$/gm,
        ),
      ].map((m) => m[1]),
    );
    const py = pages.flatMap((s) =>
      [
        ...prepareExampleMarkdown(standaloneSource(s), { includeTests: true }).matchAll(
          /^~~~python\n([\s\S]*?)^~~~$/gm,
        ),
      ].map((m) => m[1]),
    );
    assert.equal(cpp.length, 2);
    assert.equal(py.length, 2);
    for (let i = 0; i < cpp.length; i++) {
      const cf = path.join(temp, 'example' + i + '.cpp');
      await writeFile(cf, cpp[i]);
      await verifyProgram('cpp', cf, ['-std=c++17', '-Wall', '-Wextra']);
      const pf = path.join(temp, 'example' + i + '.py');
      await writeFile(pf, py[i]);
      await verifyProgram('python', pf);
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

test('tree traversal, BST and AVL implementations execute in C++17 and Python', async () => {
  const temp = await mkdtemp(path.join(tmpdir(), 'dsa-trees-'));
  try {
    const pages = await Promise.all(
      ['Traversal', 'Binary-Search-Trees', 'AVL-Trees', 'Ordered-Collections'].map((name) =>
        readFile(new URL('../dsa/content/Trees/' + name + '.md', import.meta.url), 'utf8'),
      ),
    );
    const cpp = pages.flatMap((s) =>
      [
        ...prepareExampleMarkdown(standaloneSource(s), { includeTests: true }).matchAll(
          /^~~~cpp\n([\s\S]*?)^~~~$/gm,
        ),
      ].map((m) => m[1]),
    );
    const py = pages.flatMap((s) =>
      [
        ...prepareExampleMarkdown(standaloneSource(s), { includeTests: true }).matchAll(
          /^~~~python\n([\s\S]*?)^~~~$/gm,
        ),
      ].map((m) => m[1]),
    );
    // Three tree implementations and two ordered-collection examples per language.
    assert.equal(cpp.length, 5);
    assert.equal(py.length, 5);
    for (let i = 0; i < cpp.length; i++) {
      const cf = path.join(temp, 'example' + i + '.cpp');
      await writeFile(cf, cpp[i]);
      await verifyProgram('cpp', cf, ['-std=c++17', '-Wall', '-Wextra']);
      const pf = path.join(temp, 'example' + i + '.py');
      await writeFile(pf, py[i]);
      await verifyProgram('python', pf);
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
  const src = await readFile(
    new URL('../dsa/content/Representing-Connections/index.md', import.meta.url),
    'utf8',
  );
  const cpp = [
    ...prepareExampleMarkdown(src, { includeTests: true }).matchAll(/^~~~cpp\n([\s\S]*?)^~~~$/gm),
  ].map((m) => m[1]);
  const py = [
    ...prepareExampleMarkdown(src, { includeTests: true }).matchAll(
      /^~~~python\n([\s\S]*?)^~~~$/gm,
    ),
  ].map((m) => m[1]);
  assert.equal(cpp.length, 2);
  assert.equal(py.length, 2);
  for (let i = 0; i < cpp.length; i++) {
    await executeExample({ cpp: cpp[i], py: py[i] });
  }
});

test('recursion examples execute in C++17 and Python', async () => {
  const temp = await mkdtemp(path.join(tmpdir(), 'dsa-recursion-'));
  try {
    const pages = await Promise.all(
      ['Understanding-Recursion', 'Call-Stack', 'Recursive-Algorithms'].map((name) =>
        readFile(new URL('../dsa/content/Recursion/' + name + '.md', import.meta.url), 'utf8'),
      ),
    );
    const cpp = pages.flatMap((s) =>
      [
        ...prepareExampleMarkdown(standaloneSource(s), { includeTests: true }).matchAll(
          /^~~~cpp\n([\s\S]*?)^~~~$/gm,
        ),
      ].map((m) => m[1]),
    );
    const py = pages.flatMap((s) =>
      [
        ...prepareExampleMarkdown(standaloneSource(s), { includeTests: true }).matchAll(
          /^~~~python\n([\s\S]*?)^~~~$/gm,
        ),
      ].map((m) => m[1]),
    );
    assert.equal(cpp.length, 3);
    assert.equal(py.length, 3);
    for (let i = 0; i < cpp.length; i++) {
      const cf = path.join(temp, 'example' + i + '.cpp');
      await writeFile(cf, cpp[i]);
      await verifyProgram('cpp', cf, ['-std=c++17', '-Wall', '-Wextra']);
      const pf = path.join(temp, 'example' + i + '.py');
      await writeFile(pf, py[i]);
      await verifyProgram('python', pf);
    }
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
});

// Keep compiler parallelism bounded on small CI runners. Each subtest owns
// its files, and the parent awaits every child before Node reports the result.
const exampleConcurrency = 2;

async function collectExamples(routes, expectedCount) {
  const examples = [];
  const selected = process.env.DSA_CHANGED_ROUTES
    ? JSON.parse(process.env.DSA_CHANGED_ROUTES)
    : null;
  for (const route of routes) {
    if (selected && !selected.includes(route)) continue;
    const source = await readFile(new URL('../dsa/content/' + route, import.meta.url), 'utf8');
    const cpp = [
      ...prepareExampleMarkdown(source, { includeTests: true }).matchAll(
        /^~~~cpp\n([\s\S]*?)^~~~$/gm,
      ),
    ].map((m) => m[1]);
    const py = [
      ...prepareExampleMarkdown(source, { includeTests: true }).matchAll(
        /^~~~python\n([\s\S]*?)^~~~$/gm,
      ),
    ].map((m) => m[1]);
    assert.ok(cpp.length >= expectedCount(route), route + ': missing existing examples');
    if (route === 'Non-Comparison-Sorting/index.md') {
      assert.equal(cpp.length, 2);
      assert.equal(py.length, 4);
      const identity = cpp.pop();
      assert.match(cpp[0], /int main\(\) \{/);
      cpp[0] = cpp[0].replace(
        'int main() {',
        'int main() {\nauto identitySnippet = ' + identity + '; assert(identitySnippet(7)==7);',
      );
      py[0] +=
        '\nplace = 10\nn = 2\nassert (' +
        py[1] +
        ')(7)==7\nassert (' +
        py[2] +
        ')(123)==2\n' +
        py[3] +
        '\nassert buckets[0] is not buckets[1]\n';
      py.splice(1);
    }
    assert.equal(py.length, cpp.length + Number(route === 'Dynamic-Programming/index.md'), route);
    for (let i = 0; i < py.length; i++) {
      examples.push({ name: route + ' example ' + (i + 1), cpp: cpp[i], py: py[i] });
    }
  }
  return examples;
}

async function executeExample({ cpp, py }) {
  const temp = await mkdtemp(path.join(tmpdir(), 'dsa-example-'));
  try {
    const cf = path.join(temp, 'example.cpp');

    const pf = path.join(temp, 'example.py');
    if (cpp !== undefined) {
      await writeFile(cf, cpp);
      await verifyProgram('cpp', cf, ['-std=c++17', '-O2', '-Wall', '-Wextra']);
    }
    await writeFile(pf, py);
    await verifyProgram('python', pf);
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
}

test(
  'bulk standalone curriculum examples run in C++17 and Python',
  { concurrency: exampleConcurrency },
  async (t) => {
    const routes = [
      'Tries/index.md',
      'Sorting-Fundamentals/index.md',
      'Efficient-Sorting/index.md',
      'Non-Comparison-Sorting/index.md',
      'Graphs/index.md',
      'Greedy-Algorithms/index.md',
      'Shortest-Paths/index.md',
      'Disjoint-Set-Union/index.md',
      'Minimum-Spanning-Trees/index.md',
      'Dynamic-Programming/index.md',
      'Backtracking-and-Search/index.md',
      'Probabilistic-Data-Structures/index.md',
      'Computational-Complexity/index.md',
    ];
    const examples = await collectExamples(routes, () => 1);
    await Promise.all(
      examples.map((example) => t.test(example.name, () => executeExample(example))),
    );
  },
);

test(
  'six integrated chapter extensions execute in C++17 and Python',
  { concurrency: exampleConcurrency },
  async (t) => {
    const routes = [
      'Arrays/Advanced-Patterns.md',
      'Stacks-and-Queues/Monotonic-Structures.md',
      'Node-Based-Data-Structures/Fast-and-Slow-Pointers.md',
      'Trees/Red-Black-Trees.md',
      'Bit-Manipulation/index.md',
      'Searching/index.md',
    ];
    const examples = await collectExamples(routes, () => 1);
    await Promise.all(
      examples.map((example) => t.test(example.name, () => executeExample(example))),
    );
  },
);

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
      assert.doesNotMatch(
        source,
        /\b(?:Haese|SACE|Bhargava|Grokking Algorithms|Mathematical Methods|Specialist Mathematics|General Mathematics|year (?:11|12))\b/i,
        url.pathname + ': explain mathematical concepts directly',
      );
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
  const rendered = renderMarkdown(
    'Bit $i$ has place value $2^i$. C++ uses \x60uint32_t\x60.\n\nTime is $O(VE+V)$.',
  ).html;
  assert.match(rendered, /class="katex"/);
  assert.match(rendered, /<code>uint32_t<\/code>/);
  assert.doesNotMatch(rendered, /<p>[^<]*Time is O\(VE\+V\)/);
});

test('priority queue examples execute in C++17 and Python', async () => {
  const source = prepareExampleMarkdown(
    standaloneSource(
      await readFile(new URL('../dsa/content/Heaps/Priority-Queues.md', import.meta.url), 'utf8'),
    ),
    { includeTests: true },
  );
  const cpp = [...source.matchAll(/^~~~cpp\n([\s\S]*?)^~~~$/gm)].map((m) => m[1]);
  const py = [...source.matchAll(/^~~~python\n([\s\S]*?)^~~~$/gm)].map((m) => m[1]);
  assert.equal(cpp.length, 3);
  assert.equal(py.length, 3);
  for (let i = 0; i < cpp.length; i++) {
    await executeExample({ cpp: cpp[i], py: py[i] });
  }
});

test('hidden Markdown tests and continuation fences produce one clean code listing', () => {
  const source = [
    '~~~python',
    'def f():',
    '    return 1',
    '~~~',
    '',
    '~~~python-test',
    'assert f() == 1',
    '~~~',
    '',
    '~~~python-continue',
    'value = f()',
    '~~~',
    '',
    '~~~python-test',
    'assert value == 1',
    '~~~',
  ].join('\n');
  const { html } = renderMarkdown(source);
  assert.equal((html.match(/class="code-block"/g) || []).length, 1);
  assert.doesNotMatch(html, /assert|python-test|python-continue/);
  assert.match(html, /value/);
  const executable = prepareExampleMarkdown(source, { includeTests: true });
  assert.equal(
    executable,
    '~~~python\ndef f():\n    return 1\nassert f() == 1\nvalue = f()\nassert value == 1\n~~~',
  );
  assert.throws(() => renderMarkdown('~~~python-test\nassert False\n~~~'), /Orphan/);
  assert.throws(() => renderMarkdown(source.replace('python-test', 'cpp-test')), /Invalid/);
  assert.throws(() => renderMarkdown(source.replace('python-test', 'python-continue')), /Invalid/);
  assert.throws(() => renderMarkdown(source.slice(0, -3)), /Unclosed/);
});

test('guide implementations display no assertions while hidden tests are retained', async () => {
  const root = new URL('../dsa/content/', import.meta.url);
  let hidden = 0;
  async function audit(dir) {
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      const url = new URL(entry.name + (entry.isDirectory() ? '/' : ''), dir);
      if (entry.isDirectory()) {
        await audit(url);
        continue;
      }
      if (!entry.name.endsWith('.md')) continue;
      const source = await readFile(url, 'utf8');
      const visible = prepareExampleMarkdown(source);
      const full = prepareExampleMarkdown(source, { includeTests: true });
      for (const [, code] of visible.matchAll(/^~~~(?:cpp|python)\n([\s\S]*?)^~~~$/gm)) {
        assert.doesNotMatch(code, /\bassert\b/, url.pathname);
      }
      if (/^~~~(?:cpp|python)-test$/m.test(source)) {
        assert.match(full, /\bassert\b/, url.pathname);
        const { html } = renderMarkdown(source.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, ''));
        for (const [, code] of html.matchAll(/<pre><code>([\s\S]*?)<\/code><\/pre>/g)) {
          assert.doesNotMatch(code, /\bassert\b/, url.pathname);
        }
        hidden++;
      }
    }
  }
  await audit(root);
  assert.ok(hidden > 0);
});

test('sort animation traces preserve the input and finish in numeric order', async () => {
  const { sortTrace } = await import('./dsa/sort-trace.mjs');
  for (const algorithm of ['selection', 'bubble', 'insertion', 'heap', 'radix']) {
    for (const values of [
      [5, 2, 4, 1],
      [10, 0, 10, 2],
      [1, 1],
      [999, 300, 2, 50],
    ]) {
      const expected = [...values];
      const frames = sortTrace({ algorithm, values });
      assert.deepEqual(values, expected);
      assert.deepEqual(frames[0].values, expected);
      assert.deepEqual(
        frames.at(-1).values,
        expected.sort((a, b) => a - b),
      );
      assert.ok(
        frames.every((f) => f.caption && f.highlight.every((i) => i >= 0 && i < values.length)),
      );
    }
  }
  assert.deepEqual(
    sortTrace({ algorithm: 'radix', values: [170, 45, 75, 90, 2, 802] })[1].values,
    [170, 90, 2, 802, 45, 75],
  );
  assert.throws(() => sortTrace({ algorithm: 'bubble', values: [0, -1] }));
  assert.throws(() => sortTrace({ algorithm: 'unknown', values: [1, 2] }));
});
test('sort animation loops, pauses, steps and respects reduced motion', async () => {
  const { html, diagrams } = renderMarkdown(
    '~~~sort-animation\n{"algorithm":"bubble","values":[2,1]}\n~~~',
  );
  assert.ok(diagrams.size > 1);
  const code = await readFile(new URL('../dsa/sort-player.js', import.meta.url), 'utf8');
  for (const reduced of [true, false]) {
    const dom = new JSDOM(html, { pretendToBeVisual: true, runScripts: 'outside-only' });
    const w = dom.window;
    w.matchMedia = () => ({ matches: reduced, addEventListener() {} });
    let tick = null;
    w.setTimeout = (fn) => {
      tick = fn;
      return 1;
    };
    w.clearTimeout = () => {
      tick = null;
    };
    w.eval(code);
    const frames = [...w.document.querySelectorAll('[data-sort-frame]')];
    const [back, play, next] = w.document.querySelectorAll('button');
    assert.equal(tick === null, reduced);
    if (reduced) play.click();
    for (let i = 0; i < frames.length; i++) {
      assert.equal(frames[i].hidden, false);
      tick();
    }
    assert.equal(frames[0].hidden, false);
    play.click();
    assert.equal(tick, null);
    back.click();
    assert.equal(frames.at(-1).hidden, false);
    next.click();
    assert.equal(frames[0].hidden, false);
    assert.equal(tick, null);
    w.close();
  }
});
