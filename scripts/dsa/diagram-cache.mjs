import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { mkdir, mkdtemp, readFile, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { compileDiagram, diagramId, preamble } from './tikz.mjs';

// Only full repository builds and their integration test opt into this cache.
export function configuredDiagramCache(env = process.env) {
  if (env.DSA_DIAGRAM_CACHE === 'off') return null;
  return env.DSA_DIAGRAM_CACHE
    ? path.resolve(env.DSA_DIAGRAM_CACHE)
    : fileURLToPath(new URL('../../.cache/dsa-diagrams', import.meta.url));
}

const digest = (value) => createHash('sha256').update(value).digest('hex');
// Increment the toolchain epoch when TeX or Poppler output changes.
const version = digest(
  'diagram-cache-v1\0' +
    (process.env.DSA_TIKZ_TOOLCHAIN || 'local-v1') +
    '\0' +
    readFileSync(new URL('./tikz.mjs', import.meta.url), 'utf8'),
);
const texFor = (source) => preamble + source + '\n\\end{document}\n';
const recordPath = (directory, source) => path.join(directory, diagramId(source) + '.json');

export async function readCachedDiagram(source, directory) {
  if (!directory) return null;
  try {
    const record = JSON.parse(await readFile(recordPath(directory, source), 'utf8'));
    if (
      !record ||
      record.version !== version ||
      record.tex !== texFor(source) ||
      typeof record.svg !== 'string' ||
      !/<svg\b/.test(record.svg) ||
      record.digest !== digest(record.svg)
    )
      return null;
    return record;
  } catch (error) {
    if (error.code === 'ENOENT' || error instanceof SyntaxError) return null;
    throw error;
  }
}

export async function compileCachedDiagram(source, output, cache, { cacheOnly = false } = {}) {
  const id = diagramId(source);
  const record = await readCachedDiagram(source, cache);
  if (record) {
    await mkdir(output, { recursive: true });
    await writeFile(path.join(output, id + '.svg'), record.svg);
    await writeFile(path.join(output, id + '.tex'), record.tex);
    return true;
  }
  if (cacheOnly) throw new Error('Missing or invalid cached TikZ diagram: ' + id);
  await compileDiagram(source, output);
  if (cache) {
    const svg = await readFile(path.join(output, id + '.svg'), 'utf8');
    const tex = await readFile(path.join(output, id + '.tex'), 'utf8');
    await mkdir(cache, { recursive: true });
    const temp = await mkdtemp(path.join(cache, '.write-'));
    try {
      const file = path.join(temp, 'record.json');
      await writeFile(file, JSON.stringify({ version, tex, svg, digest: digest(svg) }));
      await rename(file, recordPath(cache, source));
    } finally {
      await rm(temp, { recursive: true, force: true });
    }
  }
  return false;
}
