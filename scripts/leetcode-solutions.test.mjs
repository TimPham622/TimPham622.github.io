import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { verifyProgram } from './dsa/executable-cache.mjs';
import { prepareExampleMarkdown } from './dsa/example-tests.mjs';

const content = fileURLToPath(new URL('../dsa/content/', import.meta.url));
const harnesses = JSON.parse(
  await readFile(new URL('./dsa/leetcode-harnesses.json', import.meta.url), 'utf8'),
);

// Discover the actual displayed code from every linked worked solution.
// The official problem slug, rather than the order of code fences, identifies its harness.
async function discoverSolutions() {
  const solutions = new Map();
  async function visit(directory) {
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      const location = path.join(directory, entry.name);
      if (entry.isDirectory()) {
        await visit(location);
      } else if (entry.isFile() && entry.name.endsWith('.md')) {
        const source = prepareExampleMarkdown(await readFile(location, 'utf8'), {
          includeTests: true,
        });
        const tokens = source.matchAll(
          /https:\/\/leetcode\.com\/problems\/([^/)\s]+)\/|^::: solution[^\n]*\n([\s\S]*?)^:::[ \t]*$/gm,
        );
        let pending;
        for (const [, slug, body] of tokens) {
          if (slug) {
            assert.equal(pending, undefined, location + ': missing worked solution');
            pending = slug;
            continue;
          }
          assert.ok(pending, location + ': solution must follow its official problem link');
          assert.ok(!solutions.has(pending), 'Duplicate problem: ' + pending);
          const pair = {};
          for (const language of ['cpp', 'python']) {
            const blocks = [
              ...body.matchAll(new RegExp('^~~~' + language + '\\n([\\s\\S]*?)^~~~$', 'gm')),
            ];
            assert.equal(blocks.length, 1, pending + ': expected one ' + language + ' submission');
            pair[language] = blocks[0][1];
          }
          assert.doesNotMatch(
            pair.cpp,
            /\bmain\s*\(|\bassert\s*\(|^#include\s*<cassert>/m,
            pending,
          );
          assert.doesNotMatch(pair.python, /^assert\b|^if __name__\s*==/m, pending);
          assert.doesNotMatch(
            pair.cpp,
            /^#include <bits\/stdc\+\+\.h>$|^using namespace std;$/m,
            pending,
          );
          assert.doesNotMatch(
            pair.python,
            /^(?:from typing import List|from collections import deque|from math import isqrt|import (?:heapq|random|sys))$/m,
            pending,
          );
          solutions.set(pending, pair);
          pending = undefined;
        }
        assert.equal(pending, undefined, location + ': missing worked solution');
      }
    }
  }
  await visit(content);
  return solutions;
}

test(
  'all LeetCode submissions run with separate C++17 and Python harnesses',
  { concurrency: 2 },
  async (t) => {
    const solutions = await discoverSolutions();
    assert.deepEqual([...solutions.keys()].sort(), Object.keys(harnesses).sort());
    const selected = process.env.DSA_CHANGED_LEETCODE
      ? JSON.parse(process.env.DSA_CHANGED_LEETCODE)
      : null;
    if (selected) for (const slug of selected) assert.ok(solutions.has(slug), slug);
    await Promise.all(
      [...solutions]
        .filter(([slug]) => !selected || selected.includes(slug))
        .map(([slug, submission]) =>
          t.test(slug, async () => {
            const harness = harnesses[slug];
            assert.match(harness.cpp, /\bassert\s*\(/, slug);
            assert.match(harness.python, /\bassert\b/, slug);
            const directory = await mkdtemp(path.join(tmpdir(), 'dsa-leetcode-'));
            try {
              const cpp = path.join(directory, 'solution.cpp');
              const py = path.join(directory, 'solution.py');
              await writeFile(
                cpp,
                (harness.cppPrefix || '') + submission.cpp + '\n' + harness.cpp + '\n',
              );
              await writeFile(
                py,
                (harness.pythonPrefix || '') + submission.python + '\n' + harness.python + '\n',
              );
              const flags = [
                '-std=c++17',
                ...(harness.optimise ? ['-O2'] : []),
                '-Wall',
                '-Wextra',
              ];
              await verifyProgram('cpp', cpp, flags);
              await verifyProgram('python', py);
            } finally {
              await rm(directory, { recursive: true, force: true });
            }
          }),
        ),
    );
  },
);
