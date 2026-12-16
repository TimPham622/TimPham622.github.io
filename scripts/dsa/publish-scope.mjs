import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// A deletion or rename is safe only if every old and new path is lesson Markdown.
// The workflow supplies git diff --no-renames --name-only -z.
export function isMarkdownOnly(files) {
  const markdown = /^dsa\/content\/(?:[^/]+\/)*[^/]+\.md$/;
  return files.length > 0 && files.every((file) => markdown.test(file));
}

// Compare complete executable fences, including aliases and backtick fences.
// Unclosed fences or unavailable source force full verification.
export function executableFences(source) {
  const blocks = [];
  let active = null;
  for (const line of source.split('\n')) {
    const normalized = line.replace(/^[ \t>]+/, '').trimEnd();
    if (active) {
      active.lines.push(line);
      if (
        normalized.length >= active.fence.length &&
        [...normalized].every((char) => char === active.fence[0])
      ) {
        blocks.push(active.lines.join('\n'));
        active = null;
      }
    } else {
      const match = normalized.match(/^(~{3,}|`{3,})[ \t]*(cpp|c\+\+|python|py)(?=\s|$)/i);
      if (match) active = { fence: match[1], lines: [line] };
    }
  }
  return active ? null : blocks;
}

export function unchangedExecutables(before, after) {
  const oldBlocks = executableFences(before);
  const newBlocks = executableFences(after);
  return (
    oldBlocks !== null &&
    newBlocks !== null &&
    JSON.stringify(oldBlocks) === JSON.stringify(newBlocks)
  );
}

export function publicationMode(files, before, after, readSource) {
  if (!isMarkdownOnly(files) || !before || !after) return 'full';
  try {
    return files.every((file) =>
      unchangedExecutables(readSource(before, file), readSource(after, file)),
    )
      ? 'markdown'
      : 'full';
  } catch {
    return 'full';
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const files = readFileSync(0, 'utf8').split('\0').filter(Boolean);
  const [before, after] = process.argv.slice(2);
  const readSource = (ref, file) =>
    execFileSync('git', ['show', ref + ':' + file], {
      encoding: 'utf8',
      maxBuffer: 16 * 1024 * 1024,
      stdio: ['ignore', 'pipe', 'ignore'],
    });
  console.log(publicationMode(files, before, after, readSource));
}
