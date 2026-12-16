import { execFileSync, spawnSync } from 'node:child_process';
import assert from 'node:assert/strict';
import { cp, mkdir, mkdtemp, readFile, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));

test('pre-commit formats only staged supported files and blocks invalid source', async () => {
  const directory = await mkdtemp(path.join(tmpdir(), 'staged-format-'));
  const options = { cwd: directory, encoding: 'utf8' };
  const git = (...args) => execFileSync('git', args, options);
  try {
    for (const file of ['package.json', '.prettierrc.json', '.prettierignore', '.githooks']) {
      await cp(path.join(root, file), path.join(directory, file), { recursive: true });
    }
    await symlink(path.join(root, 'node_modules'), path.join(directory, 'node_modules'), 'dir');
    await mkdir(path.join(directory, 'src'));
    await mkdir(path.join(directory, 'dsa/content'), { recursive: true });
    const source = path.join(directory, 'src/example.js');
    const unstaged = path.join(directory, 'src/unstaged.js');
    const lesson = path.join(directory, 'dsa/content/lesson.md');
    const original = 'const first = 1;\n\nconst a = 2;\n\nconst b = 3;\n\nconst last = 4;\n';
    await writeFile(source, original);
    await writeFile(unstaged, 'const untouched = 1;\n');
    await writeFile(lesson, 'Original lesson\n');
    git('init', '-q');
    git('config', 'user.name', 'Formatter Test');
    git('config', 'user.email', 'formatter@example.invalid');
    git('config', 'commit.gpgsign', 'false');
    git('config', 'core.hooksPath', '.githooks');
    git('add', 'src', 'dsa/content');
    git('commit', '-qm', 'Initial fixture');

    const staged = original.replace('const first = 1;', 'const first={value:1}');
    const pending = 'const last=5';
    const custom = '~~~tikz\n\\draw (0,0)--(1,1);\n~~~\n';
    await writeFile(source, staged);
    await writeFile(lesson, custom);
    git('add', 'src/example.js', 'dsa/content/lesson.md');
    await writeFile(source, staged.replace('const last = 4;', pending));
    await writeFile(unstaged, 'const untouched=2\n');
    git('commit', '-qm', 'Format staged changes');

    const formatted = original.replace('const first = 1;', 'const first = { value: 1 };');
    assert.equal(git('show', 'HEAD:src/example.js'), formatted);
    assert.equal(git('show', 'HEAD:dsa/content/lesson.md'), custom);
    assert.equal(await readFile(source, 'utf8'), formatted.replace('const last = 4;', pending));
    assert.equal(await readFile(unstaged, 'utf8'), 'const untouched=2\n');
    assert.equal(git('diff', '--cached', '--name-only'), '');

    const head = git('rev-parse', 'HEAD');
    await writeFile(source, 'const =\n');
    git('add', 'src/example.js');
    const failed = spawnSync('git', ['commit', '-qm', 'Invalid source'], options);
    assert.notEqual(failed.status, 0);
    assert.equal(git('rev-parse', 'HEAD'), head);
    assert.equal(git('show', ':src/example.js'), 'const =\n');
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
