---
title: Sorting fundamentals
group: Algorithms
order: 14
---

Sorting arranges values in a specified order.


Imagine opening a folder with hundreds of downloads. I might sort by date to bring the recent files together, or by name to make a particular file easier to find. In either case we're changing the order according to a key, without adding or losing any records.

## A. What does sorted mean?

A sorted sequence follows a consistent ordering rule.

Statistics often starts by putting data in increasing order. Finding a median or identifying the lower quartile depends on rank rather than the original order of observations. Before looking at sorting methods, notice that ordering a list must retain its frequency distribution. If a value occurs twice, it must still occur twice after sorting. We are changing the arrangement, not the data set.

Take a table of student marks where the names are already in alphabetical order. If we sort by mark, we may want the students with equal marks to stay in that same name order. That's where stability becomes useful when we're working with several fields.

For ascending integer order, each entry must be no greater than the entry after it. Equal values are allowed. For records, we may compare only one field, such as the date, rather than the entire record.

Suppose we start with `[5,2,5]` and get `[2,5]` back. The result is in order, but we've lost one of the 5s. We need to preserve every occurrence for the sort to be correct.

Stability matters when several records have equal keys. Suppose the records (Ada, 80), (Ben, 70), (Chen, 80) are already in name order. A stable sort by mark gives Ben, Ada, Chen. Ada and Chen stay in their original relative order. An unstable sort may exchange them. An in-place sort works on the original array with only constant extra element storage; we separately account for any recursion stack.

~~~context
{
  "title": "Sorting files",
  "paragraphs": [
    "A file manager can display the same set of files in name, size or date order. The selected column determines the key. A stable sort lets a second ordering retain the earlier ordering within ties.",
    "Python's sorted function returns a new list, while list.sort changes the list itself. Both support a key function and guarantee stability."
  ],
  "reference": {
    "label": "Python sorting guide",
    "url": "https://docs.python.org/3/howto/sorting.html"
  },
  "image": "dolphin",
  "caption": "Dolphin file manager, version 24.08.1."
}
~~~

## B. Selection sort

Selection sort repeatedly selects the smallest remaining value.

Imagine awarding places in a competition when the scores arrive in no particular order. Find the highest score, assign first place, then find the highest of the remaining scores. Selection sort applies that simple repeated choice to an array. Once a rank is assigned, it need not be reconsidered. The cost comes from the number of remaining scores we inspect at each stage, which decreases like an arithmetic sequence.

Start with `[5,2,4,1]`. We want the smallest value in position zero. Scan the entire unsorted portion, remembering the index of the smallest value seen. Only after the scan ends do we swap that value into position zero. We never need to touch that position again.

~~~array
{"values":[5,2,4,1],"highlight":[3],"caption":"The scan has found 1, the smallest entry."}
~~~

~~~array
{"values":[1,2,4,5],"highlight":[0],"caption":"After swapping, the first position is final."}
~~~

For the next pass, find the smallest of the remaining entries and put it at position one. The sorted prefix grows one position at a time. Finding a minimum is cheap for a small array, but doing it repeatedly costs many comparisons.

~~~pseudocode
FOR i FROM 0 TO n-2
    best ← i
    FOR j FROM i+1 TO n-1
        IF a[j] < a[best]
            best ← j
    SWAP a[i], a[best]
~~~

The first scan compares $n-1$ entries, the next $n-2$, and so on. The sum is $\frac{n(n-1)}{2}$, hence time is $\Theta(n^2)$ even if the input is already sorted. There are at most $n-1$ swaps and $O(1)$ auxiliary space. Swapping across equal records can change their order, so this version is not stable.

## C. Bubble sort

Bubble sort swaps adjacent entries that are out of order.

Imagine a row of people arranging themselves by height when they can compare only with the person beside them. Each out-of-order pair exchanges places. A tall person keeps moving past shorter neighbours, so after a full pass one tallest remaining person reaches the far end. This describes the local operation that makes a full pass useful. The repeated movement may still require much more work than choosing the tallest person directly.

Instead of searching for a minimum, compare neighbouring entries. If the left entry is greater than the right, swap them. After one complete left-to-right pass the largest remaining entry must have reached the right end: each comparison carries the larger of the two entries forward.

| Comparison in first pass | Array after decision |
| --- | --- |
| 5 and 2 | 2,5,4,1 |
| 5 and 4 | 2,4,5,1 |
| 5 and 1 | 2,4,1,5 |

~~~array
{"values":[2,4,1,5],"highlight":[3],"caption":"The largest value is now in its final position."}
~~~

Repeat on the shortened prefix. If a full pass makes no swaps, every adjacent pair is already in order and the sort can stop. Swapping only strictly out-of-order pairs preserves the order of equal entries.

~~~pseudocode
FOR end FROM n-1 DOWN TO 1
    changed ← false
    FOR j FROM 0 TO end-1
        IF a[j] > a[j+1]
            SWAP a[j], a[j+1]
            changed ← true
    IF NOT changed
        BREAK
~~~

Worst-case time is quadratic, as a reverse-ordered array needs many swaps. The early-stop version needs only one pass on sorted data, so best-case time is linear. Auxiliary space is constant.

## D. Insertion sort

Insertion sort extends a sorted prefix one entry at a time.

Think of building a sorted list of exam marks one at a time as papers are graded. You already have an ordered list. When another mark arrives, you do not need to order the old entries again; you only need to find where the new mark fits and make room. This is the useful invariant behind insertion sort. If each new mark is near its correct place, only a few entries move.

Suppose the first three entries are already sorted: `[2,4,5,1]`. To extend that sorted prefix, remember the next value (1). Shift larger entries one position right until there is room for it. We save the value first because shifting overwrites its original position.

~~~array
{"values":[2,4,5,1],"highlight":[3],"caption":"The next key is 1."}
~~~

~~~array
{"values":[1,2,4,5],"highlight":[0],"caption":"The key is inserted before every larger entry."}
~~~

~~~pseudocode
FOR i FROM 1 TO n-1
    key ← a[i]
    j ← i
    WHILE j > 0 AND a[j-1] > key
        a[j] ← a[j-1]
        j ← j-1
    a[j] ← key
~~~

The invariant is that the prefix before $i$ is sorted and contains exactly its original entries. Shifting larger values and inserting the key extends that property. Strict comparison keeps equal records in their earlier order.

If the input is nearly sorted, only a few shifts are needed. In the worst case every new key moves to the front, giving the same triangular sum as selection sort. Time is $O(n^2)$, best case $\Theta(n)$, working space $O(1)$.

## E. Comparing the methods

These three sorts differ in their work and stability.

| Algorithm | Best time | Worst time | Stable? |
| --- | --- | --- | --- |
| Selection | $\Theta(n^2)$ | $\Theta(n^2)$ | No |
| Bubble with early stop | $\Theta(n)$ | $\Theta(n^2)$ | Yes |
| Insertion | $\Theta(n)$ | $\Theta(n^2)$ | Yes |

For larger unsorted collections we usually need a different approach. C++ `std::sort` and Python `sorted` are preferable for ordinary software; the elementary algorithms teach the mechanics of ordering and moving entries. Try [VisuAlgo sorting](https://visualgo.net/en/sorting).

## F. Binary search boundaries

Binary search can locate a boundary in sorted data.

The [Searching algorithms chapter](/DSA-Guide/Searching/) explains exact matches, both boundaries and binary search on the answer. Here we recall how sorted order supports insertion positions.

A sorted array lets us ask a different question from exact search: where should a new value be inserted to keep the order? For `[2,4,4,7]`, the first position with a value at least 4 is index 1. The first position with a value greater than 4 is index 3. Together these positions describe the half-open range of all 4s. The boundary can also be $n$ when every entry is smaller.

Keep $[lo,hi)$ as the range containing unchecked positions. If `a[mid]` is smaller than $x$, none of the positions through mid can be the first qualifying position. Move lo to mid+1. Otherwise mid qualifies, but there may be an earlier qualifying position. Move hi to mid. When lo equals hi, that index is the boundary.

~~~pseudocode
FUNCTION lower_bound(a,x)
    lo ← 0; hi ← LENGTH(a)
    WHILE lo < hi
        mid ← lo + FLOOR((hi-lo)/2)
        IF a[mid] < x
            lo ← mid+1
        ELSE
            hi ← mid
    RETURN lo
~~~

Changing the comparison to $a[\text{mid}]\le x$ gives `upper_bound`, the first position strictly greater than $x$. Each iteration at least halves the unchecked range, so the time is $O(\log(n+1))$ and the loop needs constant working storage. C++ provides `std::lower_bound` and `std::upper_bound`; Python provides `bisect_left` and `bisect_right`. The returned position may be the length of the array. Check it before reading an element.

## G. Implementations

Each function changes its input list. Compare all three against a library sort, including empty, repeated and negative values.

### C++17
~~~cpp
#include <bits/stdc++.h>
using namespace std;

// Choose the smallest remaining value for the next position.
void selection(vector<int>& values) {
    int n = values.size();
    for (int i = 0; i + 1 < n; ++i) {
        int best = i;
        for (int j = i + 1; j < n; ++j) {
            if (values[j] < values[best]) {
                best = j;
            }
        }
        swap(values[i], values[best]);
    }
}

// Move larger adjacent values towards the end.
void bubble(vector<int>& values) {
    for (int end = int(values.size()) - 1; end > 0; --end) {
        bool changed = false;
        for (int j = 0; j < end; ++j) {
            if (values[j] > values[j + 1]) {
                swap(values[j], values[j + 1]);
                changed = true;
            }
        }
        if (!changed) {
            break;
        }
    }
}

// Shift larger entries to insert into the sorted prefix.
void insertion(vector<int>& values) {
    for (int i = 1; i < int(values.size()); ++i) {
        int x = values[i];
        int j = i;
        while (j > 0 && values[j - 1] > x) {
            values[j] = values[j - 1];
            --j;
        }
        values[j] = x;
    }
}

// Find the first position whose value is not smaller.
int lower(const vector<int>& values, int x) {
    int lower_limit = 0;
    int upper_limit = values.size();
    while (lower_limit < upper_limit) {
        int mid = lower_limit + (upper_limit - lower_limit) / 2;
        if (values[mid] < x) {
            lower_limit = mid + 1;
        } else {
            upper_limit = mid;
        }
    }
    return lower_limit;
}
~~~

~~~cpp-test
int main() {
    assert(lower({2, 4, 4, 7}, 4) == 1 && lower({2, 4, 4, 7}, 8) == 4 && lower({}, 2) == 0);
    for (vector<int> values :
         vector<vector<int>>{{}, {5}, {5, 2, 4, 1}, {3, -1, 3, 0}, {1, 2, 3}}) {
        vector<int> expected = values;
        sort(expected.begin(), expected.end());
        vector<int> b = values;
        selection(b);
        assert(b == expected);
        b = values;
        bubble(b);
        assert(b == expected);
        b = values;
        insertion(b);
        assert(b == expected);
    }
}
~~~

### Python
~~~python
# Choose the smallest remaining value for the next position.
def selection(values):
    for i in range(len(values) - 1):
        best = i
        for j in range(i + 1, len(values)):
            if values[j] < values[best]:
                best = j
        values[i], values[best] = values[best], values[i]


# Move larger adjacent values towards the end.
def bubble(values):
    for end in range(len(values) - 1, 0, -1):
        changed = False
        for j in range(end):
            if values[j] > values[j + 1]:
                values[j], values[j + 1] = values[j + 1], values[j]
                changed = True
        if not changed:
            break


# Shift larger entries to insert into the sorted prefix.
def insertion(values):
    for i in range(1, len(values)):
        x, j = values[i], i
        while j > 0 and values[j - 1] > x:
            values[j] = values[j - 1]
            j -= 1
        values[j] = x


# Find the first position whose value is not smaller.
def lower(values, x):
    lower_limit, upper_limit = 0, len(values)
    while lower_limit < upper_limit:
        mid = lower_limit + (upper_limit - lower_limit) // 2
        if values[mid] < x:
            lower_limit = mid + 1
        else:
            upper_limit = mid
    return lower_limit
~~~

~~~python-test
assert lower([2, 4, 4, 7], 4) == 1 and lower([2, 4, 4, 7], 8) == 4 and lower([], 2) == 0
for values in [[], [5], [5, 2, 4, 1], [3, -1, 3, 0], [1, 2, 3]]:
    for f in [selection, bubble, insertion]:
        b = values.copy()
        f(b)
        assert b == sorted(values)
~~~

Continue to [Efficient sorting](/DSA-Guide/Efficient-Sorting/).
