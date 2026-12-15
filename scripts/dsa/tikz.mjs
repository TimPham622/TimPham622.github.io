import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdtemp, writeFile, readFile, rm, mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

export const preamble = String.raw`\documentclass[tikz,border=5pt]{standalone}
\usepackage{amsmath}
\usetikzlibrary{arrows.meta,positioning,calc,shapes.geometric,trees,matrix,fit}
\definecolor{dsablue}{HTML}{E2EDF2}
\definecolor{dsablueedge}{HTML}{517487}
\definecolor{dsaamber}{HTML}{F3DFAA}
\definecolor{dsaamberedge}{HTML}{A37C2C}
\definecolor{dsaedge}{HTML}{70838B}
\definecolor{dsatext}{HTML}{253744}
\tikzset{
  dsa node/.style={circle,draw=dsablueedge,fill=dsablue,minimum size=9mm,inner sep=1pt,text=dsatext,thick},
  dsa cell/.style={rectangle,draw=dsablueedge,fill=dsablue,minimum height=8mm,inner sep=1pt,text=dsatext},
  dsa highlight/.style={draw=dsaamberedge,fill=dsaamber},
  dsa index/.style={font=\scriptsize,text=black!65,inner sep=1pt},
  dsa edge/.style={draw=dsaedge,semithick},
  dsa arrow/.style={dsa edge,-{Stealth[length=2mm]}}
}
\begin{document}
`;

export function heapTikz(spec) {
  const { values, highlight = [], caption = '', arrayOnly = false } = spec;
  if (
    !Array.isArray(values) ||
    values.length < 1 ||
    values.length > 15 ||
    values.some((v) => typeof v !== 'number' || !Number.isFinite(v)) ||
    !Array.isArray(highlight) ||
    highlight.some((i) => !Number.isInteger(i) || i < 0 || i >= values.length)
  ) {
    throw new Error('Invalid heap diagram: use 1–15 numeric values and valid highlight indices');
  }
  if (typeof caption !== 'string' || typeof arrayOnly !== 'boolean')
    throw new Error('Invalid diagram caption or arrayOnly flag');
  const n = values.length,
    levels = Math.floor(Math.log2(n)) + 1;
  const width = Math.max(3.6, Math.min(14, 1.8 * 2 ** (levels - 1)));
  const cell = Math.min(1.15, 13.5 / n);
  const fmt = (value) => Number(value.toFixed(4));
  const selected = (i) => (highlight.includes(i) ? ',dsa highlight' : '');
  const number = (value) => String(value).replace(/e([+-]?\d+)$/i, '\\times 10^{$1}');
  const lines = ['\\begin{tikzpicture}'];
  if (!arrayOnly) {
    for (let i = 0; i < n; ++i) {
      const level = Math.floor(Math.log2(i + 1));
      const x = width * ((i - (2 ** level - 1) + 0.5) / 2 ** level - 0.5);
      const y = -1.55 * level;
      lines.push(
        '\\node[dsa node' +
          selected(i) +
          ',label={[dsa index]above right:' +
          i +
          '}] (n' +
          i +
          ') at (' +
          fmt(x) +
          ',' +
          fmt(y) +
          ') {$' +
          number(values[i]) +
          '$};',
      );
    }
    for (let i = 1; i < n; ++i)
      lines.push('\\draw[dsa edge] (n' + Math.floor((i - 1) / 2) + ') -- (n' + i + ');');
  }
  const y = arrayOnly ? 0 : -1.55 * (levels - 1) - 1.35;
  for (let i = 0; i < n; ++i) {
    lines.push(
      '\\node[dsa cell' +
        selected(i) +
        ',minimum width=' +
        fmt(cell) +
        'cm,label={[dsa index]above:' +
        i +
        '}] at (' +
        fmt((i - (n - 1) / 2) * cell) +
        ',' +
        fmt(y) +
        ') {$' +
        number(values[i]) +
        '$};',
    );
  }
  lines.push('\\end{tikzpicture}');
  const alt =
    (arrayOnly ? 'Array' : 'Binary tree in level order and corresponding array') +
    ': ' +
    values.join(', ') +
    (highlight.length ? '. Highlighted indices: ' + highlight.join(', ') : '');
  return { source: lines.join('\n'), alt, caption };
}

export function rawTikz(source, alt) {
  if (!alt.trim())
    throw new Error('TikZ fences require a descriptive alt text after the language name');
  if (!/^\s*\\begin\{tikzpicture\}[\s\S]*\\end\{tikzpicture\}\s*$/.test(source)) {
    throw new Error('TikZ fences must contain a complete tikzpicture, not a full LaTeX document');
  }
  return { source, alt: alt.trim(), caption: alt.trim() };
}

export function diagramId(source) {
  return createHash('sha256')
    .update(preamble)
    .update('\0')
    .update(source)
    .digest('hex')
    .slice(0, 24);
}

// Repository-authored TeX only. Never compile untrusted uploads. No shell escape.
export async function compileDiagram(source, outputDirectory) {
  const id = diagramId(source);
  const temp = await mkdtemp(path.join(tmpdir(), 'dsa-tikz-'));
  try {
    await mkdir(outputDirectory, { recursive: true });
    await writeFile(path.join(temp, 'diagram.tex'), preamble + source + '\n\\end{document}\n');
    const options = {
      cwd: temp,
      timeout: 30000,
      maxBuffer: 4 * 1024 * 1024,
      stdio: ['ignore', 'pipe', 'pipe'],
      env: { ...process.env, openin_any: 'p', openout_any: 'p' },
    };
    execFileSync(
      'pdflatex',
      [
        '-no-shell-escape',
        '-interaction=nonstopmode',
        '-halt-on-error',
        '-file-line-error',
        'diagram.tex',
      ],
      options,
    );
    execFileSync('pdftocairo', ['-svg', 'diagram.pdf', 'diagram.svg'], options);
    const svg = await readFile(path.join(temp, 'diagram.svg'), 'utf8');
    if (!/<svg\b/.test(svg)) throw new Error('TikZ conversion did not produce SVG');
    await writeFile(path.join(outputDirectory, id + '.svg'), svg);
    await writeFile(
      path.join(outputDirectory, id + '.tex'),
      preamble + source + '\n\\end{document}\n',
    );
    return id;
  } catch (error) {
    throw new Error(
      'TikZ compilation failed for ' +
        id +
        ': ' +
        (error.code === 'ENOENT'
          ? 'Install pdflatex (TikZ and standalone packages) and pdftocairo.'
          : String(error.stdout || error.stderr || error.message).slice(-3500)),
      { cause: error },
    );
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
}
