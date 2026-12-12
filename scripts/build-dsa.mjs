import { readFile, writeFile, readdir, mkdir, rm, cp, copyFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Marked } from 'marked';
import katex from 'katex';
import hljs from 'highlight.js/lib/core';
import cpp from 'highlight.js/lib/languages/cpp';
import python from 'highlight.js/lib/languages/python';

hljs.registerLanguage('cpp', cpp);
hljs.registerLanguage('python', python);

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const prefix = '/DSA-Guide/';
const origin = 'https://timpham622.github.io';
const escape = value => String(value).replace(/[&<>"']/g, ch => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[ch]));
const urlFor = key => prefix + (key ? key + '/' : '');
const slug = text => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'section';

function safeUrl(value) {
  const href = String(value || '').trim();
  if (/[\u0000-\u001f\u007f\\]/.test(href) || href.startsWith('//')) return '';
  if (/^[a-z][a-z0-9+.-]*:/i.test(href) && !/^(https?:|mailto:)/i.test(href)) return '';
  return href;
}

export function heapDiagram(spec) {
  const { values, highlight = [], caption = '', arrayOnly = false } = spec;
  if (!Array.isArray(values) || values.length < 1 || values.length > 15 ||
      values.some(v => typeof v !== 'number' || !Number.isFinite(v)) ||
      !Array.isArray(highlight) || highlight.some(i => !Number.isInteger(i) || i < 0 || i >= values.length)) {
    throw new Error('Invalid heap diagram: use 1–15 numeric values and valid highlight indices');
  }
  const n = values.length, width = 690;
  const levels = Math.floor(Math.log2(n)) + 1;
  const nodes = values.map((value, i) => {
    const level = Math.floor(Math.log2(i + 1));
    const first = 2 ** level - 1;
    return { value, x: width * (i - first + 0.5) / 2 ** level, y: 38 + level * 65 };
  });
  const arrayY = arrayOnly ? 32 : 38 + (levels - 1) * 65 + 63;
  const height = arrayY + 48;
  const cell = Math.min(68, 640 / n);
  const left = (width - n * cell) / 2;
  const selected = i => highlight.includes(i);
  const paint = i => selected(i) ? '#f3dfaa' : '#e2edf2';
  const outline = i => selected(i) ? '#a37c2c' : '#517487';
  const label = (x, y, v, size = 16, color = '#253744') =>
    '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-family="Arial, sans-serif" font-size="' + size + '" fill="' + color + '">' + escape(v) + '</text>';
  const edges = nodes.slice(1).map((p, i) => {
    const q = nodes[Math.floor(i / 2)];
    return '<line x1="' + q.x + '" y1="' + q.y + '" x2="' + p.x + '" y2="' + p.y + '" stroke="#70838b" stroke-width="1.5"/>';
  }).join('');
  const circles = nodes.map((p, i) =>
    '<circle cx="' + p.x + '" cy="' + p.y + '" r="21" fill="' + paint(i) + '" stroke="' + outline(i) + '" stroke-width="1.4"/>' +
    label(p.x, p.y + 5, p.value, String(p.value).length > 4 ? 10 : 16) +
    label(p.x + 27, p.y - 16, i, 11, '#666')).join('');
  const cells = values.map((v, i) => {
    const x = left + i * cell;
    return '<rect x="' + x + '" y="' + arrayY + '" width="' + cell + '" height="35" fill="' + paint(i) + '" stroke="' + outline(i) + '"/>' +
      label(x + cell / 2, arrayY - 7, i, 12, '#666') +
      label(x + cell / 2, arrayY + 23, v, String(v).length > 4 ? 10 : 16);
  }).join('');
  const description = (arrayOnly ? 'Array' : 'Binary tree in level order and corresponding array') +
    ': ' + values.join(', ') + (highlight.length ? '. Highlighted indices: ' + highlight.join(', ') : '');
  return '<figure><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + width + ' ' + height + '" role="img" aria-label="' + escape(description) + '">' +
    '<title>' + escape(description) + '</title>' + (arrayOnly ? '' : edges + circles) + cells +
    '</svg>' + (caption ? '<figcaption>' + escape(caption) + '</figcaption>' : '') + '</figure>';
}

export function renderMarkdown(source) {
  const headings = [], used = new Set();
  let examples = 0;
  const math = (value, displayMode) => katex.renderToString(value, { displayMode, throwOnError: true, trust: false });
  const md = new Marked();
  md.use({
    gfm: true,
    renderer: {
      heading({ tokens, depth, text }) {
        const base = slug(text);
        let id = base, suffix = 2;
        while (used.has(id)) id = base + '-' + suffix++;
        used.add(id);
        const content = this.parser.parseInline(tokens);
        if (depth === 2 || depth === 3) headings.push({ id, text, depth });
        const letter = depth === 2 && /^([A-Z])\.\s+/.exec(content);
        if (letter) return '<h2 id="' + id + '" class="section-heading"><span class="letter">' + letter[1] + '</span><span>' + content.slice(letter[0].length) + '</span></h2>';
        return '<h' + depth + ' id="' + id + '">' + content + '</h' + depth + '>';
      },
      html({ text }) { return escape(text); },
      link({ href, title, tokens }) {
        const content = this.parser.parseInline(tokens);
        const target = safeUrl(href);
        return target ? '<a href="' + escape(target) + '"' + (title ? ' title="' + escape(title) + '"' : '') + '>' + content + '</a>' : content;
      },
      image({ href, title, text }) {
        const target = safeUrl(href);
        return target ? '<img src="' + escape(target) + '" alt="' + escape(text) + '"' + (title ? ' title="' + escape(title) + '"' : '') + ' loading="lazy">' : escape(text);
      },
      code({ text, lang }) {
        const language = (lang || 'text').trim().split(/\s+/)[0];
        if (language === 'heap') return heapDiagram(JSON.parse(text));
        const canonical = language === 'c++' ? 'cpp' : language === 'py' ? 'python' : language;
        const highlighted = hljs.getLanguage(canonical)
          ? hljs.highlight(text, { language: canonical, ignoreIllegals: true }).value : escape(text);
        const name = ({ cpp: 'C++', python: 'Python', text: 'Output' })[canonical] || canonical;
        const lines = text.split('\n').map((_, i) => i + 1).join('\n');
        return '<div class="code-block"><div class="code-label">' + escape(name) +
          '</div><div class="code-scroll" tabindex="0"><pre class="line-numbers" aria-hidden="true">' + lines +
          '</pre><pre><code>' + highlighted + '</code></pre></div></div>';
      },
    },
    extensions: [
      {
        name: 'displayMath', level: 'block',
        start(src) { return src.search(/(?:^|\n)\$\$[ \t]*\n/); },
        tokenizer(src) {
          const match = /^\$\$[ \t]*\n([\s\S]+?)\n\$\$[ \t]*(?:\n|$)/.exec(src);
          if (match) return { type: 'displayMath', raw: match[0], value: match[1] };
        },
        renderer(token) { return math(token.value, true); },
      },
      {
        name: 'inlineMath', level: 'inline',
        start(src) { return src.indexOf('$'); },
        tokenizer(src) {
          const match = /^\$(?!\$)([^$\n]+?)\$/.exec(src);
          if (match) return { type: 'inlineMath', raw: match[0], value: match[1] };
        },
        renderer(token) { return math(token.value, false); },
      },
      {
        name: 'callout', level: 'block',
        start(src) { return src.search(/(?:^|\n):::[ \t]+(?:example|definition|rule|note|why)\b/); },
        tokenizer(src) {
          const match = /^:::[ \t]+(example|definition|rule|note|why)(?:[ \t]+([^\n]+))?\n([\s\S]*?)\n:::[ \t]*(?:\n|$)/.exec(src);
          if (match) return { type: 'callout', raw: match[0], kind: match[1], title: (match[2] || '').trim(), tokens: this.lexer.blockTokens(match[3]) };
        },
        renderer(token) {
          const name = { example: 'Example ' + (token.kind === 'example' ? ++examples : examples), definition: 'Definition', rule: 'Rule', note: 'Note', why: 'Why does this work?' }[token.kind];
          return '<section class="callout ' + token.kind + '"><header>' + name + (token.title ? ' — ' + escape(token.title) : '') +
            '</header><div class="inside">' + this.parser.parse(token.tokens) + '</div></section>';
        },
      },
    ],
  });
  const html = md.parse(source);
  return { html, headings };
}

function parsePage(content, key, sourcePath) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(content);
  if (!match) throw new Error('Missing front matter: ' + sourcePath);
  const meta = {};
  for (const line of match[1].split(/\r?\n/)) {
    if (!line.trim()) continue;
    const pair = /^(title|group|order|description):\s*(.*?)\s*$/.exec(line);
    if (!pair || Object.hasOwn(meta, pair[1])) throw new Error('Invalid or repeated front matter: ' + sourcePath + ': ' + line);
    meta[pair[1]] = pair[2];
  }
  if (!meta.title) throw new Error('Missing title: ' + sourcePath);
  const order = meta.order === undefined ? 100 : Number(meta.order);
  if (!Number.isInteger(order)) throw new Error('Invalid order: ' + sourcePath);
  return { ...meta, key, sourcePath, order, parent: key.includes('/') ? key.slice(0, key.lastIndexOf('/')) : '',
    ...renderMarkdown(content.slice(match[0].length)) };
}

async function discover(directory, relative = '') {
  const files = [];
  const entries = await readdir(path.join(directory, relative), { withFileTypes: true });
  for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
    const location = relative ? relative + '/' + entry.name : entry.name;
    if (entry.isDirectory()) {
      if (!/^[A-Za-z0-9][A-Za-z0-9-]*$/.test(entry.name)) throw new Error('Invalid chapter folder: ' + location);
      files.push(...await discover(directory, location));
    } else if (entry.isFile() && entry.name.endsWith('.md')) {
      const name = entry.name.slice(0, -3);
      if (!/^[A-Za-z0-9][A-Za-z0-9-]*$/.test(name)) throw new Error('Invalid Markdown filename: ' + location);
      const key = name === 'index' ? relative : (relative ? relative + '/' : '') + name;
      files.push(parsePage(await readFile(path.join(directory, location), 'utf8'), key, location));
    }
  }
  return files;
}
const sortPages = (a, b) => a.order - b.order || a.title.localeCompare(b.title);
const childrenOf = (pages, key) => pages.filter(p => p.key && p.parent === key).sort(sortPages);

function pageLink(page, current) {
  return '<a href="' + urlFor(page.key) + '"' + (page.key === current ? ' aria-current="page"' : '') + '>' + escape(page.title) + '</a>';
}
function treeList(pages, current, parent) {
  return '<ul>' + childrenOf(pages, parent).map(page => {
    const hasChildren = childrenOf(pages, page.key).length;
    const expanded = current === page.key || current.startsWith(page.key + '/');
    return '<li>' + pageLink(page, current) + (hasChildren && expanded ? treeList(pages, current, page.key) : '') + '</li>';
  }).join('') + '</ul>';
}
function sidebar(pages, current) {
  const groups = new Map();
  for (const chapter of childrenOf(pages, '')) {
    const group = chapter.group || 'Topics';
    if (!groups.has(group)) groups.set(group, []);
    groups.get(group).push(chapter);
  }
  return '<nav class="sidebar" aria-label="Guide navigation"><a class="site-name" href="' + prefix + '">DSA Guide</a><ul><li>' +
    pageLink(pages.find(p => p.key === ''), current) + '</li></ul>' +
    [...groups].map(([group, chapters]) => '<h2>' + escape(group) + '</h2><ul>' + chapters.map(chapter =>
      '<li>' + pageLink(chapter, current) + ((current === chapter.key || current.startsWith(chapter.key + '/')) && childrenOf(pages, chapter.key).length
        ? treeList(pages, current, chapter.key) : '') + '</li>').join('') + '</ul>').join('') +
    '<h2>Elsewhere</h2><ul><li><a href="/">Tim Pham</a></li><li><a href="https://github.com/TimPham622/TimPham622.github.io/tree/main/dsa">Source files</a></li></ul></nav>';
}
function toc(headings) {
  if (!headings.length) return '';
  const groups = [];
  for (const heading of headings) {
    if (heading.depth === 2 || !groups.length) groups.push({ ...heading, children: [] });
    else groups.at(-1).children.push(heading);
  }
  const link = h => '<a href="#' + h.id + '">' + escape(h.text) + '</a>';
  return '<nav class="toc" aria-label="On this page"><strong>Contents</strong><ol>' +
    groups.map(h => '<li>' + link(h) + (h.children.length ? '<ol>' + h.children.map(c => '<li>' + link(c) + '</li>').join('') + '</ol>' : '') + '</li>').join('') + '</ol></nav>';
}
function directory(page, pages) {
  const children = childrenOf(pages, page.key);
  if (!children.length) return '';
  const entry = child => '<li>' + pageLink(child, page.key) + (child.description ? '<p>' + escape(child.description) + '</p>' : '') + '</li>';
  if (page.key) return '<section class="directory"><h2>Lessons</h2><ul>' + children.map(entry).join('') + '</ul></section>';
  const groups = new Map();
  for (const child of children) {
    const name = child.group || 'Topics';
    if (!groups.has(name)) groups.set(name, []);
    groups.get(name).push(child);
  }
  return '<section class="directory">' + [...groups].map(([name, group]) =>
    '<h2>' + escape(name) + '</h2><ul>' + group.map(entry).join('') + '</ul>').join('') + '</section>';
}
function breadcrumbs(page, pages) {
  if (!page.key) return '';
  const links = [pageLink(pages.find(p => p.key === ''), page.key)];
  const parts = page.key.split('/');
  for (let i = 1; i < parts.length; ++i) {
    links.push(pageLink(pages.find(p => p.key === parts.slice(0, i).join('/')), page.key));
  }
  links.push(escape(page.title));
  return '<nav class="breadcrumbs" aria-label="Breadcrumb">' + links.join(' › ') + '</nav>';
}
function pager(page, pages) {
  if (!page.key) return '';
  const siblings = childrenOf(pages, page.parent);
  const index = siblings.findIndex(p => p.key === page.key);
  const parent = pages.find(p => p.key === page.parent);
  return '<nav class="pager" aria-label="Other lessons"><span>' +
    (index > 0 ? '« ' + pageLink(siblings[index - 1], page.key) : '« ' + pageLink(parent, page.key)) +
    '</span><span>' + (index + 1 < siblings.length ? pageLink(siblings[index + 1], page.key) + ' »' : '') + '</span></nav>';
}
function htmlPage(page, pages) {
  const title = page.key ? page.title + ' | DSA Guide' : 'DSA Guide';
  const canonical = origin + urlFor(page.key);
  const source = 'https://github.com/TimPham622/TimPham622.github.io/blob/main/dsa/content/' + page.sourcePath;
  return '<!doctype html>\n<html lang="en-AU"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<title>' + escape(title) + '</title><link rel="canonical" href="' + canonical + '">' +
    '<meta name="description" content="' + escape(page.description || page.title) + '">' +
    '<link rel="stylesheet" href="' + prefix + '_assets/katex.min.css"><link rel="stylesheet" href="' + prefix + '_assets/guide.css"></head>' +
    '<body><a class="skip" href="#main-content">Skip to content</a><div class="shell">' + sidebar(pages, page.key) +
    '<main class="paper" id="main-content"><article>' + breadcrumbs(page, pages) + '<h1>' + escape(page.title) + '</h1>' +
    toc(page.headings) + page.html + directory(page, pages) + pager(page, pages) +
    '<footer class="source"><a href="' + source + '">View Markdown source</a></footer></article></main></div></body></html>\n';
}

export async function buildGuide({ source = path.join(root, 'dsa/content'), site = path.join(root, process.env.BUILD_PATH || 'build') } = {}) {
  const pages = await discover(source);
  const keys = new Set();
  for (const page of pages) {
    if (keys.has(page.key)) throw new Error('Duplicate route: ' + page.key);
    keys.add(page.key);
  }
  if (!keys.has('')) throw new Error('The guide requires content/index.md');
  for (const page of pages) {
    if (page.key && !keys.has(page.parent)) throw new Error('Missing parent index for ' + page.key);
  }
  const output = path.resolve(site, 'DSA-Guide'), assets = path.join(output, '_assets');
  await rm(output, { recursive: true, force: true });
  await mkdir(assets, { recursive: true });
  await copyFile(path.join(root, 'dsa/guide.css'), path.join(assets, 'guide.css'));
  const katexDist = path.join(root, 'node_modules/katex/dist');
  await copyFile(path.join(katexDist, 'katex.min.css'), path.join(assets, 'katex.min.css'));
  await cp(path.join(katexDist, 'fonts'), path.join(assets, 'fonts'), { recursive: true });
  for (const page of pages) {
    const directory = path.join(output, page.key);
    await mkdir(directory, { recursive: true });
    await writeFile(path.join(directory, 'index.html'), htmlPage(page, pages));
  }
  const urls = pages.map(page => origin + urlFor(page.key));
  await writeFile(path.join(output, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls.map(url => '  <url><loc>' + escape(url) + '</loc></url>').join('\n') + '\n</urlset>\n');
  console.log('Built ' + pages.length + ' DSA pages in ' + output);
  return pages;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await buildGuide();
}
