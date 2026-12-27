import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { prepareExampleMarkdown } from './example-tests.mjs';

const lesson = /^dsa\/content\/(?:[^/]+\/)*[^/]+\.md$/;
const documentation = new Set([
  'AGENTS.md',
  'CONTRIBUTING.md',
  'README.md',
  'browser-tests/README.md',
  'dsa/AGENTS.md',
  'dsa/README.md',
  'scripts/README.md',
]);

export function isMarkdownOnly(files) {
  return files.length > 0 && files.every((file) => lesson.test(file));
}

// Only these existing standalone lesson suites have a known test mapping.
// Any other executable change takes the full route rather than guessing.
const suites = new Map();
function register(name, routes) {
  for (const route of routes) suites.set(route, name);
}
register('array examples compile and run in C++17 and Python', [
  'Arrays/Operations.md',
  'Arrays/Patterns.md',
  'Arrays/Two-Dimensional.md',
]);
register('stack and queue library examples execute in both languages', [
  'Stacks-and-Queues/index.md',
]);
register('linked list implementations execute in C++17 and Python', [
  'Node-Based-Data-Structures/Singly-Linked-Lists.md',
  'Node-Based-Data-Structures/Doubly-Linked-Lists.md',
]);
register(
  'hash table implementation snippets handle collisions, updates, deletion, negative keys and resizing',
  ['Hash-Tables/Implementation.md'],
);
register('tree traversal, BST and AVL implementations execute in C++17 and Python', [
  'Trees/Traversal.md',
  'Trees/Binary-Search-Trees.md',
  'Trees/AVL-Trees.md',
  'Trees/Ordered-Collections.md',
]);
register('recursion examples execute in C++17 and Python', [
  'Recursion/Understanding-Recursion.md',
  'Recursion/Call-Stack.md',
  'Recursion/Recursive-Algorithms.md',
]);
register(
  'connection representations preserve edges, direction, isolated nodes and zero weights in both languages',
  ['Representing-Connections/index.md'],
);
register('bulk standalone curriculum examples run in C++17 and Python', [
  'Tries/index.md',
  'Sorting-Fundamentals/index.md',
  'Efficient-Sorting/index.md',
  'Non-Comparison-Sorting/index.md',
  'Graphs/index.md',
  'Greedy-Algorithms/index.md',
  'Shortest-Paths/index.md',
  'Disjoint-Set-Union/index.md',
  'Minimum-Spanning-Trees/index.md',
  'Dynamic-Programming/index.md',
  'Backtracking-and-Search/index.md',
  'Probabilistic-Data-Structures/index.md',
  'Computational-Complexity/index.md',
]);
register('six integrated chapter extensions execute in C++17 and Python', [
  'Arrays/Advanced-Patterns.md',
  'Stacks-and-Queues/Monotonic-Structures.md',
  'Node-Based-Data-Structures/Fast-and-Slow-Pointers.md',
  'Trees/Red-Black-Trees.md',
  'Bit-Manipulation/index.md',
  'Searching/index.md',
]);
register('priority queue examples execute in C++17 and Python', ['Heaps/Priority-Queues.md']);
const systemSuites = new Map([
  ['Systems-in-Practice/LRU-Cache.md', 'LRU cache examples run in C++17 and Python'],
  ['Systems-in-Practice/Matching-Engine.md', 'matching engine examples run in C++17 and Python'],
  ['Systems-in-Practice/Task-Scheduler.md', 'task scheduler examples run in C++17 and Python'],
]);

const equal = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const visual = new Set(['tikz', 'heap', 'array', 'context', 'pseudocode', 'output']);

// Parse complete, unindented custom fences. Unsupported or ambiguous changes
// are intentionally ineligible; do not interpret a broken fence as prose.
function fences(source) {
  const result = [];
  let current;
  for (const line of source.split('\n')) {
    if (current) {
      if (line.trimEnd() === current.marker) {
        if (/^(cpp|python)$/.test(current.info) && line !== current.marker)
          throw new Error('Ambiguous executable closing fence');
        result.push(current);
        current = undefined;
      } else {
        current.lines.push(line);
      }
    } else {
      const opening = line.match(/^(~~~|\x60\x60\x60)([^\n]*)$/);
      if (opening) {
        const info = opening[2].trim();
        if (!info || /^[~\x60]/.test(info)) throw new Error('Ambiguous fence');
        if (/^(cpp|python)$/.test(info) && opening[2] !== info)
          throw new Error('Ambiguous executable opening fence');
        current = { marker: opening[1], info, lines: [] };
      } else if (/^\s+(?:~~~|\x60\x60\x60)/.test(line)) {
        throw new Error('Indented fence');
      }
    }
  }
  if (current) throw new Error('Unclosed fence');
  return result;
}

function executableBlocks(source) {
  return fences(source).filter((block) => /^(cpp|python)$/.test(block.info));
}

function inspect(source) {
  source = prepareExampleMarkdown(source, { includeTests: true });
  const all = fences(source);
  const unsupported = all.filter(
    (block) => !visual.has(block.info.split(/\s+/)[0]) && !/^(cpp|python)$/.test(block.info),
  );
  // Compare all executable fences and the exact problem-to-code association.
  const solutions = new Map();
  let pending;
  let standalone = source;
  const tokens = source.matchAll(
    /https:\/\/leetcode\.com\/problems\/([^/)\s]+)\/|^::: solution[^\n]*\n([\s\S]*?)^:::[ \t]*$/gm,
  );
  for (const [token, slug, body] of tokens) {
    if (slug) {
      if (pending) throw new Error('Missing solution');
      pending = slug;
    } else {
      if (!pending || solutions.has(pending)) throw new Error('Ambiguous solution');
      const blocks = executableBlocks(body);
      if (blocks.length !== 2 || blocks[0].info === blocks[1].info)
        throw new Error('Invalid solution pair');
      solutions.set(pending, blocks);
      standalone = standalone.replace(token, '');
      pending = undefined;
    }
  }
  if (pending) throw new Error('Missing solution');
  const ordinary = executableBlocks(standalone);
  const accounted =
    ordinary.length + [...solutions.values()].reduce((n, blocks) => n + blocks.length, 0);
  if (accounted !== executableBlocks(source).length) throw new Error('Unaccounted executable');
  // Preserve the exact extraction conventions used by the executable tests.
  if (executableBlocks(source).some((block) => block.marker !== '~~~'))
    throw new Error('Unsupported executable fence');
  return { ordinary, solutions, unsupported };
}

export function classifyChanges(changes) {
  const full = { mode: 'full' };
  if (!changes.length || changes.some(({ file }) => !lesson.test(file) && !documentation.has(file)))
    return full;
  const lessons = changes.filter(({ file }) => lesson.test(file));
  if (!lessons.length) return { mode: 'docs' };
  const groups = new Set();
  const systems = new Set();
  const routes = new Set();
  const slugs = new Set();
  try {
    for (const { file, before, after } of lessons) {
      if (typeof before !== 'string' || typeof after !== 'string') return full;
      const a = inspect(before);
      const b = inspect(after);
      if (
        !equal(a.unsupported, b.unsupported) ||
        !equal([...a.solutions.keys()], [...b.solutions.keys()]) ||
        !equal(
          a.ordinary.map((block) => block.info),
          b.ordinary.map((block) => block.info),
        )
      )
        return full;
      for (const [slug, blocks] of a.solutions) {
        if (!equal(blocks, b.solutions.get(slug))) slugs.add(slug);
      }
      if (!equal(a.ordinary, b.ordinary)) {
        const route = file.slice('dsa/content/'.length);
        if (suites.has(route)) {
          groups.add(suites.get(route));
          routes.add(route);
        } else if (systemSuites.has(route)) {
          systems.add(systemSuites.get(route));
        } else return full;
      }
    }
  } catch {
    return full;
  }
  return {
    mode: groups.size || systems.size || slugs.size ? 'examples' : 'guide',
    groups: [...groups],
    systems: [...systems],
    routes: [...routes],
    slugs: [...slugs],
  };
}

// Retain the original strict helper for callers and regression tests.
export function executableContent(source) {
  return [
    [...source.matchAll(/^~~~(?:cpp|python)\n([\s\S]*?)^~~~/gm)].map((m) => m[0]),
    [...source.matchAll(/^(?:~~~|\x60\x60\x60)[^\n]*\n[\s\S]*?^(?:~~~|\x60\x60\x60)[ \t]*$/gm)].map(
      (m) => m[0],
    ),
  ];
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [command, before, after] = process.argv.slice(2);
  if (command === '--plan') {
    const git = (...args) => execFileSync('git', args, { encoding: 'utf8' });
    let plan = { mode: 'full' };
    try {
      const files = git('diff', '--no-renames', '--name-only', '-z', before, after)
        .split('\0')
        .filter(Boolean);
      const changes = files.map((file) =>
        lesson.test(file)
          ? {
              file,
              before: git('show', before + ':' + file),
              after: git('show', after + ':' + file),
            }
          : { file },
      );
      plan = classifyChanges(changes);
    } catch {
      // New/deleted lessons, failed Git reads and ambiguous inputs use full CI.
    }
    console.log(JSON.stringify(plan));
  } else {
    const files = readFileSync(0, 'utf8').split('\0').filter(Boolean);
    console.log(isMarkdownOnly(files) ? 'markdown' : 'full');
  }
}
