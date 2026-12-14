/* Logical ADT demonstrations, not implementations or complexity benchmarks. */
(() => {
  const limit = 12;
  for (const widget of document.querySelectorAll('[data-dsa-visualiser]')) {
    const kind = widget.dataset.dsaVisualiser;
    const input = widget.querySelector('[data-viz-value]');
    const items = widget.querySelector('[data-viz-items]');
    const size = widget.querySelector('[data-viz-size]');
    const status = widget.querySelector('[data-viz-status]');
    const history = widget.querySelector('[data-viz-history]');
    const controls = widget.querySelector('[data-viz-controls]');
    const fallback = widget.querySelector('[data-viz-fallback]');
    const buttons = [...widget.querySelectorAll('[data-viz-action]')];
    let values = [];
    let highlight = -1;
    let steps = 0;
    const order = kind === 'stack' ? 'Bottom to top' : 'Front to back';
    const primary = kind === 'stack' ? 'push' : kind === 'queue' ? 'enqueue' : 'push-back';

    function element(tag, text, className) {
      const node = document.createElement(tag);
      node.textContent = text;
      if (className) node.className = className;
      return node;
    }

    function render() {
      items.replaceChildren();
      if (!values.length) {
        items.append(element('li', 'Empty', 'viz-empty'));
      } else {
        // Display stacks vertically, with the top value above the others.
        const indices = values.map((_, i) => i);
        if (kind === 'stack') indices.reverse();
        for (const i of indices) {
          const cell = element('li', '', 'viz-cell' + (i === highlight ? ' is-highlighted' : ''));
          cell.append(element('span', String(values[i]), 'viz-number'));
          const ends = [];
          if (i === 0) ends.push(kind === 'stack' ? 'Bottom' : 'Front');
          if (i === values.length - 1) ends.push(kind === 'stack' ? 'Top' : 'Back');
          if (ends.length) cell.append(element('span', ends.join(' / '), 'viz-end'));
          items.append(cell);
        }
      }
      size.textContent = 'Size: ' + values.length + ' · Empty: ' + (values.length ? 'false' : 'true');
    }

    function record(operation, result) {
      status.textContent = operation + ': ' + result;
      if (!steps) history.replaceChildren();
      steps++;
      history.append(element('li', operation + ' — ' + result + ' | ' +
        order + ': [' + values.join(', ') + ']'));
      history.scrollTop = history.scrollHeight;
      render();
    }

    function operate(action, label) {
      highlight = -1;
      if (action === 'reset') {
        values = [];
        steps = 0;
        input.value = '';
        record('Reset', 'Collection and previous history cleared.');
        return;
      }
      if (action === 'size' || action === 'empty') {
        record(label, action === 'size' ? String(values.length) : String(!values.length));
        return;
      }
      const adding = ['push','enqueue','push-front','push-back'].includes(action);
      const removing = ['pop','dequeue','pop-front','pop-back'].includes(action);
      const peeking = ['top','front','back'].includes(action);
      if (!adding && !removing && !peeking) return;
      const front = ['push-front','dequeue','pop-front','front'].includes(action);
      const end = kind === 'stack' ? 'top' : front ? 'front' : 'back';
      if (adding) {
        const raw = input.value.trim();
        const value = Number(raw);
        if (!raw || !Number.isSafeInteger(value)) {
          record(label, 'Enter a whole number within the safe integer range.');
          return;
        }
        if (values.length >= limit) {
          record(label, 'Display limit of 12 items reached; remove an item first.');
          return;
        }
        if (front) values.unshift(value);
        else values.push(value);
        highlight = front ? 0 : values.length - 1;
        record(label + '(' + value + ')', 'Added ' + value + ' at the ' + end + '.');
        return;
      }
      if (!values.length) {
        record(label, 'The collection is empty; no value to ' + (removing ? 'remove.' : 'read.'));
        return;
      }
      const index = front ? 0 : values.length - 1;
      const value = values[index];
      if (removing) {
        if (front) values.shift();
        else values.pop();
        record(label, 'Removed ' + value + ' from the ' + end + '.');
      } else {
        highlight = index;
        record(label, 'Read ' + value + ' at the ' + end + '; nothing was removed.');
      }
    }

    for (const button of buttons) {
      button.addEventListener('click', () => operate(button.dataset.vizAction, button.textContent));
    }
    input.addEventListener('keydown', event => {
      if (event.key === 'Enter') {
        event.preventDefault();
        const button = buttons.find(b => b.dataset.vizAction === primary);
        if (button) operate(primary, button.textContent);
      }
    });
    render();
    controls.hidden = false;
    fallback.hidden = true;
  }
})();
