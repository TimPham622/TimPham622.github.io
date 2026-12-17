import { test } from 'node:test';
import assert from 'node:assert/strict';
import { diagramDisplayWidth, sizeDiagramImages } from './dsa/diagram-sizing.mjs';

test('small and medium diagrams double their intrinsic width, with the existing large-diagram cap', () => {
  assert.equal(diagramDisplayWidth('<svg width="150pt" height="50pt">'), 400);
  assert.equal(diagramDisplayWidth('<svg width="240px">'), 480);
  assert.equal(diagramDisplayWidth('<svg width="200">'), 400);
  assert.equal(diagramDisplayWidth('<svg width="345pt">'), 690);
  assert.equal(diagramDisplayWidth('<svg width="1000pt">'), 690);
  assert.throws(() => diagramDisplayWidth('<svg width="0pt">'), /Invalid/);
  assert.throws(() => diagramDisplayWidth('<svg viewBox="0 0 10 10">'), /Missing/);
});

test('only generated TikZ figure images receive display widths', () => {
  const diagram =
    '<figure class="tikz-figure"><img src="/DSA-Guide/assets/diagrams/abc.svg" alt="Example"></figure>';
  const photo = '<img src="/DSA-Guide/assets/photos/example.jpg" alt="Photo">';
  const widget = '<section data-dsa-visualiser="stack"></section>';
  const html = diagram + photo + widget;
  assert.equal(
    sizeDiagramImages(html, new Map([['abc', 400]])),
    diagram.replace('.svg"', '.svg" width="400"') + photo + widget,
  );
  assert.throws(() => sizeDiagramImages(diagram, new Map()), /Missing display width/);
});
