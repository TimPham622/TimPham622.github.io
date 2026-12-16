import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// A deletion or rename is safe only if every old and new path is lesson Markdown.
// The workflow supplies git diff --no-renames --name-only -z.
export function isMarkdownOnly(files) {
  const markdown = /^dsa\/content\/(?:[^/]+\/)*[^/]+\.md$/;
  return files.length > 0 && files.every((file) => markdown.test(file));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const files = readFileSync(0, 'utf8').split('\0').filter(Boolean);
  console.log(isMarkdownOnly(files) ? 'markdown' : 'full');
}
