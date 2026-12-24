import { createHash } from 'node:crypto';
import { execFile, execFileSync } from 'node:child_process';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';

const run = promisify(execFile);
const cache = process.env.DSA_EXECUTABLE_CACHE;
let fingerprint;

function toolchain() {
  fingerprint ??= [
    process.platform,
    process.arch,
    process.version,
    process.env.ImageVersion || '',
    execFileSync('g++', ['--version'], { encoding: 'utf8' }),
    execFileSync('python3', ['--version'], { encoding: 'utf8' }),
  ];
  return fingerprint;
}

export function programKey(language, source, flags, timeout, environment) {
  return createHash('sha256')
    .update(JSON.stringify([language, source, flags, timeout, environment]))
    .digest('hex');
}

// Store only successful executions, never binaries. The input includes the
// complete generated program, including test harnesses and compiler flags.
export async function verifyProgram(language, filename, flags = [], timeout = 30000) {
  if (language === 'cpp') {
    flags = ['-include', 'cassert', ...flags];
  }

  const source = await readFile(filename, 'utf8');
  const key = cache ? programKey(language, source, flags, timeout, toolchain()) : null;
  const record = key ? path.join(cache, key) : null;
  if (record && process.env.DSA_EXECUTABLE_FULL !== '1') {
    const previous = await readFile(record, 'utf8').catch((error) => {
      if (error.code !== 'ENOENT') throw error;
      return null;
    });
    if (previous === key) {
      console.log('Executable cache hit: ' + language + ' ' + key);
      return;
    }
  }
  if (language === 'cpp') {
    const binary = filename + '.bin';
    const { stderr } = await run('g++', [...flags, filename, '-o', binary], { timeout: 30000 });
    if (stderr) process.stderr.write(stderr);
    await run(binary, [], { timeout });
  } else if (language === 'python') {
    await run('python3', [filename], { timeout });
  } else {
    throw new Error('Unsupported executable language: ' + language);
  }
  if (record) {
    await mkdir(cache, { recursive: true });
    await writeFile(record, key);
  }
  console.log('Executable verified: ' + language);
}
