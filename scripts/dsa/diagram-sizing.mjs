// pdftocairo emits SVG dimensions in points. Convert to CSS pixels without
// changing the compiled SVG, TikZ source, or content-addressed cache.
const pixelsPerUnit = { pt: 96 / 72, px: 1 };
export const maximumDiagramWidth = 690;

export function diagramDisplayWidth(svg) {
  const root = svg.match(/<svg\b[^>]*>/)?.[0];
  const width = root?.match(/\bwidth="([0-9]+(?:\.[0-9]+)?)(pt|px)?"/);
  if (!width) throw new Error('Missing intrinsic TikZ SVG width');
  const intrinsic = Number(width[1]) * pixelsPerUnit[width[2] || 'px'];
  if (!Number.isFinite(intrinsic) || intrinsic <= 0) throw new Error('Invalid TikZ SVG width');
  return Math.min(maximumDiagramWidth, Math.max(1, Math.round(2 * intrinsic)));
}

export function sizeDiagramImages(html, widths) {
  return html.replace(
    /(<figure class="tikz-figure"><img src="\/DSA-Guide\/assets\/diagrams\/([a-f0-9]+)\.svg")/g,
    (tag, opening, id) => {
      const width = widths.get(id);
      if (!width) throw new Error('Missing display width for TikZ diagram ' + id);
      return opening + ' width="' + width + '"';
    },
  );
}
