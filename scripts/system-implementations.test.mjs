import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

import { verifyProgram } from './dsa/executable-cache.mjs';
import { prepareExampleMarkdown } from './dsa/example-tests.mjs';
const root = fileURLToPath(new URL('../', import.meta.url));
const chapter = path.join(root, 'dsa/content/Systems-in-Practice');

for (const [filename, label] of [
  ['LRU-Cache.md', 'LRU cache'],
  ['Matching-Engine.md', 'matching engine'],
  ['Task-Scheduler.md', 'task scheduler'],
]) {
  test(label + ' examples run in C++17 and Python', { timeout: 45_000 }, async () => {
    const source = prepareExampleMarkdown(await readFile(path.join(chapter, filename), 'utf8'), {
      includeTests: true,
    });
    const cpp = /~~~cpp\n([\s\S]*?)\n~~~/g;
    const python = /~~~python\n([\s\S]*?)\n~~~/g;
    const cppBlocks = [...source.matchAll(cpp)].map((match) => match[1]);
    const pythonBlocks = [...source.matchAll(python)].map((match) => match[1]);

    assert.equal(cppBlocks.length, 1, 'each lesson needs one complete C++ program');
    assert.equal(pythonBlocks.length, filename === 'LRU-Cache.md' ? 2 : 1);
    assert.match(source, /~~~pseudocode\n/);

    const directory = await mkdtemp(path.join(tmpdir(), 'dsa-systems-'));
    try {
      const cppPath = path.join(directory, 'program.cpp');
      const pythonPath = path.join(directory, 'program.py');
      await writeFile(cppPath, cppBlocks[0] + '\n');

      await verifyProgram('cpp', cppPath, ['-std=c++17', '-Wall', '-Wextra', '-pedantic'], 5000);
      for (const block of pythonBlocks) {
        await writeFile(pythonPath, block);
        await verifyProgram('python', pythonPath, [], 5000);
      }
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  });
}
