/* Logical ADT demonstrations, not implementations or complexity benchmarks. */
(() => {
  const limit = 12;
  function linkedWidget(widget, doubly) {
    const field = (key) => widget.querySelector('[data-viz-' + key + ']');
    const valueInput = field('value'),
      indexInput = field('index');
    const items = field('items'),
      history = field('history');
    const buttons = [...widget.querySelectorAll('[data-viz-action]')];
    let head = null,
      tail = null,
      n = 0,
      nextId = 1;
    let visited = [],
      selected = null,
      steps = 0;
    function element(tag, text, cls) {
      const e = document.createElement(tag);
      e.textContent = text;
      if (cls) e.className = cls;
      return e;
    }
    function at(i) {
      let p;
      if (doubly && i > n - 1 - i) {
        p = tail;
        visited.push(p);
        for (let j = n - 1; j > i; --j) {
          p = p.prev;
          visited.push(p);
        }
      } else {
        p = head;
        visited.push(p);
        for (let j = 0; j < i; ++j) {
          p = p.next;
          visited.push(p);
        }
      }
      return p;
    }
    function snapshot() {
      const out = [];
      for (let p = head; p; p = p.next) out.push(p.value + ' (#' + p.id + ')');
      return out.join(' → ') || 'NONE';
    }
    function render() {
      items.replaceChildren();
      if (!head) items.append(element('li', 'Head = Tail = NONE', 'viz-empty'));
      else {
        if (doubly) items.append(element('li', 'NONE', 'viz-null'));
        let i = 0;
        for (let p = head; p; p = p.next, ++i) {
          const cell = element(
            'li',
            '',
            'viz-cell' +
              (visited.includes(p) ? ' is-highlighted' : '') +
              (p === selected ? ' viz-selected' : ''),
          );
          cell.append(element('span', String(p.value), 'viz-number'));
          cell.append(element('span', '#' + p.id + ' · index ' + i, 'viz-node-id'));
          const ends = [];
          if (p === head) ends.push('Head');
          if (p === tail) ends.push('Tail');
          if (ends.length) cell.append(element('span', ends.join(' / '), 'viz-end'));
          items.append(cell);
          items.append(element('li', doubly && p.next ? '⇄' : '→', 'viz-link'));
        }
        items.append(element('li', 'NONE', 'viz-null'));
      }
      field('size').textContent = 'Size: ' + n + ' · Empty: ' + !n;
    }
    function record(label, message) {
      const trace = visited.length
        ? ' Visited: ' + visited.map((p) => '#' + p.id).join(' → ') + '.'
        : '';
      field('status').textContent = label + ': ' + message + trace;
      if (!steps++) history.replaceChildren();
      history.append(element('li', label + ' — ' + message + trace + ' | ' + snapshot()));
      history.scrollTop = history.scrollHeight;
      render();
    }
    function integer(input) {
      const raw = input.value.trim(),
        x = Number(raw);
      return raw && Number.isSafeInteger(x) ? x : null;
    }
    function operate(action, label) {
      visited = [];
      selected = null;
      if (action === 'reset') {
        head = tail = null;
        n = 0;
        nextId = 1;
        steps = 0;
        valueInput.value = '';
        indexInput.value = '0';
        record(label, 'Collection and previous history cleared.');
        return;
      }
      if (action === 'size' || action === 'empty') {
        record(label, action === 'size' ? String(n) : String(!n));
        return;
      }
      const x = integer(valueInput),
        i = integer(indexInput);
      if (action === 'find') {
        if (x === null) {
          record(label, 'Enter a whole number.');
          return;
        }
        let j = 0;
        for (let p = head; p; p = p.next, ++j) {
          visited.push(p);
          if (p.value === x) {
            selected = p;
            record(label + '(' + x + ')', 'Found first match at index ' + j + '.');
            return;
          }
        }
        record(label + '(' + x + ')', 'Not found.');
        return;
      }
      if (!['insert', 'erase', 'read'].includes(action)) return;
      if (i === null || i < 0 || (action === 'insert' ? i > n : i >= n)) {
        record(label, 'Invalid index for this operation.');
        return;
      }
      if (action === 'read') {
        selected = at(i);
        record(label + '(' + i + ')', 'Read ' + selected.value + '; no links changed.');
        return;
      }
      if (action === 'insert') {
        if (x === null) {
          record(label, 'Enter a whole number.');
          return;
        }
        if (n >= limit) {
          record(label, 'Display limit of 12 nodes reached.');
          return;
        }
        let prev = null,
          next = null;
        if (i === 0) next = head;
        else if (i === n) prev = tail;
        else if (doubly) {
          next = at(i);
          prev = next.prev;
        } else {
          prev = at(i - 1);
          next = prev.next;
        }
        const fresh = { id: nextId++, value: x, next };
        if (doubly) fresh.prev = prev;
        if (prev) prev.next = fresh;
        else head = fresh;
        if (doubly && next) next.prev = fresh;
        if (!next) tail = fresh;
        ++n;
        selected = fresh;
        record(
          label + '(' + i + ', ' + x + ')',
          'Connected new node #' +
            fresh.id +
            ' between ' +
            (prev ? '#' + prev.id : 'NONE') +
            ' and ' +
            (next ? '#' + next.id : 'NONE') +
            '.',
        );
        return;
      }
      let prev, old;
      if (doubly) {
        old = at(i);
        prev = old.prev;
      } else {
        prev = i === 0 ? null : at(i - 1);
        old = prev ? prev.next : head;
        visited.push(old);
      }
      const next = old.next;
      if (prev) prev.next = next;
      else head = next;
      if (doubly && next) next.prev = prev;
      if (!next) tail = prev;
      --n;
      record(
        label + '(' + i + ')',
        'Removed ' +
          old.value +
          ' (#' +
          old.id +
          '); connected ' +
          (prev ? '#' + prev.id : 'NONE') +
          ' to ' +
          (next ? '#' + next.id : 'NONE') +
          '.',
      );
    }
    for (const b of buttons)
      b.addEventListener('click', () => operate(b.dataset.vizAction, b.textContent));
    for (const input of [valueInput, indexInput])
      input.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') {
          event.preventDefault();
          operate('insert', 'Insert at index');
        }
      });
    render();
    field('controls').hidden = false;
    field('fallback').hidden = true;
  }
  function arrayWidget(widget) {
    const field = (key) => widget.querySelector('[data-viz-' + key + ']');
    const valueInput = field('value');
    const indexInput = field('index');
    const items = field('items');
    const history = field('history');
    let values = [];
    let capacity = 0;
    let highlighted = [];
    let selected = -1;
    let steps = 0;

    function element(tag, text, cls) {
      const node = document.createElement(tag);
      node.textContent = text;
      if (cls) node.className = cls;
      return node;
    }

    function render() {
      items.replaceChildren();
      if (!capacity) items.append(element('li', 'No allocated slots', 'viz-empty'));
      for (let i = 0; i < capacity; i++) {
        const spare = i >= values.length;
        const cell = element(
          'li',
          '',
          'viz-cell' +
            (spare ? ' viz-spare' : '') +
            (highlighted.includes(i) ? ' is-highlighted' : '') +
            (selected === i ? ' viz-selected' : ''),
        );
        cell.append(element('span', spare ? '—' : String(values[i]), 'viz-number'));
        cell.append(element('span', 'Index ' + i + (spare ? ' · spare' : ''), 'viz-node-id'));
        items.append(cell);
      }
      field('size').textContent =
        'Size: ' + values.length + ' · Model capacity: ' + capacity + ' · Empty: ' + !values.length;
    }

    function record(label, result, cpp = '—', python = '—') {
      field('status').textContent = label + ': ' + result;
      field('cpp').textContent = cpp;
      field('python').textContent = python;
      if (!steps++) history.replaceChildren();
      history.append(
        element(
          'li',
          label + ' — ' + result + ' | [' + values.join(', ') + '] · capacity ' + capacity,
        ),
      );
      history.scrollTop = history.scrollHeight;
      render();
    }

    function integer(input) {
      const raw = input.value.trim();
      const x = Number(raw);
      return raw && Number.isSafeInteger(x) ? x : null;
    }

    function operate(action, label) {
      highlighted = [];
      selected = -1;
      const n = values.length;
      const i = integer(indexInput);
      const x = integer(valueInput);
      if (action === 'reset') {
        values = [];
        capacity = 0;
        steps = 0;
        valueInput.value = '';
        indexInput.value = '0';
        record(label, 'Array and previous history cleared.', 'std::vector<int> a;', 'a = []');
        return;
      }
      if (action === 'size') {
        record(label, String(n), 'a.size()', 'len(a)');
        return;
      }
      if (action === 'empty') {
        record(label, String(!n), 'a.empty()', 'not a');
        return;
      }
      if (action === 'capacity') {
        record(
          label,
          'Model capacity: ' + capacity + '. Real library allocation may differ.',
          'a.capacity()',
          'No public list capacity API',
        );
        return;
      }
      if (
        ['insert', 'erase', 'read', 'update'].includes(action) &&
        (i === null || i < 0 || (action === 'insert' ? i > n : i >= n))
      ) {
        record(label, 'Invalid index for this operation. No change.');
        return;
      }
      if (
        ['append', 'insert', 'update', 'find'].includes(action) &&
        (x === null || x < -2147483648 || x > 2147483647)
      ) {
        record(label, 'Enter an integer from -2147483648 to 2147483647. No change.');
        return;
      }
      if (action === 'append' || action === 'insert') {
        if (n >= limit) {
          record(label, 'Display limit of 12 entries reached. No change.');
          return;
        }
        const at = action === 'append' ? n : i;
        let growth = '';
        if (n === capacity) {
          const previous = capacity;
          capacity = Math.max(1, capacity * 2);
          growth =
            ' Model reallocation: capacity ' +
            previous +
            ' → ' +
            capacity +
            '; copy ' +
            n +
            ' existing entries.';
        }
        values.splice(at, 0, x);
        for (let j = at + 1; j < values.length; j++) highlighted.push(j);
        selected = at;
        record(
          label,
          'Inserted ' +
            x +
            ' at index ' +
            at +
            '; shifted ' +
            (n - at) +
            ' existing entries right.' +
            growth,
          action === 'append'
            ? 'a.push_back(' + x + ');'
            : 'a.insert(a.begin() + ' + at + ', ' + x + ');',
          action === 'append' ? 'a.append(' + x + ')' : 'a.insert(' + at + ', ' + x + ')',
        );
        return;
      }
      if (action === 'erase' || action === 'pop') {
        if (!n) {
          record(label, 'The array is empty. No change.');
          return;
        }
        const at = action === 'pop' ? n - 1 : i;
        const [removed] = values.splice(at, 1);
        for (let j = at; j < values.length; j++) highlighted.push(j);
        record(
          label,
          'Removed ' +
            removed +
            ' from index ' +
            at +
            '; shifted ' +
            (n - at - 1) +
            ' entries left. Model capacity unchanged.',
          action === 'pop' ? 'a.pop_back();' : 'a.erase(a.begin() + ' + at + ');',
          action === 'pop' ? 'a.pop()' : 'a.pop(' + at + ')',
        );
        return;
      }
      if (action === 'read') {
        selected = i;
        record(
          label,
          'Read ' + values[i] + ' at index ' + i + '; no entries shifted.',
          'a.at(' + i + ')',
          'a[' + i + ']',
        );
        return;
      }
      if (action === 'update') {
        const previous = values[i];
        values[i] = x;
        selected = i;
        record(
          label,
          'Replaced ' + previous + ' with ' + x + ' at index ' + i + '; no entries shifted.',
          'a.at(' + i + ') = ' + x + ';',
          'a[' + i + '] = ' + x,
        );
        return;
      }
      if (action === 'find') {
        for (let j = 0; j < n; j++) {
          highlighted.push(j);
          if (values[j] === x) {
            selected = j;
            break;
          }
        }
        record(
          label,
          (selected < 0 ? 'Not found' : 'First match at index ' + selected) +
            '; inspected ' +
            highlighted.length +
            ' entries.',
          'std::find(a.begin(), a.end(), ' + x + ')',
          x + ' in a  # a.index(' + x + ') if present',
        );
      }
    }

    for (const button of widget.querySelectorAll('[data-viz-action]')) {
      button.addEventListener('click', () => operate(button.dataset.vizAction, button.textContent));
    }
    valueInput.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        operate('append', 'Append');
      }
    });
    render();
    field('controls').hidden = false;
    field('fallback').hidden = true;
  }

  for (const widget of document.querySelectorAll('[data-dsa-visualiser]')) {
    const kind = widget.dataset.dsaVisualiser;
    if (kind === 'dynamic-array') {
      arrayWidget(widget);
      continue;
    }
    if (kind === 'singly-linked' || kind === 'doubly-linked') {
      linkedWidget(widget, kind === 'doubly-linked');
      continue;
    }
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
      size.textContent =
        'Size: ' + values.length + ' · Empty: ' + (values.length ? 'false' : 'true');
    }

    function record(operation, result) {
      status.textContent = operation + ': ' + result;
      if (!steps) history.replaceChildren();
      steps++;
      history.append(
        element('li', operation + ' — ' + result + ' | ' + order + ': [' + values.join(', ') + ']'),
      );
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
      const adding = ['push', 'enqueue', 'push-front', 'push-back'].includes(action);
      const removing = ['pop', 'dequeue', 'pop-front', 'pop-back'].includes(action);
      const peeking = ['top', 'front', 'back'].includes(action);
      if (!adding && !removing && !peeking) return;
      const front = ['push-front', 'dequeue', 'pop-front', 'front'].includes(action);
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
    input.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        const button = buttons.find((b) => b.dataset.vizAction === primary);
        if (button) operate(primary, button.textContent);
      }
    });
    render();
    controls.hidden = false;
    fallback.hidden = true;
  }
})();
