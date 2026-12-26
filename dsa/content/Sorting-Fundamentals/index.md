---
title: Sorting fundamentals
group: Algorithms
order: 14
description: Understand sorting, stability and the elementary selection, bubble and insertion sort algorithms.
---

In [Searching algorithms](/DSA-Guide/Searching/), we saw how sorted data allows us to eliminate candidates and locate boundaries efficiently.

But what if the data is initially unsorted?

Sorting establishes an ordering within a collection. This chapter examines three elementary sorting algorithms and compares how they move values into their correct positions.

## A. What does sorted mean?

For an array of numbers in ascending order, every entry must be less than or equal to the next entry.

$$
a[i]\le a[i+1]
$$

Equal values are allowed.

~~~array
{"values":[5,2,5,1],"caption":"An unsorted array."}
~~~

~~~array
{"values":[1,2,5,5],"caption":"The same values in nondecreasing order."}
~~~

A correct sorting algorithm must satisfy two conditions:

- The resulting entries follow the required ordering.
- Every original entry is preserved, including repeated values.

In mathematical terms, the sorted array must be an ordered permutation of the original array.

<!-- dsa-anchor: sorting-by-a-key -->

### Keys, stability and in-place sorting

When sorting records, we may compare only one field rather than the entire record.

Consider a collection of student marks.

| Name | Mark |
| --- | ---: |
| Ada | 80 |
| Ben | 70 |
| Chen | 80 |

We can sort these records by name or by mark. The field used to determine the ordering is called the sorting key.

<!-- dsa-anchor: stability -->

When two records have equal sorting keys, their relative order may matter.

::: definition Stable sort
A sorting algorithm is stable if records with equal keys retain their original relative order.
:::

~~~tikz Stable and unstable sorting by mark
\begin{tikzpicture}
  \node[font=\small] at (0,1) {Original};

  \node[dsa cell,minimum width=1.8cm] at (0,0) {Ada: 80};
  \node[dsa cell,minimum width=1.8cm] at (2,0) {Ben: 70};
  \node[dsa cell,minimum width=1.8cm] at (4,0) {Chen: 80};

  \node[font=\small] at (0,-1.2) {Stable result};

  \node[dsa cell,minimum width=1.8cm] at (0,-2) {Ben: 70};
  \node[dsa cell,dsa highlight,minimum width=1.8cm] at (2,-2) {Ada: 80};
  \node[dsa cell,dsa highlight,minimum width=1.8cm] at (4,-2) {Chen: 80};

  \node[font=\small] at (0,-3.2) {Possible unstable result};

  \node[dsa cell,minimum width=1.8cm] at (0,-4) {Ben: 70};
  \node[dsa cell,dsa highlight,minimum width=1.8cm] at (2,-4) {Chen: 80};
  \node[dsa cell,dsa highlight,minimum width=1.8cm] at (4,-4) {Ada: 80};
\end{tikzpicture}
~~~

Both results are correctly sorted by mark. However, only the stable result preserves the original relative order of Ada and Chen. Stability is useful when sorting records by multiple fields.

<!-- dsa-anchor: in-place-sorting -->

An in-place sorting algorithm rearranges entries within the original collection without constructing another full-sized array. The three algorithms in this chapter use $O(1)$ auxiliary space. Later sorting algorithms may require temporary arrays or recursive call stacks, which must also be included when analysing their memory requirements.

~~~context
{
  "title": "Sorting files",
  "paragraphs": [
    "A file manager can display the same collection of files in name, size or date order. The selected column determines the sorting key.",
    "Python's sorted function returns a new list, while list.sort modifies the existing list. Both support sorting by a key and guarantee stability."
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

Selection sort repeatedly finds the smallest remaining value and moves it into its final position.

Consider the following array.

~~~array
{"values":[5,2,4,1]}
~~~

Scan the entire array to find its smallest value.

~~~array
{"values":[5,2,4,1],"highlight":[3],"caption":"The smallest value is 1."}
~~~

Swap that value with the first entry.

~~~array
{"values":[1,2,4,5],"highlight":[0],"caption":"The first position is now final."}
~~~

Repeat the process on the remaining entries.

~~~array
{"values":[1,2,4,5],"highlight":[0,1],"caption":"The two smallest values are now in their final positions."}
~~~

At each stage, the array consists of a sorted prefix and a remaining unsorted portion.

~~~tikz The two regions maintained by selection sort
\begin{tikzpicture}
  \foreach \i/\v in {0/1,1/2,2/4,3/5}{
    \ifnum\i<2
      \node[dsa cell,dsa highlight] at (\i,0) {\v};
    \else
      \node[dsa cell] at (\i,0) {\v};
    \fi
    \node[dsa index] at (\i,-.65) {\i};
  }

  \draw[dsa edge] (-.4,-1)--(1.4,-1);
  \node[below,font=\small] at (.5,-1) {Final positions};

  \draw[dsa edge] (1.6,-1)--(3.4,-1);
  \node[below,font=\small] at (2.5,-1) {Remaining};
\end{tikzpicture}
~~~

The sorted prefix grows by one position after each pass.

<!-- dsa-anchor: the-algorithm -->

~~~pseudocode
FUNCTION selection_sort(a)
    n ← LENGTH(a)

    FOR i FROM 0 TO n-2
        best ← i

        FOR j FROM i+1 TO n-1
            IF a[j] < a[best]
                best ← j

        IF best ≠ i
            SWAP a[i], a[best]
~~~

We remember the index of the smallest value during the scan and perform the swap only after the scan finishes.

<!-- dsa-anchor: why-it-works -->

Before each pass, the sorted prefix contains the smallest values in their final positions. Selecting the smallest remaining value extends this prefix by one entry.

When only one entry remains, it must already be in its correct position.

<!-- dsa-anchor: counting-the-work -->

The first pass requires $n-1$ comparisons. The next requires $n-2$, followed by $n-3$, and so on.

The total number of comparisons is

$$
(n-1)+(n-2)+\cdots+1.
$$

Using the sum of an arithmetic sequence,

$$
C(n)=\frac{n(n-1)}{2}.
$$

Therefore, selection sort performs $\Theta(n^2)$ comparisons regardless of the initial ordering. However, it performs at most $n-1$ swaps.

| Property | Selection sort |
| --- | --- |
| Best-case time | $\Theta(n^2)$ |
| Worst-case time | $\Theta(n^2)$ |
| Auxiliary space | $O(1)$ |
| Stable | No |

Swapping distant entries can reverse the relative order of equal keys. Selection sort is useful for illustrating how repeated minimum selection establishes an ordering.

## C. Bubble sort

Bubble sort repeatedly compares neighbouring entries and swaps them when they are out of order. Unlike selection sort, it does not first search for the smallest remaining value. Instead, larger values gradually move towards the end of the array. Consider the same starting array.

~~~array
{"values":[5,2,4,1],"highlight":[0,1],"caption":"Compare the first neighbouring pair."}
~~~

Since 5 is greater than 2, swap them.

~~~array
{"values":[2,5,4,1],"highlight":[1,2],"caption":"Compare the next neighbouring pair."}
~~~

Swap 5 and 4.

~~~array
{"values":[2,4,5,1],"highlight":[2,3],"caption":"Compare the final neighbouring pair."}
~~~

Swap 5 and 1.

~~~array
{"values":[2,4,1,5],"highlight":[3],"caption":"The largest value has reached its final position."}
~~~

After a complete left-to-right pass, the largest remaining value must be at the end of the examined portion. We can exclude that position from subsequent passes.

| Completed pass | Array |
| --- | --- |
| Initial | `[5,2,4,1]` |
| First | `[2,4,1,5]` |
| Second | `[2,1,4,5]` |
| Third | `[1,2,4,5]` |

The sorted suffix grows from right to left.

<!-- dsa-anchor: the-algorithm-2 -->

~~~pseudocode
FUNCTION bubble_sort(a)
    n ← LENGTH(a)

    FOR end FROM n-1 DOWN TO 1
        changed ← FALSE

        FOR j FROM 0 TO end-1
            IF a[j] > a[j+1]
                SWAP a[j], a[j+1]
                changed ← TRUE

        IF NOT changed
            BREAK
~~~

<!-- dsa-anchor: stopping-early -->

If a complete pass makes no swaps, every neighbouring pair in the examined portion is already in order. The remaining suffix is also in its final positions, so the entire array is sorted. There is no need to perform another pass.

<!-- dsa-anchor: counting-the-work-2 -->

In the worst case, the algorithm performs every pass.

The number of comparisons is

$$
C(n)=\frac{n(n-1)}{2}.
$$

Unlike selection sort, bubble sort may perform a swap for nearly every comparison. For an already sorted array, the early-stop version performs one pass containing $n-1$ comparisons.

| Property | Bubble sort |
| --- | --- |
| Best-case time | $\Theta(n)$ |
| Worst-case time | $\Theta(n^2)$ |
| Auxiliary space | $O(1)$ |
| Stable | Yes |

Bubble sort is stable because it swaps neighbouring entries only when the left key is strictly greater than the right key. Equal entries never move past one another.

## D. Insertion sort

Insertion sort builds a sorted prefix by inserting one additional entry at a time. A single entry is already sorted, so we begin with the first position.

~~~array
{"values":[5,2,4,1],"highlight":[0],"caption":"The initial sorted prefix contains one entry."}
~~~

Insert 2 into the sorted prefix.

~~~array
{"values":[2,5,4,1],"highlight":[0,1],"caption":"The first two entries are now sorted."}
~~~

Insert 4 into the sorted prefix.

~~~array
{"values":[2,4,5,1],"highlight":[0,1,2],"caption":"The first three entries are now sorted."}
~~~

The final entry is 1. To insert it, we must make room before every larger value.

<!-- dsa-anchor: shifting-entries -->

### The insertion sort algorithm

First, save the value being inserted in a separate variable called `key`. Then shift larger entries one position to the right.

~~~tikz Inserting 1 into the sorted prefix
\begin{tikzpicture}
  \node[font=\small] at (-1.4,0) {Initial};

  \foreach \i/\v in {0/2,1/4,2/5,3/1}{
    \node[dsa cell] at (\i,0) {\v};
  }

  \node[dsa cell,dsa highlight] at (4.7,0) {1};
  \node[above,font=\small] at (4.7,.45) {key};

  \node[font=\small] at (-1.4,-1.3) {Shift 5};

  \foreach \i/\v in {0/2,1/4,2/{},3/5}{
    \node[dsa cell] at (\i,-1.3) {\v};
  }
  \draw[dsa arrow] (2,-.8)--(3,-.8);

  \node[font=\small] at (-1.4,-2.6) {Shift 4};

  \foreach \i/\v in {0/2,1/{},2/4,3/5}{
    \node[dsa cell] at (\i,-2.6) {\v};
  }
  \draw[dsa arrow] (1,-2.1)--(2,-2.1);

  \node[font=\small] at (-1.4,-3.9) {Shift 2};

  \foreach \i/\v in {0/{},1/2,2/4,3/5}{
    \node[dsa cell] at (\i,-3.9) {\v};
  }
  \draw[dsa arrow] (0,-3.4)--(1,-3.4);

  \node[font=\small] at (-1.4,-5.2) {Insert key};

  \node[dsa cell,dsa highlight] at (0,-5.2) {1};
  \node[dsa cell] at (1,-5.2) {2};
  \node[dsa cell] at (2,-5.2) {4};
  \node[dsa cell] at (3,-5.2) {5};
\end{tikzpicture}
~~~

The empty cells represent the available insertion position. In the actual array, shifting copies a value into the next position. We treat the previous position as available because its value has already been preserved elsewhere. Saving the key is necessary because the first shift overwrites its original position.

<!-- dsa-anchor: the-algorithm-3 -->

~~~pseudocode
FUNCTION insertion_sort(a)
    n ← LENGTH(a)

    FOR i FROM 1 TO n-1
        key ← a[i]
        j ← i

        WHILE j > 0 AND a[j-1] > key
            a[j] ← a[j-1]
            j ← j-1

        a[j] ← key
~~~

<!-- dsa-anchor: why-it-works-2 -->

### Correctness and complexity

Before each iteration, the prefix $[0,i)$ is sorted and contains exactly the values originally belonging to that prefix.

Shifting larger entries creates room for the next key without changing their relative order. Inserting the key extends the sorted prefix to $[0,i+1)$.

Unlike selection sort, the entries in this prefix are not necessarily in their final positions. Later keys may still need to be inserted before them.

<!-- dsa-anchor: counting-the-work-3 -->

If the array is already sorted, each key is at its correct position within the prefix. No shifts are required. If the array is in reverse order, every new key must move to the beginning of the prefix.

The number of shifts is then

$$
1+2+\cdots+(n-1)
=\frac{n(n-1)}{2}.
$$

| Property | Insertion sort |
| --- | --- |
| Best-case time | $\Theta(n)$ |
| Worst-case time | $\Theta(n^2)$ |
| Auxiliary space | $O(1)$ |
| Stable | Yes |

Insertion sort is stable because it shifts only entries whose keys are strictly greater than the inserted key. It is particularly useful for small or nearly sorted collections.

## E. Comparing the methods

All three algorithms establish a sorted ordering, but they maintain different properties while working.

| Algorithm | Property maintained |
| --- | --- |
| Selection sort | The smallest entries occupy their final positions in a prefix. |
| Bubble sort | The largest entries occupy their final positions in a suffix. |
| Insertion sort | A growing prefix is sorted, but its entries may still move. |

~~~tikz Comparing the regions maintained by the three algorithms
\begin{tikzpicture}
  \node[anchor=east,font=\small] at (-.7,0) {Selection};

  \foreach \i in {0,...,6}{
    \ifnum\i<3
      \node[dsa cell,dsa highlight] at (\i,0) {};
    \else
      \node[dsa cell] at (\i,0) {};
    \fi
  }
  \node[font=\small] at (1,-.65) {Final prefix};

  \node[anchor=east,font=\small] at (-.7,-1.8) {Bubble};

  \foreach \i in {0,...,6}{
    \ifnum\i>3
      \node[dsa cell,dsa highlight] at (\i,-1.8) {};
    \else
      \node[dsa cell] at (\i,-1.8) {};
    \fi
  }
  \node[font=\small] at (5,-2.45) {Final suffix};

  \node[anchor=east,font=\small] at (-.7,-3.6) {Insertion};

  \foreach \i in {0,...,6}{
    \ifnum\i<3
      \node[dsa cell,dsa highlight] at (\i,-3.6) {};
    \else
      \node[dsa cell] at (\i,-3.6) {};
    \fi
  }
  \node[font=\small] at (1,-4.25) {Sorted prefix};
\end{tikzpicture}
~~~

<!-- dsa-anchor: time-and-space -->

| Algorithm | Best time | Worst time | Auxiliary space | Stable? |
| --- | --- | --- | --- | --- |
| Selection | $\Theta(n^2)$ | $\Theta(n^2)$ | $O(1)$ | No |
| Bubble with early stop | $\Theta(n)$ | $\Theta(n^2)$ | $O(1)$ | Yes |
| Insertion | $\Theta(n)$ | $\Theta(n^2)$ | $O(1)$ | Yes |

Selection sort performs relatively few swaps but does not benefit from an already sorted input. Bubble sort can recognise sorted input, but may perform many adjacent swaps. Insertion sort benefits from existing ordering because entries that are near their correct positions require few shifts.

<!-- dsa-anchor: how-the-work-grows -->

The worst-case number of comparisons for these elementary algorithms follows a quadratic pattern.

| Array length | $\frac{n(n-1)}{2}$ |
| ---: | ---: |
| 10 | 45 |
| 100 | 4,950 |
| 1,000 | 499,500 |
| 10,000 | 49,995,000 |

Increasing the input size by a factor of ten increases the quadratic work by approximately a factor of one hundred. For larger collections, we need algorithms that establish an ordering with fewer comparisons.

Try [VisuAlgo sorting](https://visualgo.net/en/sorting) to compare the movements performed by these algorithms.

## F. Implementations

Each implementation modifies the original array. The functions correspond directly to the pseudocode developed in the preceding sections.

### C++17

~~~cpp
#include <bits/stdc++.h>
using namespace std;

void selection_sort(vector<int>& a) {
    int n = a.size();

    for (int i = 0; i < n - 1; i++) {
        int best = i;

        for (int j = i + 1; j < n; j++) {
            if (a[j] < a[best]) {
                best = j;
            }
        }

        if (best != i) {
            swap(a[i], a[best]);
        }
    }
}

void bubble_sort(vector<int>& a) {
    int n = a.size();

    for (int end = n - 1; end > 0; end--) {
        bool changed = false;

        for (int j = 0; j < end; j++) {
            if (a[j] > a[j + 1]) {
                swap(a[j], a[j + 1]);
                changed = true;
            }
        }

        if (!changed) {
            break;
        }
    }
}

void insertion_sort(vector<int>& a) {
    int n = a.size();

    for (int i = 1; i < n; i++) {
        int key = a[i];
        int j = i;

        while (j > 0 && a[j - 1] > key) {
            a[j] = a[j - 1];
            j--;
        }

        a[j] = key;
    }
}
~~~

~~~cpp-test
int main() {
    vector<vector<int>> cases{
        {},
        {5},
        {5, 2, 4, 1},
        {3, -1, 3, 0},
        {1, 2, 3, 4},
        {4, 3, 2, 1},
        {2, 2, 2, 2}
    };

    for (const auto& input : cases) {
        vector<int> expected = input;
        sort(expected.begin(), expected.end());

        vector<int> a = input;
        selection_sort(a);
        assert(a == expected);

        a = input;
        bubble_sort(a);
        assert(a == expected);

        a = input;
        insertion_sort(a);
        assert(a == expected);
    }
}
~~~

The vector is passed by reference so that each function modifies the original collection.

### Python

~~~python
def selection_sort(a):
    n = len(a)

    for i in range(n - 1):
        best = i

        for j in range(i + 1, n):
            if a[j] < a[best]:
                best = j

        if best != i:
            a[i], a[best] = a[best], a[i]


def bubble_sort(a):
    n = len(a)

    for end in range(n - 1, 0, -1):
        changed = False

        for j in range(end):
            if a[j] > a[j + 1]:
                a[j], a[j + 1] = a[j + 1], a[j]
                changed = True

        if not changed:
            break


def insertion_sort(a):
    n = len(a)

    for i in range(1, n):
        key = a[i]
        j = i

        while j > 0 and a[j - 1] > key:
            a[j] = a[j - 1]
            j -= 1

        a[j] = key
~~~

~~~python-test
cases = [
    [],
    [5],
    [5, 2, 4, 1],
    [3, -1, 3, 0],
    [1, 2, 3, 4],
    [4, 3, 2, 1],
    [2, 2, 2, 2]
]

for values in cases:
    expected = sorted(values)

    for algorithm in [
        selection_sort,
        bubble_sort,
        insertion_sort
    ]:
        a = values.copy()
        algorithm(a)
        assert a == expected
~~~

The functions modify the original list rather than returning a new one. The tests compare each result with a standard library sort. This checks both the ordering and preservation of the original integer values.

### Standard library sorting

In ordinary programs, we generally use the sorting algorithms provided by the standard library.

| Operation | C++ | Python |
| --- | --- | --- |
| Sort the original collection | `std::sort` | `list.sort()` |
| Stable sorting | `std::stable_sort` | `list.sort()` |
| Produce a new sorted collection | Copy, then sort | `sorted()` |

The elementary algorithms remain useful for understanding comparisons, swaps, shifts and the properties maintained during sorting.

---

Selection, bubble and insertion sort establish an ordering through repeated passes over an array. Their worst-case running times are quadratic.

In the next chapter, we will examine how dividing a collection into smaller problems, partitioning values and using heaps can reduce the amount of work required.

Continue to [Efficient sorting](/DSA-Guide/Efficient-Sorting/).