import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// A deletion or rename is safe only if every old and new path is lesson Markdown.
// The workflow supplies git diff --no-renames --name-only -z.
export function isMarkdownOnly(files) {
  const markdown = /^dsa\/content\/(?:[^/]+\/)*[^/]+\.md$/;
  return files.length > 0 && files.every((file) => markdown.test(file));
}

// Match the exact executable extraction used by the lesson tests as well
// as other fenced blocks, so a code edit cannot take the prose-only route.
export function executableContent(source) {
  return [
    [...source.matchAll(/^~~~(?:cpp|python)\n([\s\S]*?)^~~~/gm)].map((m) => m[0]),
    [...source.matchAll(/^(?:~~~|```)[^\n]*\n[\s\S]*?^(?:~~~|```)[ \t]*$/gm)].map((m) => m[0]),
  ];
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv[2] === '--unchanged-executables') {
    const [, , , before, after] = process.argv;
    const git = (...args) => execFileSync('git', args, { encoding: 'utf8' });
    const changed = git('diff', '--no-renames', '--name-only', '-z', before, after)
      .split('\0')
      .filter(Boolean);
    // Only allow prose-only edits through the fast gate. Missing files,
    // changed fence contents or ambiguous fences fall back to full CI.
    try {
      for (const file of changed) {
        if (
          JSON.stringify(executableContent(git('show', before + ':' + file))) !==
          JSON.stringify(executableContent(git('show', after + ':' + file)))
        ) {
          process.exit(1);
        }
      }
    } catch {
      process.exit(1);
    }
    process.exit(0);
  }
  const files = readFileSync(0, 'utf8').split('\0').filter(Boolean);
  console.log(isMarkdownOnly(files) ? 'markdown' : 'full');
}
