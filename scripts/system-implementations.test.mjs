import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { promisify } from 'node:util';

const run = promisify(execFile);
const root = fileURLToPath(new URL('../', import.meta.url));
const chapter = path.join(root, 'dsa/content/Systems-in-Practice');

for (const [filename, label] of [
  ['LRU-Cache.md', 'LRU cache'],
  ['Matching-Engine.md', 'matching engine'],
  ['Task-Scheduler.md', 'task scheduler'],
]) {
  test(label + ' examples run in C++17 and Python', { timeout: 45_000 }, async () => {
    const source = await readFile(path.join(chapter, filename), 'utf8');
    const cpp = /~~~cpp\n([\s\S]*?)\n~~~/g;
    const python = /~~~python\n([\s\S]*?)\n~~~/g;
    const cppBlocks = [...source.matchAll(cpp)].map((match) => match[1]);
    const pythonBlocks = [...source.matchAll(python)].map((match) => match[1]);

    assert.equal(cppBlocks.length, 1, 'each lesson needs one complete C++ program');
    assert.equal(pythonBlocks.length, 1, 'each lesson needs one complete Python program');
    assert.match(source, /~~~pseudocode\n/);

    const directory = await mkdtemp(path.join(tmpdir(), 'dsa-systems-'));
    try {
      const cppPath = path.join(directory, 'program.cpp');
      const binPath = path.join(directory, 'program');
      const pythonPath = path.join(directory, 'program.py');
      await writeFile(cppPath, cppBlocks[0] + '\n');
      await writeFile(pythonPath, pythonBlocks[0] + '\n');

      await run('g++', ['-std=c++17', '-Wall', '-Wextra', '-pedantic', cppPath, '-o', binPath], {
        timeout: 30_000,
      });
      await run(binPath, [], { timeout: 5_000 });
      await run('python3', [pythonPath], { timeout: 5_000 });
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  });
}
