import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { JSDOM } from 'jsdom';

const origin = 'https://timpham622.github.io';
const prefix = '/DSA-Guide/';

// Validate generated guide routes, fragments and assets, not unrelated website
// routes or external services. JSDOM does not execute scripts or load resources.
export async function validateGuide(directory) {
  const entries = await readdir(directory, { recursive: true, withFileTypes: true });
  const files = new Set();
  for (const entry of entries) {
    if (!entry.isFile()) continue;
    const relative = path.relative(directory, path.join(entry.parentPath, entry.name));
    files.add(relative.split(path.sep).join('/'));
  }
  if (!files.has('index.html') || !files.has('sitemap.xml'))
    throw new Error('Missing guide index or sitemap');
  const pages = new Map();
  for (const file of files) {
    if (!file.endsWith('.html')) continue;
    const url = new URL(prefix + file.replace(/index\.html$/, ''), origin);
    const dom = new JSDOM(await readFile(path.join(directory, file), 'utf8'), { url: url.href });
    try {
      const document = dom.window.document;
      const ids = new Set([...document.querySelectorAll('[id]')].map((node) => node.id));
      const refs = [];
      for (const node of document.querySelectorAll('a[href], link[href], script[src], img[src]')) {
        refs.push(node.getAttribute('href') ?? node.getAttribute('src'));
      }
      pages.set(file, { url, ids, refs });
    } finally {
      dom.window.close();
    }
  }
  const errors = [];
  for (const [file, page] of pages) {
    for (const ref of page.refs) {
      try {
        const url = new URL(ref, page.url);
        if (url.origin !== origin) continue;
        const pathname = decodeURIComponent(url.pathname);
        if (pathname !== '/DSA-Guide' && !pathname.startsWith(prefix)) continue;
        let target = pathname === '/DSA-Guide' ? '' : pathname.slice(prefix.length);
        if (!files.has(target)) target = target.replace(/\/?$/, '/') + 'index.html';
        target = target.replace(/^\//, '');
        if (!files.has(target)) throw new Error('missing file');
        if (
          url.hash &&
          pages.has(target) &&
          !pages.get(target).ids.has(decodeURIComponent(url.hash.slice(1)))
        )
          throw new Error('missing fragment');
      } catch (error) {
        errors.push(file + ': ' + ref + ' (' + error.message + ')');
      }
    }
  }
  if (errors.length) throw new Error('Invalid guide links:\n' + errors.join('\n'));
  console.log('Validated guide links and assets across ' + pages.size + ' pages');
  return pages.size;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await validateGuide(path.resolve(process.argv[2] || 'build/DSA-Guide'));
}
