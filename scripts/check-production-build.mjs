import assert from 'node:assert/strict';
import { readFile, readdir, stat } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve('build');

const read = (relative) => readFile(path.join(root, relative), 'utf8');
const homepage = await read('index.html');
const blogIndex = await read('blog/index.html');
const article = await read('blog/regression-test-article/index.html');
const guide = await read('DSA-Guide/index.html');

assert.match(homepage, /<div id="root"><\/div>/, 'React mount point is missing');
assert.match(homepage, /<script[^>]+src="\/static\/[^"]+\.js"/, 'Vite entry chunk is missing');
assert.doesNotMatch(homepage, /\/src\/index\.tsx/, 'Uncompiled entry point was published');
assert.match(blogIndex, /<script id="blog-data" type="application\/json">/);
assert.match(article, /<h1>Regression test article<\/h1>/);
assert.match(
  article,
  /<link rel="canonical" href="https:\/\/timpham622\.github\.io\/blog\/regression-test-article\/"/,
);
assert.match(article, /\/static\/[^"]+\.js/, 'Blog article must load the same React bundle');
assert.match(guide, /DSA Guide/i);

for (const name of ['robots.txt', 'manifest.json']) {
  await stat(path.join(root, name));
}

const jsFiles = (await readdir(path.join(root, 'static'))).filter((name) => name.endsWith('.js'));
assert.ok(jsFiles.length > 0, 'No built JavaScript chunks found');
const js = (await Promise.all(jsFiles.map((name) => read('static/' + name)))).join('\n');
assert.ok(
  js.includes('ci-legacy-tmdb-key'),
  'The legacy TMDB client key was not embedded in the production bundle',
);

console.log(
  'Production-path smoke checks passed: homepage, blog, article, guide, static files and legacy TMDB configuration.',
);
