import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { JSDOM } from 'jsdom';
import { renderMarkdown } from './build-dsa.mjs';

test('dynamic array renders a trusted interactive with isolated state, capacity and actual API calls', async () => {
  const { html, diagrams } = renderMarkdown('~~~visualiser\ndynamic-array\n~~~');
  assert.equal(diagrams.size, 0);
  assert.match(html, /data-viz-controls hidden/);
  assert.match(html, /data-viz-fallback/);
  assert.doesNotMatch(html, /class="code-block"/);
  const dom = new JSDOM(html + html, { runScripts: 'outside-only' });
  try {
    dom.window.eval(await readFile(new URL('../dsa/visualisers.js', import.meta.url), 'utf8'));
    const [first, second] = dom.window.document.querySelectorAll('[data-dsa-visualiser]');
    const field = (key, widget = first) => widget.querySelector('[data-viz-' + key + ']');
    const click = (action) => first.querySelector('[data-viz-action="' + action + '"]').click();
    const value = (x) => {
      field('value').value = String(x);
    };
    const index = (i) => {
      field('index').value = String(i);
    };
    const values = () =>
      [...first.querySelectorAll('.viz-cell:not(.viz-spare) .viz-number')].map((cell) =>
        Number(cell.textContent),
      );
    const highlighted = () => first.querySelectorAll('.is-highlighted').length;
    const status = () => field('status').textContent;
    assert.equal(field('controls').hidden, false);
    assert.equal(field('fallback').hidden, true);
    click('pop');
    assert.match(status(), /empty/);
    value(4);
    click('append');
    value(7);
    click('append');
    value(2);
    click('append');
    assert.deepEqual(values(), [4, 7, 2]);
    assert.match(field('size').textContent, /Size: 3 · Model capacity: 4/);
    assert.match(status(), /copy 2 existing entries/);
    assert.equal(first.querySelectorAll('.viz-spare').length, 1);
    index(1);
    value(9);
    click('insert');
    assert.deepEqual(values(), [4, 9, 7, 2]);
    assert.equal(highlighted(), 2);
    assert.equal(field('cpp').textContent, 'a.insert(a.begin() + 1, 9);');
    assert.equal(field('python').textContent, 'a.insert(1, 9)');
    click('read');
    assert.match(status(), /Read 9/);
    assert.equal(highlighted(), 0);
    value(-3);
    click('update');
    assert.deepEqual(values(), [4, -3, 7, 2]);
    assert.equal(field('python').textContent, 'a[1] = -3');
    value(7);
    click('find');
    assert.match(status(), /First match at index 2/);
    assert.equal(highlighted(), 3);
    value(99);
    click('find');
    assert.match(status(), /Not found/);
    assert.equal(highlighted(), 4);
    click('erase');
    assert.deepEqual(values(), [4, 7, 2]);
    assert.equal(highlighted(), 2);
    click('pop');
    assert.deepEqual(values(), [4, 7]);
    assert.match(field('size').textContent, /Model capacity: 4/);
    index(2);
    click('read');
    assert.match(status(), /Invalid index/);
    value(2147483648);
    click('append');
    assert.match(status(), /Enter an integer/);
    assert.deepEqual(values(), [4, 7]);
    value(4);
    click('append');
    click('find');
    assert.match(status(), /First match at index 0/);
    for (let i = values().length; i < 12; i++) click('append');
    click('append');
    assert.equal(values().length, 12);
    assert.match(status(), /Display limit/);
    click('capacity');
    assert.match(field('size').textContent, /Model capacity: 16/);
    assert.equal(field('python').textContent, 'No public list capacity API');
    click('size');
    assert.equal(field('python').textContent, 'len(a)');
    click('empty');
    assert.match(status(), /false/);
    assert.match(field('size', second).textContent, /Size: 0 · Model capacity: 0/);
    click('reset');
    assert.deepEqual(values(), []);
    assert.match(field('size').textContent, /Size: 0 · Model capacity: 0/);
    assert.equal(field('history').children.length, 1);
    assert.equal(field('index').value, '0');
  } finally {
    dom.window.close();
  }
});
