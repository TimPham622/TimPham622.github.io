// Test fences immediately follow their language's implementation. A continuation
// can resume visible code after an inline test, without creating another listing.
export function prepareExampleMarkdown(source, { includeTests = false } = {}) {
  const lines = source.split('\n');
  const output = [];
  const opening = /^(~~~|```)([^\n]*)$/;
  const special = /^(cpp|python)-(test|continue)$/;
  let i = 0;
  function readFence(start, marker) {
    let end = start + 1;
    while (end < lines.length && lines[end].trimEnd() !== marker) end++;
    return end < lines.length ? end : -1;
  }
  while (i < lines.length) {
    const match = opening.exec(lines[i]);
    if (!match) {
      output.push(lines[i++]);
      continue;
    }
    const [, marker, info] = match;
    if (special.test(info.trim())) throw new Error('Orphan or malformed example fence: ' + info);
    const end = readFence(i, marker);
    if (end < 0) {
      output.push(...lines.slice(i));
      break;
    }
    if (marker !== '~~~' || !['cpp', 'python'].includes(info)) {
      output.push(...lines.slice(i, end + 1));
      i = end + 1;
      continue;
    }
    const code = lines.slice(i + 1, end);
    i = end + 1;
    let lastWasTest = false;
    while (i < lines.length) {
      let next = i;
      while (next < lines.length && !lines[next].trim()) next++;
      const extension = opening.exec(lines[next] || '');
      const kind = extension && special.exec(extension[2].trim());
      if (!kind) break;
      if (
        extension[1] !== '~~~' ||
        extension[2] !== kind[0] ||
        kind[1] !== info ||
        (kind[2] === 'continue') !== lastWasTest
      ) {
        throw new Error('Invalid example fence sequence: ' + extension[2]);
      }
      const close = readFence(next, '~~~');
      if (close < 0) throw new Error('Unclosed example fence: ' + kind[0]);
      lastWasTest = kind[2] === 'test';
      if (includeTests || !lastWasTest) code.push(...lines.slice(next + 1, close));
      i = close + 1;
    }
    output.push('~~~' + info, ...code, '~~~');
  }
  return output.join('\n');
}
