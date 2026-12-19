---
title: Efficient sorting and selection
group: Algorithms
order: 15
---

Efficient sorting reduces the work needed to order large collections.


We've seen that selection, bubble and insertion sort can all take quadratic work. I'd now like to use what we know about recursion and heaps to deal with larger inputs, without going through nearly the whole array again and again.

## A. Partitioning

Partitioning groups values according to a pivot.

A statistics problem may ask which observations fall below a chosen cut-off, equal it or above it. To answer that question we do not need a fully ordered data set. We need only three groups defined by an inequality. Partitioning performs that grouping in the original array. For a pivot $p$, every value belongs in exactly one of the sets $x<p$, $x=p$ or $x>p$. Once the grouping is finished, a comparison between any member of the first and last groups is unnecessary: we already know their order relative to one another.

~~~tikz An inequality cut-off partitions observations into three groups
\begin{tikzpicture}
\draw[dsa arrow] (-3.1,0)--(3.4,0);
\draw[dsa edge] (0,-.18)--(0,.18);
\foreach \x in {-2.7,-1.8,-.9,.9,1.8,2.7}{\fill[dsablueedge] (\x,0) circle (2.4pt);}
\fill[dsaamberedge] (0,0) circle (3pt);
\node[below] at (0,-.2){$p$};
\node[above,font=\small] at (-1.8,.4){$x<p$};
\node[above,font=\small] at (0,.4){$x=p$};
\node[above,font=\small] at (1.8,.4){$x>p$};
\end{tikzpicture}
~~~

Choose a value called the pivot. Our goal is to rearrange a range so that values smaller than the pivot come first, values equal to it come next, and larger values come last. Neither the smaller nor larger region has to be sorted yet.

Take `[6,2,8,4,2,5]` and choose 4 as our pivot. We could end up with `[2,2,4,8,5,6]`. Notice that the middle region is already where it needs to be in the sorted range. Everything smaller is to its left and everything larger is to its right.

~~~array
{"values":[6,2,8,4,2,5],"highlight":[3],"caption":"Choose 4 as the pivot value."}
~~~

~~~array
{"values":[2,2,4,8,5,6],"highlight":[2],"caption":"One possible partition. Only the middle is fixed."}
~~~

Use three boundaries: `lo` through `lt - 1` contains smaller values, `lt` through `i - 1` contains equal values, `i` through `gt - 1` is unexamined, and `gt` through `hi - 1` contains larger values. All ranges exclude their right endpoint. Start with `lt = i = lo` and `gt = hi`. The unexamined region initially contains everything.

When a value is smaller, swap it to lt and move both lt and $i$ forward. If it is equal, move $i$ forward. If it is larger, reduce gt and swap it with the value at gt. Do not move $i$ yet: the incoming value has not been checked.

~~~pseudocode
FUNCTION partition(a,lo,hi,pivot)
    lt ← lo; i ← lo; gt ← hi
    WHILE i < gt
        IF a[i] < pivot
            SWAP a[i], a[lt]
            i ← i+1; lt ← lt+1
        ELSE IF a[i] > pivot
            gt ← gt-1
            SWAP a[i], a[gt]
        ELSE
            i ← i+1
    RETURN (lt,gt)
~~~

Each iteration shrinks the unexamined region by one, giving linear work and constant extra storage. Choosing a pivot from the range ensures the equal region is nonempty. This three-way scheme avoids repeatedly sorting equal values.

## B. Quicksort

Quicksort recursively sorts the partitions around a pivot.

Suppose a large batch of marked work is distributed among several graders. First divide the marks into those below, equal to and above a cut-off. The two remaining groups can be ordered independently, and we already know which group belongs first. That is the recursive step of quicksort. If a cut-off puts almost everything into one group, the next stage has nearly as much work as the first. The sizes of the groups determine whether division really saves time.

After partitioning, recursively sort the smaller and larger regions. Leave the equal region alone. A range of length zero or one is already sorted.

~~~pseudocode
PROCEDURE quicksort(a,lo,hi)
    IF hi-lo ≤ 1
        RETURN
    pivot ← RANDOM VALUE FROM a[lo:hi]
    (lt,gt) ← partition(a,lo,hi,pivot)
    quicksort(a,lo,lt)
    quicksort(a,gt,hi)
~~~

If every split is roughly even, each level of calls processes about $n$ entries in total and there are about $\log_2 n$ levels. This gives $\Theta(n\log n)$ work. If one side repeatedly has $n-1$ entries, work is $n+(n-1)$+...+1, or quadratic. Random pivot selection makes the expected work $O(n\log n)$ for any fixed input with distinct keys; grouping equal values also helps repeated keys. Worst-case time remains quadratic. Recursive stack depth is expected logarithmic and worst-case linear. This implementation is unstable.

~~~context
{
  "title": "Hoare's sorting algorithms",
  "paragraphs": [
    "Tony Hoare developed quicksort and the selection algorithm he called Find. Both start by dividing the input around a chosen value. Quicksort continues on both sides; selection continues only on the side containing the desired rank.",
    "The two algorithms illustrate how a single partitioning operation can answer different questions. The three-way version in this lesson also groups equal values."
  ],
  "image": "hoare",
  "caption": "Tony Hoare speaking at FLoC, August 2006.",
  "reference": {
    "label": "Microsoft Research: Tony Hoare",
    "url": "https://www.microsoft.com/en-us/research/people/thoare/"
  }
}
~~~

## C. Quickselect

Quickselect finds an entry of a specified rank without sorting everything.

Finding a median is a rank question. If all we need is the middle observation, arranging the smallest half internally has no effect on the answer. Once a partition shows that the middle rank falls in one group, the other group can be left unordered. This is the extra saving of quickselect compared with quicksort. The argument works for any requested rank, including a quartile position.

Suppose an application needs the kth smallest value but does not need a sorted array. After partitioning, we know which positions belong to each of the three regions. With zero-based $k$, if `lt <= k < gt`, the answer is the pivot. If $k$ is smaller than `lt`, continue only on the smaller region. Otherwise continue on the larger region.

~~~pseudocode
FUNCTION quickselect(a,k)
    lo ← 0; hi ← LENGTH(a)
    WHILE true
        (lt,gt) ← partition(a,lo,hi,RANDOM VALUE FROM a[lo:hi])
        IF k < lt
            hi ← lt
        ELSE IF k ≥ gt
            lo ← gt
        ELSE
            RETURN a[k]
~~~

With balanced partitions the work is $n+n/2+n/4+\cdots$, less than $2n$. With random pivots the expected time is linear; repeatedly unfortunate choices still give quadratic worst-case time. The loop uses constant extra working space. It changes the input, but it need not finish sorting it.

## D. Merge sort

Merge sort recursively sorts halves and merges them.

Imagine two school classes that have already put their results in ascending order. To combine their lists, you only need to compare the first unused result from each class. All later results in each class must be at least as large as its first unused result. This establishes a very useful local decision: the smaller front value is the next overall value. Repeating it produces an ordered combination without sorting all the values again.

Merge sort arranges for this situation by dividing the original data into smaller groups, sorting them independently, and then combining them. It is the sorting counterpart of adding totals from disjoint groups.

Quicksort partitions first and sorts afterwards. Merge sort splits by position first, sorts the two halves, then combines them. If we have sorted halves `[2,6,8]` and `[1,4,5]`, compare their first unused entries. The smaller of those entries is the smallest remaining overall. Append it and advance only that half.

| Left remaining | Right remaining | Output |
| --- | --- | --- |
| 2,6,8 | 1,4,5 | empty |
| 2,6,8 | 4,5 | 1 |
| 6,8 | 4,5 | 1,2 |
| 6,8 | 5 | 1,2,4 |
| 6,8 | empty | 1,2,4,5 |
| empty | empty | 1,2,4,5,6,8 |

~~~array
{"values":[1,2,4,5,6,8],"highlight":[3],"caption":"Merging has preserved every value in sorted order."}
~~~

~~~pseudocode
FUNCTION merge_sort(a)
    IF LENGTH(a) ≤ 1
        RETURN a
    split a into left and right halves
    left ← merge_sort(left)
    right ← merge_sort(right)
    out ← []
    WHILE both halves have unused values
        APPEND the smaller front value to out
        advance that half (choose left on ties)
    APPEND remaining values
    RETURN out
~~~

A merge of $m$ entries performs at most $m-1$ comparisons and writes $m$ entries. At a level, all ranges together contain $n$ entries; each level costs linear work and the number of levels grows logarithmically. Time is $\Theta(n\log n)$, auxiliary space $O(n)$ for the sequential array implementation, and stable when ties choose the left half. The returned array is output space; temporary arrays also need linear peak storage.

## E. Heapsort

Heapsort repeatedly extracts an extreme value from a heap.

Think of selecting successive winners from a competition. Instead of rechecking every score after announcing a winner, maintain the heap property that makes the highest remaining score easy to find. Move that score to its final rank and repair only the affected path. This changes selection sort's repeated full scans into repeated logarithmic repairs.

The [Heaps chapter](/DSA-Guide/Heaps/) showed how a max-heap keeps the largest value at its root. Build a max-heap inside the original array. Swap the root with the last entry. This fixes the largest value at the end. Exclude that entry from the heap and sift the new root down to restore heap order.

~~~array
{"values":[9,6,7,2,4],"highlight":[0],"caption":"A max-heap in array form."}
~~~

~~~array
{"values":[4,6,7,2,9],"highlight":[4],"caption":"9 is final. Restore heap order only in the first four positions."}
~~~

~~~pseudocode
BUILD_MAX_HEAP(a)
FOR end FROM n-1 DOWN TO 1
    SWAP a[0], a[end]
    SIFT_DOWN(a,0,end)  // end is excluded from heap
~~~

Bottom-up construction takes linear time. There are $n-1$ removals, each requiring at most logarithmic work. Worst-case time is $O(n\log n)$, with constant working space for iterative sift-down. Swaps make heapsort unstable.

| Algorithm | Time (worst) | Extra working space (worst) | Stable |
| --- | --- | --- | --- |
| Quicksort | $O(n^2)$ | $O(n)$ stack | No |
| Merge sort | $\Theta(n\log n)$ | $O(n)$ | Yes |
| Heapsort | $O(n\log n)$ | $O(1)$ | No |
| Quickselect | $O(n^2)$, expected linear | $O(1)$ | Not a sort |

Try [VisuAlgo sorting](https://visualgo.net/en/sorting). In applications use `std::sort` or `list.sort` for general sorting; C++ `std::nth_element` offers selection without fully sorting.

## F. Implementations

The random generator is seeded here so test runs are reproducible. All ranges are half-open. Quickselect requires a valid $k$.

### C++17
~~~cpp
#include <bits/stdc++.h>
using namespace std;

// Partition or merge smaller regions to reduce comparisons.
mt19937 random_generator(23);

// Separate values below, equal to and above the pivot.
pair<int, int> partition3(vector<int>& values, int lower_limit, int upper_limit) {
    int p = values[uniform_int_distribution<int>(lower_limit, upper_limit - 1)(random_generator)];
    int lt = lower_limit;
    int i = lower_limit;
    int gt = upper_limit;
    while (i < gt) {
        if (values[i] < p) {
            swap(values[lt], values[i]);
            lt++;
            i++;
        } else if (values[i] > p) {
            gt--;
            swap(values[i], values[gt]);
        } else {
            i++;
        }
    }
    return {lt, gt};
}

// Recurse only on regions outside the equal partition.
void quick(vector<int>& values, int lower_limit, int upper_limit) {
    if (upper_limit - lower_limit <= 1) {
        return;
    }
    pair<int, int> bounds = partition3(values, lower_limit, upper_limit);
    int lt = bounds.first;
    int gt = bounds.second;
    quick(values, lower_limit, lt);
    quick(values, gt, upper_limit);
}

// Continue only in the partition containing the target rank.
int select_k(vector<int>& values, int k) {
    int lower_limit = 0;
    int upper_limit = values.size();
    while (true) {
        pair<int, int> bounds = partition3(values, lower_limit, upper_limit);
        int lt = bounds.first;
        int gt = bounds.second;
        if (k < lt) {
            upper_limit = lt;
        } else if (k >= gt) {
            lower_limit = gt;
        } else {
            return values[k];
        }
    }
}

// Merge two sorted halves in ascending order.
vector<int> merge_sort(const vector<int>& values) {
    if (values.size() <= 1) {
        return values;
    }
    int mid = values.size() / 2;
    vector<int> left(values.begin(), values.begin() + mid);
    vector<int> right(values.begin() + mid, values.end());
    left = merge_sort(left);
    right = merge_sort(right);
    vector<int> out;
    int i = 0;
    int j = 0;
    while (i < left.size() && j < right.size()) {
        if (left[i] <= right[j]) {
            out.push_back(left[i]);
            i++;
        } else {
            out.push_back(right[j]);
            j++;
        }
    }
    while (i < left.size()) {
        out.push_back(left[i]);
        i++;
    }
    while (j < right.size()) {
        out.push_back(right[j]);
        j++;
    }
    return out;
}

// Move the parent down through its larger child.
void sift(vector<int>& values, int i, int n) {
    while (2 * i + 1 < n) {
        int j = 2 * i + 1;
        if (j + 1 < n && values[j + 1] > values[j]) {
            ++j;
        }
        if (values[i] >= values[j]) {
            break;
        }
        swap(values[i], values[j]);
        i = j;
    }
}

// Build a max-heap, then move maxima into place.
void heap_sort(vector<int>& values) {
    int n = values.size();
    for (int i = n / 2 - 1; i >= 0; --i) {
        sift(values, i, n);
    }
    for (int end = n - 1; end > 0; --end) {
        swap(values[0], values[end]);
        sift(values, 0, end);
    }
}
~~~

~~~cpp-test
int main() {
    for (int n = 0; n < 80; ++n) {
        vector<int> values(n);
        for (int& x : values) {
            x = int(random_generator() % 21) - 10;
        }
        vector<int> expected = values;
        sort(expected.begin(), expected.end());
        vector<int> b = values;
        quick(b, 0, n);
        assert(b == expected);
        b = values;
        heap_sort(b);
        assert(b == expected);
        assert(merge_sort(values) == expected);
        for (int k = 0; k < n; ++k) {
            b = values;
            assert(select_k(b, k) == expected[k]);
        }
    }
}
~~~

### Python
~~~python
import random

# Partition or merge smaller regions to reduce comparisons.
random_generator = random.Random(23)


# Separate values below, equal to and above the pivot.
def partition3(values, lower_limit, upper_limit):
    p = values[random_generator.randrange(lower_limit, upper_limit)]
    lt = i = lower_limit
    gt = upper_limit
    while i < gt:
        if values[i] < p:
            values[lt], values[i] = values[i], values[lt]
            lt += 1
            i += 1
        elif values[i] > p:
            gt -= 1
            values[i], values[gt] = values[gt], values[i]
        else:
            i += 1
    return lt, gt


# Recurse only on regions outside the equal partition.
def quick(values, lower_limit, upper_limit):
    if upper_limit - lower_limit <= 1:
        return
    lt, gt = partition3(values, lower_limit, upper_limit)
    quick(values, lower_limit, lt)
    quick(values, gt, upper_limit)


# Continue only in the partition containing the target rank.
def select_k(values, k):
    lower_limit, upper_limit = 0, len(values)
    while True:
        lt, gt = partition3(values, lower_limit, upper_limit)
        if k < lt:
            upper_limit = lt
        elif k >= gt:
            lower_limit = gt
        else:
            return values[k]


# Merge two sorted halves in ascending order.
def merge_sort(values):
    if len(values) <= 1:
        return values.copy()
    mid = len(values) // 2
    left = merge_sort(values[:mid])
    right = merge_sort(values[mid:])
    i = 0
    j = 0
    out = []
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            out.append(left[i])
            i += 1
        else:
            out.append(right[j])
            j += 1
    while i < len(left):
        out.append(left[i])
        i += 1
    while j < len(right):
        out.append(right[j])
        j += 1
    return out


# Move the parent down through its larger child.
def sift(values, i, n):
    while 2 * i + 1 < n:
        j = 2 * i + 1
        if j + 1 < n and values[j + 1] > values[j]:
            j += 1
        if values[i] >= values[j]:
            break
        values[i], values[j] = values[j], values[i]
        i = j


# Build a max-heap, then move maxima into place.
def heap_sort(values):
    for i in range(len(values) // 2 - 1, -1, -1):
        sift(values, i, len(values))
    for end in range(len(values) - 1, 0, -1):
        values[0], values[end] = values[end], values[0]
        sift(values, 0, end)
~~~

~~~python-test
for n in range(80):
    values = [random_generator.randrange(-10, 11) for _ in range(n)]
    expected = sorted(values)
    b = values.copy()
    quick(b, 0, n)
    assert b == expected
    b = values.copy()
    heap_sort(b)
    assert b == expected
    assert merge_sort(values) == expected
    for k in range(n):
        assert select_k(values.copy(), k) == expected[k]
~~~

Continue to [Non-comparison sorting](/DSA-Guide/Non-Comparison-Sorting/).
