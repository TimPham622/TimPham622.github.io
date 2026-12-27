// Record algorithm events at build time. Only numeric data reaches TikZ.
export function sortTrace({ algorithm, values }) {
  if (
    !Array.isArray(values) ||
    values.length < 2 ||
    values.length > 8 ||
    !values.every((x) => Number.isInteger(x) && x >= 0 && x <= 999)
  )
    throw Error('Sort animation needs 2–8 integers from 0 to 999');
  const a = [...values],
    frames = [];
  const show = (caption, ...highlight) => frames.push({ values: [...a], highlight, caption });
  function swap(i, j) {
    [a[i], a[j]] = [a[j], a[i]];
  }
  show('Start with the original array.');
  if (algorithm === 'selection') {
    for (let i = 0; i < a.length - 1; i++) {
      let min = i;
      for (let j = i + 1; j < a.length; j++) {
        const previous = a[min];
        if (a[j] < previous) min = j;
        show(`Compare ${previous} and ${a[j]}. The smallest so far is ${a[min]}.`, min);
      }
      swap(i, min);
      show(`${a[i]} is in its final position at index ${i}.`, i);
    }
  } else if (algorithm === 'bubble') {
    for (let end = a.length - 1; end > 0; end--) {
      let changed = false;
      for (let j = 0; j < end; j++) {
        const move = a[j] > a[j + 1];
        show(
          `Compare ${a[j]} and ${a[j + 1]}. ${move ? 'Swap them.' : 'Keep their order.'}`,
          j,
          j + 1,
        );
        if (move) {
          swap(j, j + 1);
          changed = true;
          show(`${a[j + 1]} moves one place right.`, j, j + 1);
        }
      }
      show(`${a[end]} is in its final position.`, end);
      if (!changed) break;
    }
  } else if (algorithm === 'insertion') {
    for (let i = 1; i < a.length; i++) {
      const key = a[i];
      let j = i;
      show(`Save ${key} as the key.`, i);
      while (j > 0 && a[j - 1] > key) {
        a[j] = a[j - 1];
        j--;
        show(`Shift ${a[j]} right. The highlighted slot is free. Key = ${key}.`, j);
      }
      a[j] = key;
      show(`Insert ${key} at index ${j}. The prefix through index ${i} is sorted.`, j);
    }
  } else if (algorithm === 'heap') {
    function sift(i, end) {
      while (2 * i + 1 < end) {
        let child = 2 * i + 1;
        if (child + 1 < end && a[child + 1] > a[child]) child++;
        if (a[i] >= a[child]) break;
        swap(i, child);
        show(`Sift down. ${a[i]} moves above ${a[child]}.`, i, child);
        i = child;
      }
    }
    for (let i = Math.floor(a.length / 2) - 1; i >= 0; i--) sift(i, a.length);
    show('The maximum is at the root of the heap.', 0);
    for (let end = a.length - 1; end > 0; end--) {
      swap(0, end);
      show(
        `Move ${a[end]} to index ${end}. Only the first ${end} ${end === 1 ? 'entry remains' : 'entries remain'} in the heap.`,
        end,
      );
      sift(0, end);
    }
  } else if (algorithm === 'radix') {
    for (let place = 1; place <= Math.max(...a); place *= 10) {
      const bins = Array.from({ length: 10 }, () => []);
      for (const x of a) bins[Math.floor(x / place) % 10].push(x);
      a.splice(0, a.length, ...bins.flat());
      show(
        `Sort by the ${{ 1: 'units', 10: 'tens', 100: 'hundreds' }[place]} digit. Keep equal digits in their previous order.`,
      );
    }
  } else throw Error('Unknown sort animation');
  show('The array is sorted.');
  return frames;
}
