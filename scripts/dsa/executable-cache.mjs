import { createHash } from 'node:crypto';
import { execFile } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';

const run = promisify(execFile);

// Cache successful verification, never compiled binaries. Exact generated source
// includes the teaching snippet and any test prelude/assertions.
export async function verifyExecutable({ cache, fingerprint, refresh, program, execute }) {
  const key = createHash('sha256')
    .update(JSON.stringify(['dsa-executable-v1', fingerprint, program]))
    .digest('hex');
  const record = cache && fingerprint ? path.join(cache, key) : null;
  if (record && !refresh) {
    try {
      if ((await readFile(record, 'utf8')) === key) return 'cached';
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
  }
  await execute();
  if (record) {
    await mkdir(cache, { recursive: true });
    await writeFile(record, key);
  }
  return 'executed';
}

async function command(file, args, timeout) {
  const { stderr } = await run(file, args, { timeout });
  if (stderr) process.stderr.write(stderr);
}

async function check(program, execute) {
  const result = await verifyExecutable({
    cache: process.env.DSA_EXECUTABLE_CACHE,
    fingerprint: process.env.DSA_EXECUTABLE_FINGERPRINT,
    refresh: process.env.DSA_EXECUTABLE_REFRESH === '1',
    program,
    execute,
  });
  console.log('Executable ' + program.language + ': ' + result);
}

export async function verifyCpp(file, binary, flags, compileTimeout = 30000, runTimeout = 30000) {
  await check(
    {
      language: 'cpp',
      source: await readFile(file, 'utf8'),
      flags,
      compileTimeout,
      runTimeout,
    },
    async () => {
      await command('g++', [...flags, file, '-o', binary], compileTimeout);
      await command(binary, [], runTimeout);
    },
  );
}

export async function verifyPython(file, timeout = 30000) {
  await check({ language: 'python', source: await readFile(file, 'utf8'), timeout }, () =>
    command('python3', [file], timeout),
  );
}
