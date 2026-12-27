import { readFileSync } from 'node:fs';
import { readFile, writeFile, readdir, mkdir, rm, cp, copyFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Marked } from 'marked';
import { prepareExampleMarkdown } from './dsa/example-tests.mjs';
import katex from 'katex';
import { contextMarkup, publishPhotos } from './dsa/context.mjs';
import { sortTrace } from './dsa/sort-trace.mjs';
import { heapTikz, rawTikz, diagramId } from './dsa/tikz.mjs';
import { diagramDisplayWidth, sizeDiagramImages } from './dsa/diagram-sizing.mjs';
import {
  compileCachedDiagram,
  configuredDiagramCache,
  readCachedDiagram,
} from './dsa/diagram-cache.mjs';
import hljs from 'highlight.js/lib/core';
import cpp from 'highlight.js/lib/languages/cpp';
import python from 'highlight.js/lib/languages/python';

hljs.registerLanguage('cpp', cpp);
hljs.registerLanguage('python', python);

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const prefix = '/DSA-Guide/';
const origin = 'https://timpham622.github.io';
const escape = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (ch) =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      })[ch],
  );
const urlFor = (key) => prefix + (key ? key + '/' : '');
const slug = (text) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'section';

// Markdown rendering and supported teaching blocks.
function safeUrl(value) {
  const href = String(value || '').trim();
  // Reject control characters and backslashes before validating link schemes.
  // eslint-disable-next-line no-control-regex
  if (/[\u0000-\u001f\u007f\\]/.test(href) || href.startsWith('//')) return '';
  if (/^[a-z][a-z0-9+.-]*:/i.test(href) && !/^(https?:|mailto:)/i.test(href)) return '';
  return href;
}

function diagramMarkup(diagram, diagrams) {
  const id = diagramId(diagram.source);
  diagrams.set(id, diagram.source);
  return (
    '<figure class="tikz-figure"><img src="' +
    prefix +
    'assets/diagrams/' +
    id +
    '.svg" alt="' +
    escape(diagram.alt) +
    '" loading="lazy">' +
    (diagram.caption ? '<figcaption>' + escape(diagram.caption) + '</figcaption>' : '') +
    '</figure>'
  );
}

function arrayVisualiserMarkup() {
  const actions = [
    ['append', 'Append'],
    ['insert', 'Insert at index'],
    ['erase', 'Delete at index'],
    ['pop', 'Pop last'],
    ['read', 'Read index'],
    ['update', 'Update index'],
    ['find', 'Search value'],
    ['size', 'Size'],
    ['empty', 'Empty?'],
    ['capacity', 'Capacity'],
    ['reset', 'Reset'],
  ];
  const buttons = actions
    .map(
      ([action, label]) =>
        '<button type="button" data-viz-action="' + action + '">' + label + '</button>',
    )
    .join('');
  return (
    '<section class="dsa-visualiser viz-dynamic-array" data-dsa-visualiser="dynamic-array" aria-label="Dynamic array visualiser">' +
    '<div class="viz-title">Dynamic array visualiser</div>' +
    '<p data-viz-fallback>Enable JavaScript to try the interactive operations. The static diagrams above explain indexing, shifts and capacity.</p>' +
    '<div data-viz-controls hidden>' +
    '<p>Enter a value or a zero-based index, then choose an operation. Read and update require an existing index; insert also accepts the current length. Amber marks visited or shifted entries; a burgundy outline marks the selected entry.</p>' +
    '<div class="viz-toolbar"><label>Value <input data-viz-value type="number" step="1" inputmode="numeric" placeholder="e.g. 7"></label>' +
    '<label>Index <input data-viz-index type="number" min="0" step="1" inputmode="numeric" value="0"></label>' +
    buttons +
    '</div>' +
    '<div class="viz-view"><ol class="viz-items" data-viz-items aria-label="Array slots by index"></ol></div>' +
    '<div class="viz-size" data-viz-size>Size: 0 · Model capacity: 0 · Empty: true</div>' +
    '<p class="viz-status" data-viz-status role="status">The array is empty.</p>' +
    '<div class="viz-array-api"><div><strong>C++17 vector</strong><code data-viz-cpp>std::vector&lt;int&gt; a;</code></div>' +
    '<div><strong>Python list</strong><code data-viz-python>a = []</code></div></div>' +
    '<div class="viz-history-title">Operation history</div><ol class="viz-history" data-viz-history aria-label="Operation history"><li>No operations yet.</li></ol>' +
    '<p class="viz-hint">The teaching model doubles capacity from 1 to 2, 4, 8 and 16; it never shrinks automatically. This is not the allocation policy of C++ vectors or Python lists. Python has no public list-capacity API. The display accepts at most 12 stored integers (C++ int range); spare slots are not valid elements. Reset starts a new empty array and clears history.</p></div></section>'
  );
}

function visualiserMarkup(value) {
  const kind = value.trim();
  if (kind === 'dynamic-array') return arrayVisualiserMarkup();
  const linkedActions = [
    ['insert', 'Insert at index'],
    ['erase', 'Delete at index'],
    ['read', 'Read index'],
    ['find', 'Search value'],
  ];
  const specs = {
    'singly-linked': { title: 'Singly linked list', order: 'Head to tail', actions: linkedActions },
    'doubly-linked': { title: 'Doubly linked list', order: 'Head to tail', actions: linkedActions },
    stack: {
      title: 'Stack',
      order: 'Top to bottom',
      actions: [
        ['push', 'Push'],
        ['pop', 'Pop'],
        ['top', 'Peek (top)'],
      ],
    },
    queue: {
      title: 'Queue',
      order: 'Front to back',
      actions: [
        ['enqueue', 'Enqueue'],
        ['dequeue', 'Dequeue'],
        ['front', 'Peek (front)'],
      ],
    },
    deque: {
      title: 'Deque',
      order: 'Front to back',
      actions: [
        ['push-front', 'Push front'],
        ['push-back', 'Push back'],
        ['pop-front', 'Pop front'],
        ['pop-back', 'Pop back'],
        ['front', 'Peek front'],
        ['back', 'Peek back'],
      ],
    },
  };
  if (!Object.hasOwn(specs, kind)) throw new Error('Unknown interactive visualiser: ' + kind);
  const spec = specs[kind];
  const linked = kind === 'singly-linked' || kind === 'doubly-linked';
  const buttons = [...spec.actions, ['size', 'Size'], ['empty', 'Empty?'], ['reset', 'Reset']]
    .map(
      ([action, label]) =>
        '<button type="button" data-viz-action="' + action + '">' + label + '</button>',
    )
    .join('');
  return (
    '<section class="dsa-visualiser viz-' +
    kind +
    '" data-dsa-visualiser="' +
    kind +
    '" aria-label="' +
    spec.title +
    ' visualiser">' +
    '<div class="viz-title">' +
    spec.title +
    ' visualiser</div>' +
    '<p data-viz-fallback>Enable JavaScript to try the interactive operations. The static diagram and explanation above show the same ordering rule.</p>' +
    '<div data-viz-controls hidden><p>Enter an integer, then choose an operation. The display starts empty and updates immediately. Up to 12 items can be displayed.</p>' +
    (linked
      ? '<p>Indices start at 0. Insert accepts indices 0 through Size; delete and read require an existing index. Search uses the value only. Amber marks visited nodes; burgundy outlines the result or new node. Each node has a stable demonstration ID, not a memory address.</p>'
      : '') +
    '<div class="viz-toolbar"><label>Value <input data-viz-value type="number" step="1" inputmode="numeric" placeholder="e.g. 7"></label>' +
    (linked
      ? '<label>Index <input data-viz-index type="number" min="0" step="1" inputmode="numeric" value="0"></label>'
      : '') +
    buttons +
    '</div>' +
    '<div class="viz-view"><ol class="viz-items" data-viz-items aria-label="' +
    spec.order +
    '"></ol></div>' +
    '<div class="viz-size" data-viz-size>Size: 0 · Empty: true</div>' +
    '<p class="viz-status" data-viz-status role="status">The collection is empty.</p>' +
    '<div class="viz-history-title">Operation history</div><ol class="viz-history" data-viz-history aria-label="Operation history"><li>No operations yet.</li></ol>' +
    '<p class="viz-hint">Reset clears the collection and history. The boxes show the logical order, not how the library stores or moves items in memory.</p></div></section>'
  );
}

export function renderMarkdown(source) {
  const headings = [],
    used = new Set(),
    diagrams = new Map(),
    photos = new Set();
  let examples = 0;
  const math = (value, displayMode) =>
    katex.renderToString(value, { displayMode, throwOnError: true, trust: false });
  const md = new Marked();
  md.use({
    gfm: true,
    renderer: {
      heading({ tokens, depth, text }) {
        const base = slug(text);
        let id = base,
          suffix = 2;
        while (used.has(id)) id = base + '-' + suffix++;
        used.add(id);
        const content = this.parser.parseInline(tokens);
        if (depth === 2 || depth === 3) headings.push({ id, text, depth });
        const letter = depth === 2 && /^([A-Z])\.\s+/.exec(content);
        if (letter)
          return (
            '<h2 id="' +
            id +
            '" class="section-heading"><span class="letter">' +
            letter[1] +
            '</span><span>' +
            content.slice(letter[0].length) +
            '</span></h2>'
          );
        return '<h' + depth + ' id="' + id + '">' + content + '</h' + depth + '>';
      },
      html({ text, block }) {
        // A retired heading keeps its deep link without adding a TOC entry.
        // Accept only a standalone comment containing a normal slug.
        const anchor = block && /^<!-- dsa-anchor: ([a-z0-9]+(?:-[a-z0-9]+)*) -->\s*$/.exec(text);
        if (anchor) {
          const id = anchor[1];
          if (used.has(id)) throw new Error('Duplicate DSA anchor: ' + id);
          used.add(id);
          return '<div id="' + id + '" aria-hidden="true"></div>\n';
        }
        if (/<\s*(svg|img)\b/i.test(text))
          throw new Error('DSA diagrams must use TikZ fences, not raw SVG or image tags');
        return escape(text);
      },
      link({ href, title, tokens }) {
        const content = this.parser.parseInline(tokens);
        const target = safeUrl(href);
        return target
          ? '<a href="' +
              escape(target) +
              '"' +
              (title ? ' title="' + escape(title) + '"' : '') +
              '>' +
              content +
              '</a>'
          : content;
      },
      image({ href }) {
        throw new Error('DSA diagrams must use TikZ fences, not Markdown image embeds: ' + href);
      },
      code({ text, lang }) {
        const language = (lang || 'text').trim().split(/\s+/)[0];
        if (/^(cpp|python)-(test|continue)$/.test(language))
          throw new Error('Unprocessed example fence: ' + language);
        if (language === 'heap' || language === 'array') {
          const spec = JSON.parse(text);
          return diagramMarkup(
            heapTikz(language === 'array' ? { ...spec, arrayOnly: true } : spec),
            diagrams,
          );
        }
        if (language === 'sort-animation') {
          const spec = JSON.parse(text);
          const frames = sortTrace(spec);
          return (
            '<section class="sort-player" data-sort-player aria-label="' +
            escape(spec.algorithm) +
            ' sort animation">' +
            frames
              .map(
                (frame, i) =>
                  '<div data-sort-frame' +
                  (i ? ' hidden' : '') +
                  '>' +
                  diagramMarkup(heapTikz({ ...frame, arrayOnly: true }), diagrams) +
                  '</div>',
              )
              .join('') +
            '<div class="sort-controls" hidden><button type="button">Previous</button> <button type="button">Pause</button> <button type="button">Next</button></div></section>'
          );
        }
        if (language === 'visualiser') return visualiserMarkup(text);
        if (language === 'context') return contextMarkup(JSON.parse(text), photos, prefix);
        if (language === 'tikz')
          return diagramMarkup(rawTikz(text, (lang || '').trim().slice(4).trim()), diagrams);
        if (language === 'svg') throw new Error('Use TikZ for diagrams, not SVG fences');
        const canonical = language === 'c++' ? 'cpp' : language === 'py' ? 'python' : language;
        const highlighted = hljs.getLanguage(canonical)
          ? hljs.highlight(text, { language: canonical, ignoreIllegals: true }).value
          : escape(text);
        const name =
          { cpp: 'C++', python: 'Python', pseudocode: 'Pseudocode', text: 'Output' }[canonical] ||
          canonical;
        const lines = text
          .split('\n')
          .map((_, i) => i + 1)
          .join('\n');
        const defaultOpen = canonical === 'pseudocode' || canonical === 'text';
        return (
          '<details class="code-block" data-code-default="' +
          (defaultOpen ? 'open' : 'closed') +
          '"' +
          (defaultOpen ? ' open' : '') +
          '><summary class="code-label">' +
          escape(name) +
          '</summary><div class="code-scroll" tabindex="0"><pre class="line-numbers" aria-hidden="true">' +
          lines +
          '</pre><pre><code>' +
          highlighted +
          '</code></pre></div></details>'
        );
      },
    },
    extensions: [
      {
        name: 'displayMath',
        level: 'block',
        start(src) {
          return src.search(/(?:^|\n)\$\$[ \t]*\n/);
        },
        tokenizer(src) {
          const match = /^\$\$[ \t]*\n([\s\S]+?)\n\$\$[ \t]*(?:\n|$)/.exec(src);
          if (match) return { type: 'displayMath', raw: match[0], value: match[1] };
        },
        renderer(token) {
          return math(token.value, true);
        },
      },
      {
        name: 'inlineMath',
        level: 'inline',
        start(src) {
          return src.indexOf('$');
        },
        tokenizer(src) {
          const match = /^\$(?!\$)([^$\n]+?)\$/.exec(src);
          if (match) return { type: 'inlineMath', raw: match[0], value: match[1] };
        },
        renderer(token) {
          return math(token.value, false);
        },
      },
      {
        name: 'callout',
        level: 'block',
        start(src) {
          return src.search(/(?:^|\n):::[ \t]+(?:example|definition|rule|note|why|solution)\b/);
        },
        tokenizer(src) {
          const match =
            /^:::[ \t]+(example|definition|rule|note|why|solution)(?:[ \t]+([^\n]+))?\n([\s\S]*?)\n:::[ \t]*(?:\n|$)/.exec(
              src,
            );
          if (match)
            return {
              type: 'callout',
              raw: match[0],
              kind: match[1],
              title: (match[2] || '').trim(),
              tokens: this.lexer.blockTokens(match[3]),
            };
        },
        renderer(token) {
          if (token.kind === 'solution') {
            return (
              '<details class="worked-solution"><summary>' +
              escape(token.title || 'Show worked solution') +
              '</summary><div class="solution-body">' +
              this.parser.parse(token.tokens) +
              '</div></details>'
            );
          }
          const name = {
            example: 'Example ' + (token.kind === 'example' ? ++examples : examples),
            definition: 'Definition',
            rule: 'Rule',
            note: 'Note',
            why: 'Why does this work?',
          }[token.kind];
          return (
            '<section class="callout ' +
            token.kind +
            '"><header>' +
            name +
            (token.title ? ' — ' + escape(token.title) : '') +
            '</header><div class="inside">' +
            this.parser.parse(token.tokens) +
            '</div></section>'
          );
        },
      },
    ],
  });
  // Split only at a top-level heading token, never inside a code fence or callout.
  // Rendering the two parts in order preserves heading IDs and example numbering.
  const tokens = md.lexer(prepareExampleMarkdown(source));
  const firstSection = tokens.findIndex(
    (token) => token.type === 'heading' && (token.depth === 2 || token.depth === 3),
  );
  const leadHtml = firstSection > 0 ? md.parser(tokens.slice(0, firstSection)) : '';
  const sectionHtml = md.parser(firstSection > 0 ? tokens.slice(firstSection) : tokens);
  return { html: leadHtml + sectionHtml, leadHtml, sectionHtml, headings, diagrams, photos };
}

// Source discovery and page metadata.
function parsePage(content, key, sourcePath) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(content);
  if (!match) throw new Error('Missing front matter: ' + sourcePath);
  const meta = {};
  for (const line of match[1].split(/\r?\n/)) {
    if (!line.trim()) continue;
    const pair = /^(title|group|order|description|redirect):\s*(.*?)\s*$/.exec(line);
    if (!pair || Object.hasOwn(meta, pair[1]))
      throw new Error('Invalid or repeated front matter: ' + sourcePath + ': ' + line);
    meta[pair[1]] = pair[2];
  }
  if (!meta.title) throw new Error('Missing title: ' + sourcePath);
  const order = meta.order === undefined ? 100 : Number(meta.order);
  if (!Number.isInteger(order)) throw new Error('Invalid order: ' + sourcePath);
  return {
    ...meta,
    key,
    sourcePath,
    order,
    parent: key.includes('/') ? key.slice(0, key.lastIndexOf('/')) : '',
    ...renderMarkdown(content.slice(match[0].length)),
  };
}

async function discover(directory, relative = '') {
  const files = [];
  const entries = await readdir(path.join(directory, relative), { withFileTypes: true });
  for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
    const location = relative ? relative + '/' + entry.name : entry.name;
    if (entry.isDirectory()) {
      if (!/^[A-Za-z0-9][A-Za-z0-9-]*$/.test(entry.name))
        throw new Error('Invalid chapter folder: ' + location);
      files.push(...(await discover(directory, location)));
    } else if (entry.isFile() && entry.name.endsWith('.md')) {
      const name = entry.name.slice(0, -3);
      if (!/^[A-Za-z0-9][A-Za-z0-9-]*$/.test(name))
        throw new Error('Invalid Markdown filename: ' + location);
      const key = name === 'index' ? relative : (relative ? relative + '/' : '') + name;
      files.push(parsePage(await readFile(path.join(directory, location), 'utf8'), key, location));
    }
  }
  return files;
}
const sortPages = (a, b) => a.order - b.order || a.title.localeCompare(b.title);
const childrenOf = (pages, key) => pages.filter((p) => p.key && p.parent === key).sort(sortPages);

// Navigation and page layout.
function pageLink(page, current) {
  return (
    '<a href="' +
    urlFor(page.key) +
    '"' +
    (page.key === current ? ' aria-current="page"' : '') +
    '>' +
    escape(page.title) +
    '</a>'
  );
}
function navBranch(page, pages, current) {
  const children = childrenOf(pages, page.key);
  if (!children.length) return '<li>' + pageLink(page, current) + '</li>';
  return (
    '<li><details open data-nav-key="' +
    escape('chapter:' + page.key) +
    '"><summary>' +
    escape(page.title) +
    '</summary><ul><li>' +
    pageLink(page, current) +
    '</li>' +
    children.map((child) => navBranch(child, pages, current)).join('') +
    '</ul></details></li>'
  );
}
function navGroup(name, key, content) {
  return (
    '<details class="nav-group" open data-nav-key="' +
    escape(key) +
    '"><summary>' +
    escape(name) +
    '</summary><ul>' +
    content +
    '</ul></details>'
  );
}
// All routes use this single shared header, including the guide index and new lessons.
export const guideHeader = readFileSync(
  path.join(root, 'dsa/templates/header.html'),
  'utf8',
).trim();

export function assertSharedHeader(html, route) {
  const headerStart = html.indexOf(guideHeader);
  const shellStart = html.indexOf('<div class="shell">');
  if (
    !guideHeader.startsWith('<header class="guide-header">') ||
    !guideHeader.endsWith('</header>') ||
    headerStart < 0 ||
    shellStart < 0 ||
    headerStart >= shellStart ||
    html.indexOf(guideHeader, headerStart + guideHeader.length) !== -1 ||
    (html.match(/<header class="guide-header">/g) || []).length !== 1
  ) {
    throw new Error('Missing, duplicated or misplaced shared DSA header: ' + route);
  }
}

function sidebar(pages, current) {
  const groups = new Map();
  for (const chapter of childrenOf(pages, '')) {
    const group = chapter.group || 'Topics';
    if (!groups.has(group)) groups.set(group, []);
    groups.get(group).push(chapter);
  }
  return (
    '<aside class="sidebar"><button type="button" class="sidebar-toggle" aria-controls="guide-navigation" aria-expanded="true" hidden>« <span>Hide navigation</span></button>' +
    '<nav id="guide-navigation" aria-label="Guide navigation">' +
    [...groups]
      .map(([group, chapters]) =>
        navGroup(
          group,
          'group:' + group,
          chapters.map((chapter) => navBranch(chapter, pages, current)).join(''),
        ),
      )
      .join('') +
    navGroup(
      'Elsewhere',
      'elsewhere',
      '<li><a href="/">Tim Pham</a></li><li><a href="https://github.com/TimPham622/TimPham622.github.io/tree/main/dsa">Source files</a></li>',
    ) +
    '</nav></aside>'
  );
}

function toc(headings) {
  if (!headings.length) return '';
  const groups = [];
  for (const heading of headings) {
    if (heading.depth === 2 || !groups.length) groups.push({ ...heading, children: [] });
    else groups.at(-1).children.push(heading);
  }
  const link = (h) => '<a href="#' + h.id + '">' + escape(h.text) + '</a>';
  return (
    '<details class="toc" open><summary>Contents <span class="toc-hide">[hide]</span><span class="toc-show">[show]</span></summary><nav aria-label="On this page"><ol>' +
    groups
      .map(
        (h) =>
          '<li>' +
          link(h) +
          (h.children.length
            ? '<ol>' + h.children.map((c) => '<li>' + link(c) + '</li>').join('') + '</ol>'
            : '') +
          '</li>',
      )
      .join('') +
    '</ol></nav></details>'
  );
}
function directory(page, pages) {
  const children = childrenOf(pages, page.key);
  if (!children.length) return '';
  const entry = (child) =>
    '<li>' +
    pageLink(child, page.key) +
    (child.description ? '<p>' + escape(child.description) + '</p>' : '') +
    '</li>';
  if (page.key)
    return (
      '<section class="directory"><h2>Lessons</h2><ul>' +
      children.map(entry).join('') +
      '</ul></section>'
    );
  const groups = new Map();
  for (const child of children) {
    const name = child.group || 'Topics';
    if (!groups.has(name)) groups.set(name, []);
    groups.get(name).push(child);
  }
  return (
    '<section class="directory">' +
    [...groups]
      .map(
        ([name, group]) =>
          '<h2>' + escape(name) + '</h2><ul>' + group.map(entry).join('') + '</ul>',
      )
      .join('') +
    '</section>'
  );
}
function breadcrumbs(page, pages) {
  if (!page.key) return '';
  const links = [
    pageLink(
      pages.find((p) => p.key === ''),
      page.key,
    ),
  ];
  const parts = page.key.split('/');
  for (let i = 1; i < parts.length; ++i) {
    links.push(
      pageLink(
        pages.find((p) => p.key === parts.slice(0, i).join('/')),
        page.key,
      ),
    );
  }
  links.push(escape(page.title));
  return '<nav class="breadcrumbs" aria-label="Breadcrumb">' + links.join(' › ') + '</nav>';
}
function pager(page, pages, position = 'bottom') {
  const ordered = [];
  function visit(current) {
    ordered.push(current);
    for (const child of childrenOf(pages, current.key)) visit(child);
  }
  visit(pages.find((p) => p.key === ''));
  const index = ordered.findIndex((p) => p.key === page.key);
  const previous = ordered[index - 1],
    next = ordered[index + 1];
  if (!previous && !next) return '';
  return (
    '<nav class="pager pager-' +
    position +
    '" aria-label="' +
    (position === 'top' ? 'Top' : 'Bottom') +
    ' page navigation">' +
    '<span>' +
    (previous
      ? '<a rel="prev" href="' + urlFor(previous.key) + '">« ' + escape(previous.title) + '</a>'
      : '') +
    '</span><span>' +
    (next ? '<a rel="next" href="' + urlFor(next.key) + '">' + escape(next.title) + ' »</a>' : '') +
    '</span></nav>'
  );
}
function htmlPage(page, pages) {
  const title = page.key ? page.title + ' | DSA Guide' : 'DSA Guide';
  const redirect = page.redirect ? urlFor(page.redirect) : null;
  const canonical = origin + urlFor(page.redirect || page.key);
  const source =
    'https://github.com/TimPham622/TimPham622.github.io/blob/main/dsa/content/' + page.sourcePath;
  return (
    '<!doctype html>\n<html lang="en-AU"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<title>' +
    escape(title) +
    '</title><link rel="canonical" href="' +
    canonical +
    '">' +
    (redirect
      ? '<meta name="robots" content="noindex"><script>location.replace(' +
        JSON.stringify(redirect) +
        ' + location.search + location.hash);</script><noscript><meta http-equiv="refresh" content="0;url=' +
        redirect +
        '"></noscript>'
      : '') +
    '<meta name="description" content="' +
    escape(page.description || page.title) +
    '">' +
    '<link rel="stylesheet" href="' +
    prefix +
    'assets/katex.min.css"><link rel="stylesheet" href="' +
    prefix +
    'assets/guide.css"><script defer src="' +
    prefix +
    'assets/navigation.js"></script>' +
    (page.html.includes('data-sort-player')
      ? '<script defer src="' + prefix + 'assets/sort-player.js"></script>'
      : '') +
    (page.html.includes('data-dsa-visualiser=')
      ? '<script defer src="' + prefix + 'assets/visualisers.js"></script>'
      : '') +
    '</head>' +
    '<body><a class="skip" href="#main-content">Skip to content</a>' +
    guideHeader +
    '<div class="shell">' +
    sidebar(pages, page.redirect || page.key) +
    '<main class="paper" id="main-content"><article>' +
    (redirect ? '' : pager(page, pages, 'top')) +
    breadcrumbs(page, pages) +
    '<h1>' +
    escape(page.title) +
    '</h1>' +
    (page.html.includes('<details class="code-block"')
      ? '<div class="code-controls" role="group" aria-label="Code block controls" hidden><span>Code blocks</span>' +
        '<button type="button" data-code-action="expand">Expand all</button>' +
        '<button type="button" data-code-action="collapse">Collapse all</button></div>'
      : '') +
    page.leadHtml +
    toc(page.headings) +
    page.sectionHtml +
    directory(page, pages) +
    (redirect ? '' : pager(page, pages)) +
    '<footer class="source"><a href="' +
    source +
    '">View Markdown source</a></footer></article></main></div></body></html>\n'
  );
}

// Build orchestration and asset publication.
async function discoverGuide(source) {
  const pages = await discover(source);
  const keys = new Set();
  for (const page of pages) {
    if (keys.has(page.key)) throw new Error('Duplicate route: ' + page.key);
    keys.add(page.key);
  }
  if (!keys.has('')) throw new Error('The guide requires content/index.md');
  for (const page of pages) {
    if (page.key && !keys.has(page.parent)) throw new Error('Missing parent index for ' + page.key);
    if (page.key && pages.find((p) => p.key === page.parent)?.redirect)
      throw new Error('Redirect cannot be a parent: ' + page.parent);
    if (Object.hasOwn(page, 'redirect')) {
      const target = pages.find((p) => p.key === page.redirect);
      if (!page.key || !page.redirect || !target || Object.hasOwn(target, 'redirect'))
        throw new Error('Invalid redirect for ' + page.key + ': ' + page.redirect);
      if (page.headings.length || page.diagrams.size || page.photos.size)
        throw new Error('Redirect must contain only fallback prose: ' + page.key);
    }
  }
  return pages;
}

const diagramsFor = (pages) => new Map(pages.flatMap((page) => [...page.diagrams]));

export async function countMissingDiagrams(source, cache) {
  const pages = await discoverGuide(source);
  let missing = 0;
  for (const diagram of diagramsFor(pages).values()) {
    if (!(await readCachedDiagram(diagram, cache))) missing++;
  }
  return missing;
}

export async function buildGuide({
  source = path.join(root, 'dsa/content'),
  site = path.join(root, process.env.BUILD_PATH || 'build'),
  cache = null,
  cacheOnly = false,
} = {}) {
  const pages = await discoverGuide(source);
  const canonicalPages = pages.filter((page) => !page.redirect);
  const output = path.resolve(site, 'DSA-Guide');
  const assets = path.join(output, 'assets');
  await rm(output, { recursive: true, force: true });
  await mkdir(assets, { recursive: true });
  await copyFile(path.join(root, 'dsa/guide.css'), path.join(assets, 'guide.css'));
  await copyFile(path.join(root, 'dsa/navigation.js'), path.join(assets, 'navigation.js'));
  await copyFile(path.join(root, 'dsa/visualisers.js'), path.join(assets, 'visualisers.js'));
  await copyFile(path.join(root, 'dsa/sort-player.js'), path.join(assets, 'sort-player.js'));
  const katexDist = path.join(root, 'node_modules/katex/dist');
  await copyFile(path.join(katexDist, 'katex.min.css'), path.join(assets, 'katex.min.css'));
  await cp(path.join(katexDist, 'fonts'), path.join(assets, 'fonts'), { recursive: true });
  const photos = new Set(pages.flatMap((page) => [...page.photos]));
  await publishPhotos(photos, path.join(assets, 'photos'));
  const diagrams = diagramsFor(pages);
  let hits = 0;
  const widths = new Map();
  const diagramDirectory = path.join(assets, 'diagrams');
  for (const [id, diagram] of diagrams) {
    if (await compileCachedDiagram(diagram, diagramDirectory, cache, { cacheOnly })) hits++;
    const svg = await readFile(path.join(diagramDirectory, id + '.svg'), 'utf8');
    widths.set(id, diagramDisplayWidth(svg));
  }
  console.log('TikZ diagrams: ' + hits + ' cached, ' + (diagrams.size - hits) + ' compiled');
  for (const page of pages) {
    const directory = path.join(output, page.key);
    await mkdir(directory, { recursive: true });
    const html = sizeDiagramImages(htmlPage(page, canonicalPages), widths);
    assertSharedHeader(html, urlFor(page.key));
    await writeFile(path.join(directory, 'index.html'), html);
  }
  const urls = canonicalPages.map((page) => origin + urlFor(page.key));
  await writeFile(
    path.join(output, 'sitemap.xml'),
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
      urls.map((url) => '  <url><loc>' + escape(url) + '</loc></url>').join('\n') +
      '\n</urlset>\n',
  );
  console.log('Built ' + pages.length + ' DSA pages in ' + output);
  return pages;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const cache = configuredDiagramCache();
  if (process.argv.includes('--check-diagram-cache')) {
    if (!cache) throw new Error('Enable DSA_DIAGRAM_CACHE before checking the cache');
    console.log(await countMissingDiagrams(path.join(root, 'dsa/content'), cache));
  } else {
    await buildGuide({ cache, cacheOnly: process.env.DSA_DIAGRAM_CACHE_ONLY === '1' });
  }
}
