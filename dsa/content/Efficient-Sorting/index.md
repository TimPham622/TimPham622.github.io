---
title: Efficient sorting and selection
group: Algorithms
order: 15
description: Understand partitioning, quicksort, quickselect, merge sort and heapsort.
---

In [Sorting fundamentals](/DSA-Guide/Sorting-Fundamentals/), we examined algorithms that establish an ordering through repeated passes over an array. Selection, bubble and insertion sort all require quadratic time in the worst case.

We can reduce this work using techniques we have already studied:

- Recursion allows us to divide a sorting problem into smaller problems.
- Heaps allow us to repeatedly locate the largest remaining value efficiently.
- Candidate elimination allows us to find a value of a particular rank without sorting the entire array.

## A. Partitioning

Partitioning rearranges values according to their relationship with a chosen value called the pivot. For a pivot $p$, every value belongs to one of three groups.

~~~tikz Partitioning around a pivot
\begin{tikzpicture}
  \draw[dsa arrow] (-3.1,0)--(3.4,0);
  \draw[dsa edge] (0,-.18)--(0,.18);

  \foreach \x in {-2.7,-1.8,-.9,.9,1.8,2.7}{
    \fill[dsablueedge] (\x,0) circle (2.4pt);
  }

  \fill[dsaamberedge] (0,0) circle (3pt);

  \node[below] at (0,-.2) {$p$};
  \node[above,font=\small] at (-1.8,.4) {$x<p$};
  \node[above,font=\small] at (0,.4) {$x=p$};
  \node[above,font=\small] at (1.8,.4) {$x>p$};
\end{tikzpicture}
~~~

Consider the following array with pivot 4.

~~~array
{"values":[6,2,8,4,2,5],"highlight":[3],"caption":"Choose 4 as the pivot."}
~~~

One possible partition is

~~~array
{"values":[2,2,4,8,5,6],"highlight":[2],"caption":"Smaller values precede the pivot, and larger values follow it."}
~~~

The smaller and larger regions do not need to be internally sorted. However, we already know that every value in the smaller region belongs before every value in the larger region. The equal region is therefore in its final position relative to the range being partitioned.

### Three-way partitioning

We partition a half-open range $[lo,hi)$ using three indices: `lt`, `i` and `gt`. These divide the range into four regions.

~~~tikz The four regions maintained during partitioning
\begin{tikzpicture}
  \foreach \x in {0,1}{
    \node[dsa cell,fill=blue!12] at (\x,0) {};
  }

  \foreach \x in {2,3}{
    \node[dsa cell,dsa highlight] at (\x,0) {};
  }

  \foreach \x in {4,5,6}{
    \node[dsa cell] at (\x,0) {?};
  }

  \foreach \x in {7,8}{
    \node[dsa cell,fill=gray!20] at (\x,0) {};
  }

  \node[above,font=\small] at (.5,.5) {$<p$};
  \node[above,font=\small] at (2.5,.5) {$=p$};
  \node[above,font=\small] at (5,.5) {Unchecked};
  \node[above,font=\small] at (7.5,.5) {$>p$};

  \node[dsa index] at (0,-.65) {$lo$};
  \node[dsa index] at (2,-.65) {$lt$};
  \node[dsa index] at (4,-.65) {$i$};
  \node[dsa index] at (7,-.65) {$gt$};
  \node[dsa index] at (9,-.65) {$hi$};
\end{tikzpicture}
~~~

| Range | Contents |
| --- | --- |
| $[lo,lt)$ | Values smaller than the pivot |
| $[lt,i)$ | Values equal to the pivot |
| $[i,gt)$ | Values not yet examined |
| $[gt,hi)$ | Values greater than the pivot |

Initially,

$$
lt=i=lo,\qquad gt=hi.
$$

Every entry belongs to the unchecked region.

<!-- dsa-anchor: examining-the-next-value -->

At each iteration, examine `a[i]`.

| Comparison | Operation |
| --- | --- |
| `a[i] < pivot` | Swap with `a[lt]`, then advance `lt` and `i`. |
| `a[i] == pivot` | Advance `i`. |
| `a[i] > pivot` | Decrease `gt`, then swap with `a[gt]`. |

In the third case, we do not advance `i`. The value arriving from the end of the unchecked region has not yet been examined.

::: example Partitioning around 4

Start with `[6,2,8,4,2,5]`.

| Array | `lt` | `i` | `gt` |
| --- | ---: | ---: | ---: |
| `[6,2,8,4,2,5]` | 0 | 0 | 6 |
| `[5,2,8,4,2,6]` | 0 | 0 | 5 |
| `[2,2,8,4,5,6]` | 0 | 0 | 4 |
| `[2,2,8,4,5,6]` | 1 | 1 | 4 |
| `[2,2,8,4,5,6]` | 2 | 2 | 4 |
| `[2,2,4,8,5,6]` | 2 | 2 | 3 |
| `[2,2,4,8,5,6]` | 2 | 3 | 3 |

The unchecked region is now empty because `i = gt`. The equal region is $[2,3)$.
:::

<!-- dsa-anchor: the-algorithm -->

~~~pseudocode
FUNCTION partition(a,lo,hi,pivot)
    lt ← lo
    i ← lo
    gt ← hi

    WHILE i < gt
        IF a[i] < pivot
            SWAP a[i], a[lt]
            lt ← lt + 1
            i ← i + 1

        ELSE IF a[i] > pivot
            gt ← gt - 1
            SWAP a[i], a[gt]

        ELSE
            i ← i + 1

    RETURN (lt,gt)
~~~

When the algorithm terminates, the equal region is $[lt,gt)$. Each iteration decreases the length of the unchecked region by exactly one. For a range of length $m$, partitioning therefore requires $\Theta(m)$ time and $O(1)$ auxiliary space. Choosing a pivot from the range guarantees that the equal region contains at least one entry. This guarantees progress when we use partitioning recursively.

## B. Quicksort

After partitioning an array, we know that every smaller value belongs before the equal region and every larger value belongs after it. To finish sorting the array, we only need to sort the smaller and larger regions independently. This is the recursive idea behind quicksort.

~~~tikz Quicksort partitions before making recursive calls
\begin{tikzpicture}
  \node[dsa cell,minimum width=4.5cm] (original) at (0,0)
    {$[6,2,8,4,2,5]$};

  \node[dsa cell,minimum width=4.5cm] (partitioned) at (0,-1.5)
    {$[2,2\mid4\mid8,5,6]$};

  \node[dsa cell] (left) at (-2.5,-3) {$[2,2]$};
  \node[dsa cell,dsa highlight] (equal) at (0,-3) {$[4]$};
  \node[dsa cell] (right) at (2.5,-3) {$[8,5,6]$};

  \node[dsa cell] (ls) at (-2.5,-4.5) {$[2,2]$};
  \node[dsa cell] (rs) at (2.5,-4.5) {$[5,6,8]$};

  \node[dsa cell,minimum width=4.5cm] (result) at (0,-6)
    {$[2,2,4,5,6,8]$};

  \draw[dsa arrow] (original)--(partitioned)
    node[midway,right,font=\small] {Partition};

  \draw[dsa arrow] (partitioned)--(left);
  \draw[dsa arrow] (partitioned)--(equal);
  \draw[dsa arrow] (partitioned)--(right);

  \draw[dsa arrow] (left)--(ls)
    node[midway,left,font=\small] {Sort};

  \draw[dsa arrow] (right)--(rs)
    node[midway,right,font=\small] {Sort};

  \draw[dsa arrow] (ls)--(result);
  \draw[dsa arrow] (equal)--(result);
  \draw[dsa arrow] (rs)--(result);
\end{tikzpicture}
~~~

The equal region requires no further work. A range containing zero or one entry is already sorted, giving us the recursive base case.

<!-- dsa-anchor: the-algorithm-2 -->

### Quicksort and its partitions

~~~pseudocode
PROCEDURE quicksort(a,lo,hi)
    IF hi-lo ≤ 1
        RETURN

    pivot ← RANDOM VALUE FROM a[lo:hi]

    (lt,gt) ← partition(a,lo,hi,pivot)

    quicksort(a,lo,lt)
    quicksort(a,gt,hi)
~~~

The notation `a[lo:hi]` describes the range from which we choose a pivot. We do not need to construct a copy of that range.

To sort the entire array, begin with

~~~pseudocode
quicksort(a,0,LENGTH(a))
~~~

The recursive calls operate on separate regions of the original array. No merging step is required because partitioning has already established the ordering between those regions.

<!-- dsa-anchor: balanced-and-unbalanced-partitions -->

The efficiency of quicksort depends on the sizes of the resulting partitions.

Suppose the pivot divides the remaining entries into two approximately equal groups.

~~~tikz Approximately balanced recursive divisions
\begin{tikzpicture}
  \node[dsa node] (a) at (0,0) {15};

  \node[dsa node] (b) at (-2,-1.3) {7};
  \node[dsa node] (c) at (2,-1.3) {7};

  \node[dsa node] (d) at (-3,-2.6) {3};
  \node[dsa node] (e) at (-1,-2.6) {3};
  \node[dsa node] (f) at (1,-2.6) {3};
  \node[dsa node] (g) at (3,-2.6) {3};

  \draw[dsa edge] (a)--(b);
  \draw[dsa edge] (a)--(c);
  \draw[dsa edge] (b)--(d);
  \draw[dsa edge] (b)--(e);
  \draw[dsa edge] (c)--(f);
  \draw[dsa edge] (c)--(g);

  \node[right,font=\small] at (4,0) {15 entries};
  \node[right,font=\small] at (4,-1.3) {14 entries};
  \node[right,font=\small] at (4,-2.6) {12 entries};
\end{tikzpicture}
~~~

Each node represents the size of a recursive problem. At each level, the total number of entries being partitioned is at most $n$. With approximately balanced divisions, there are $\Theta(\log n)$ levels.

The resulting work is

$$
\Theta(n\log n).
$$

However, suppose every pivot is the smallest remaining value. One recursive region is empty, while the other contains all but one of the remaining entries.

~~~tikz Remaining partition sizes
\begin{tikzpicture}
  \node[dsa node] (a) at (0,0) {5};
  \node[dsa node] (b) at (1.5,0) {4};
  \node[dsa node] (c) at (3,0) {3};
  \node[dsa node] (d) at (4.5,0) {2};
  \node[dsa node] (e) at (6,0) {1};

  \draw[dsa arrow] (a)--(b);
  \draw[dsa arrow] (b)--(c);
  \draw[dsa arrow] (c)--(d);
  \draw[dsa arrow] (d)--(e);
\end{tikzpicture}
~~~

The partitioning work follows the sum

$$
n+(n-1)+(n-2)+\cdots+2.
$$

This gives a worst-case time complexity of $\Theta(n^2)$.

<!-- dsa-anchor: choosing-the-pivot -->

### Pivot selection, space and stability

Always choosing the first or last entry can produce poor partitions for particular inputs. Choosing a random entry from the current range makes repeatedly extreme pivots unlikely. Randomised quicksort has expected time complexity $O(n\log n)$ for any fixed input. Its worst-case time complexity remains $\Theta(n^2)$. Three-way partitioning also avoids repeatedly processing equal values. If every entry is equal, one partitioning pass completes the sort in $\Theta(n)$ time.

<!-- dsa-anchor: space-and-stability -->

Partitioning uses constant auxiliary space. However, recursive quicksort also requires a call stack. The expected stack depth is $O(\log n)$, while the worst-case depth is $O(n)$. The partitioning swaps can change the relative order of equal records, so this implementation is not stable.

~~~context
{
  "title": "Hoare's sorting algorithms",
  "paragraphs": [
    "Tony Hoare developed quicksort and a selection algorithm called Find. Both divide the input around a chosen value.",
    "Quicksort continues on both sides of the partition. Selection continues only on the side containing the required rank."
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

Sometimes we need a value of a particular rank rather than a completely sorted array.

For example, finding the median requires locating the middle value or values in sorted order. The remaining entries do not need to be sorted.

::: definition Order statistic
The $k$th order statistic is the $k$th smallest value in a collection, counting repeated values separately.
:::

We will use zero-based ranks in our implementations.

For example, rank 0 corresponds to the smallest value.

<!-- dsa-anchor: selecting-a-partition -->

### The quickselect algorithm

Consider the array

~~~array
{"values":[6,2,8,4,2,5]}
~~~

We want the value that would occupy index 4 after sorting. Partition around 4.

~~~array
{"values":[2,2,4,8,5,6],"highlight":[2],"caption":"The equal region occupies index 2."}
~~~

The desired rank lies in the larger region. We can ignore every position before index 3.

~~~array
{"values":[2,2,4,8,5,6],"highlight":[3,4,5],"caption":"Only the larger region can contain the required rank."}
~~~

Partition this remaining region around 6.

~~~array
{"values":[2,2,4,5,6,8],"highlight":[4],"caption":"The equal region now contains the required rank."}
~~~

The answer is 6. The algorithm can stop as soon as the desired rank belongs to the equal region. It does not require the remaining regions to be sorted.

<!-- dsa-anchor: the-algorithm-3 -->

After partitioning, there are three possibilities.

| Condition | Action |
| --- | --- |
| $k<lt$ | Continue in the smaller region. |
| $lt\le k<gt$ | Return the pivot value. |
| $k\ge gt$ | Continue in the larger region. |

~~~pseudocode
FUNCTION quickselect(a,k)
    lo ← 0
    hi ← LENGTH(a)

    WHILE TRUE
        pivot ← RANDOM VALUE FROM a[lo:hi]

        (lt,gt) ← partition(a,lo,hi,pivot)

        IF k < lt
            hi ← lt

        ELSE IF k ≥ gt
            lo ← gt

        ELSE
            RETURN a[k]
~~~

The rank $k$ remains an index relative to the original array. We do not need to adjust it when narrowing the search range.

The algorithm assumes

$$
0\le k<n.
$$

### Counting the work

Unlike quicksort, quickselect continues into only one partition. With balanced divisions, the sizes of the successive problems decrease geometrically.

$$
n+\frac n2+\frac n4+\frac n8+\cdots
$$

This sum is less than $2n$. The total work is therefore linear when the partitions are balanced. Random pivot selection gives expected time complexity $\Theta(n)$. Repeatedly unbalanced partitions can still produce $\Theta(n^2)$ worst-case time. The iterative implementation uses $O(1)$ auxiliary space.

| Property | Quicksort | Quickselect |
| --- | --- | --- |
| Goal | Sort all entries | Find one rank |
| Regions processed | Both outer regions | One outer region |
| Expected time | $O(n\log n)$ | $\Theta(n)$ |
| Worst-case time | $\Theta(n^2)$ | $\Theta(n^2)$ |

Quickselect modifies the original array but does not guarantee that it becomes sorted.

::: note
For a collection of odd length, the median is the value at zero-based rank $\lfloor n/2\rfloor$. For an even-length numerical collection, the usual median is the mean of the two middle values.
:::

## D. Merge sort

Quicksort partitions an array before recursively sorting its remaining regions. Merge sort reverses this process. It divides the array into halves, recursively sorts each half, and then combines the sorted results.

<!-- dsa-anchor: merging-two-sorted-arrays -->

### Merging and recursive sorting

Start with two sorted arrays.

~~~array
{"values":[2,6,8],"highlight":[0],"caption":"Left array."}
~~~

~~~array
{"values":[1,4,5],"highlight":[0],"caption":"Right array."}
~~~

The smallest remaining value must be at the beginning of one of these arrays. Compare their first unused entries, append the smaller one to the output, and advance the corresponding index.

| Left remaining | Right remaining | Output |
| --- | --- | --- |
| `[2,6,8]` | `[1,4,5]` | `[]` |
| `[2,6,8]` | `[4,5]` | `[1]` |
| `[6,8]` | `[4,5]` | `[1,2]` |
| `[6,8]` | `[5]` | `[1,2,4]` |
| `[6,8]` | `[]` | `[1,2,4,5]` |
| `[]` | `[]` | `[1,2,4,5,6,8]` |

When either array becomes empty, append the remaining entries from the other array. They are already sorted.

~~~pseudocode
FUNCTION merge(left,right)
    i ← 0
    j ← 0
    out ← []

    WHILE i < LENGTH(left) AND j < LENGTH(right)
        IF left[i] ≤ right[j]
            APPEND left[i] TO out
            i ← i + 1
        ELSE
            APPEND right[j] TO out
            j ← j + 1

    APPEND remaining entries of left TO out
    APPEND remaining entries of right TO out

    RETURN out
~~~

Choosing the left entry when the keys are equal preserves their original relative order. This makes the merge stable. For two arrays containing $m$ entries in total, merging requires $\Theta(m)$ time and $O(m)$ output space.

<!-- dsa-anchor: sorting-recursively -->

An array containing zero or one entry is already sorted. We can therefore repeatedly divide an array until every resulting part contains a single entry. The recursive calls then merge these parts into increasingly large sorted arrays.

~~~tikz Dividing and merging an array
\begin{tikzpicture}
  \node[dsa cell] (a) at (0,0) {$[5,2,4,1]$};

  \node[dsa cell] (b) at (-2,-1.2) {$[5,2]$};
  \node[dsa cell] (c) at (2,-1.2) {$[4,1]$};

  \node[dsa cell] (d) at (-3,-2.4) {5};
  \node[dsa cell] (e) at (-1,-2.4) {2};
  \node[dsa cell] (f) at (1,-2.4) {4};
  \node[dsa cell] (g) at (3,-2.4) {1};

  \node[dsa cell,dsa highlight] (h) at (-2,-3.6) {$[2,5]$};
  \node[dsa cell,dsa highlight] (i) at (2,-3.6) {$[1,4]$};

  \node[dsa cell,dsa highlight] (j) at (0,-4.8)
    {$[1,2,4,5]$};

  \draw[dsa arrow] (a)--(b);
  \draw[dsa arrow] (a)--(c);
  \draw[dsa arrow] (b)--(d);
  \draw[dsa arrow] (b)--(e);
  \draw[dsa arrow] (c)--(f);
  \draw[dsa arrow] (c)--(g);

  \draw[dsa arrow] (d)--(h);
  \draw[dsa arrow] (e)--(h);
  \draw[dsa arrow] (f)--(i);
  \draw[dsa arrow] (g)--(i);
  \draw[dsa arrow] (h)--(j);
  \draw[dsa arrow] (i)--(j);

  \node[right,font=\small] at (4,-1.2) {Divide};
  \node[right,font=\small] at (4,-3.6) {Merge};
\end{tikzpicture}
~~~

~~~pseudocode
FUNCTION merge_sort(a)
    IF LENGTH(a) ≤ 1
        RETURN a

    mid ← FLOOR(LENGTH(a)/2)

    left ← merge_sort(a[0:mid])
    right ← merge_sort(a[mid:LENGTH(a)])

    RETURN merge(left,right)
~~~

<!-- dsa-anchor: counting-the-work-2 -->

### Merge sort costs and stability

Unlike quicksort, merge sort always divides the array into halves of approximately equal length. For simplicity, suppose $n$ is a power of two.

The recurrence is

$$
T(n)=2T(n/2)+\Theta(n).
$$

The two recursive calls sort the halves, while the linear term represents merging.

| Recursive level | Number of problems | Size of each problem | Total work |
| ---: | ---: | ---: | --- |
| 0 | 1 | $n$ | $\Theta(n)$ |
| 1 | 2 | $n/2$ | $\Theta(n)$ |
| 2 | 4 | $n/4$ | $\Theta(n)$ |
| $k$ | $2^k$ | $n/2^k$ | $\Theta(n)$ for non-base levels |

There are $\Theta(\log n)$ levels containing merge operations.

The total time complexity is therefore

$$
\Theta(n\log n).
$$

This bound holds even when the original array is reverse sorted or already sorted.

<!-- dsa-anchor: space-and-stability-2 -->

The array-based implementation constructs temporary arrays during merging. Although allocations occur at multiple recursive levels, the peak amount of simultaneously stored temporary data is $O(n)$. The recursion stack requires another $O(\log n)$ space. The total auxiliary space complexity is therefore $O(n)$. Merge sort is stable when the merge operation chooses the left entry on equal keys.

| Property | Merge sort |
| --- | --- |
| Best-case time | $\Theta(n\log n)$ |
| Worst-case time | $\Theta(n\log n)$ |
| Auxiliary space | $O(n)$ |
| Stable | Yes |

## E. Heapsort

Selection sort repeatedly scans the remaining array to find its smallest value. We can reduce the cost of repeatedly selecting an extreme value using a heap. A max-heap stores its largest value at the root, as shown in [Heaps](/DSA-Guide/Heaps/). Heapsort uses this property to move the largest remaining entry into its final position.

<!-- dsa-anchor: building-the-heap -->

### Heapsort's algorithm

First, construct a max-heap within the original array using bottom-up heap construction.

~~~heap
{"values":[9,6,7,2,4],"highlight":[0],"caption":"The largest remaining value is at the root."}
~~~

The heap is stored in array form.

~~~array
{"values":[9,6,7,2,4],"highlight":[0]}
~~~

<!-- dsa-anchor: moving-the-maximum-into-place -->

Swap the root with the last entry in the heap.

~~~array
{"values":[4,6,7,2,9],"highlight":[4],"caption":"9 is now in its final position."}
~~~

Exclude the final position from the heap. The remaining prefix may no longer satisfy the heap property, so apply sift-down to its root.

~~~array
{"values":[7,6,4,2,9],"highlight":[0],"caption":"The heap property has been restored in the first four positions."}
~~~

Repeat the process using the shortened heap.

| Operation completed | Heap prefix | Sorted suffix |
| --- | --- | --- |
| Build heap | `[9,6,7,2,4]` | `[]` |
| Remove maximum | `[7,6,4,2]` | `[9]` |
| Remove maximum | `[6,2,4]` | `[7,9]` |
| Remove maximum | `[4,2]` | `[6,7,9]` |
| Remove maximum | `[2]` | `[4,6,7,9]` |

The heap shrinks while the sorted suffix grows.

~~~tikz The two regions maintained by heapsort
\begin{tikzpicture}
  \foreach \i/\v in {0/6,1/2,2/4}{
    \node[dsa cell] at (\i,0) {\v};
  }

  \foreach \i/\v in {3/7,4/9}{
    \node[dsa cell,dsa highlight] at (\i,0) {\v};
  }

  \draw[dsa edge] (-.4,-.6)--(2.4,-.6);
  \node[below,font=\small] at (1,-.6) {Max-heap};

  \draw[dsa edge] (2.6,-.6)--(4.4,-.6);
  \node[below,font=\small] at (3.5,-.6) {Sorted suffix};
\end{tikzpicture}
~~~

Every entry in the sorted suffix is already in its final position.

<!-- dsa-anchor: the-algorithm-4 -->

~~~pseudocode
PROCEDURE heap_sort(a)
    n ← LENGTH(a)

    FOR i FROM FLOOR(n/2)-1 DOWN TO 0
        sift_down(a,i,n)

    FOR end FROM n-1 DOWN TO 1
        SWAP a[0], a[end]
        sift_down(a,0,end)
~~~

The first loop constructs the max-heap. The second loop repeatedly moves the maximum into its final position. The final parameter of `sift_down` is the exclusive endpoint of the heap. This prevents sift-down from disturbing the sorted suffix.

### Counting the work

As established in the heap construction lesson, bottom-up heap construction takes $\Theta(n)$ time. Each subsequent extraction requires at most $O(\log n)$ work to restore the heap property. There are $n-1$ extractions.

The worst-case time complexity is therefore

$$
\Theta(n\log n).
$$

Because the heap occupies the original array and sift-down is iterative, heapsort uses $O(1)$ auxiliary space. Swapping distant entries can change the relative order of equal records, so heapsort is not stable.

| Property | Heapsort |
| --- | --- |
| Worst-case time | $\Theta(n\log n)$ |
| Auxiliary space | $O(1)$ |
| Stable | No |

## F. Implementations

The implementations below use the same operations and parameters as the preceding pseudocode.

| Function | Behaviour |
| --- | --- |
| `partition` | Rearranges a range around a pivot. |
| `quicksort` | Sorts the specified range in place. |
| `quickselect` | Returns the value at a specified rank. |
| `merge` | Combines two sorted arrays. |
| `merge_sort` | Returns a new sorted array. |
| `heap_sort` | Sorts the original array in place. |

All range endpoints are exclusive on the right.

### C++17

~~~cpp
#include <bits/stdc++.h>
using namespace std;

mt19937 rng(23);

int choose_pivot(const vector<int>& a, int lo, int hi) {
    uniform_int_distribution<int> index(lo, hi - 1);
    return a[index(rng)];
}

pair<int, int> partition(vector<int>& a,
                         int lo, int hi, int pivot) {
    int lt = lo;
    int i = lo;
    int gt = hi;

    while (i < gt) {
        if (a[i] < pivot) {
            swap(a[i], a[lt]);
            lt++;
            i++;
        } else if (a[i] > pivot) {
            gt--;
            swap(a[i], a[gt]);
        } else {
            i++;
        }
    }

    return {lt, gt};
}

void quicksort(vector<int>& a, int lo, int hi) {
    if (hi - lo <= 1) {
        return;
    }

    int pivot = choose_pivot(a, lo, hi);
    auto [lt, gt] = partition(a, lo, hi, pivot);

    quicksort(a, lo, lt);
    quicksort(a, gt, hi);
}

int quickselect(vector<int>& a, int k) {
    int lo = 0;
    int hi = a.size();

    while (true) {
        int pivot = choose_pivot(a, lo, hi);
        auto [lt, gt] = partition(a, lo, hi, pivot);

        if (k < lt) {
            hi = lt;
        } else if (k >= gt) {
            lo = gt;
        } else {
            return a[k];
        }
    }
}

vector<int> merge(const vector<int>& left,
                  const vector<int>& right) {
    vector<int> out;

    int i = 0;
    int j = 0;

    while (i < int(left.size()) &&
           j < int(right.size())) {
        if (left[i] <= right[j]) {
            out.push_back(left[i]);
            i++;
        } else {
            out.push_back(right[j]);
            j++;
        }
    }

    while (i < int(left.size())) {
        out.push_back(left[i]);
        i++;
    }

    while (j < int(right.size())) {
        out.push_back(right[j]);
        j++;
    }

    return out;
}

vector<int> merge_sort(const vector<int>& a) {
    if (a.size() <= 1) {
        return a;
    }

    int mid = a.size() / 2;

    vector<int> left(a.begin(), a.begin() + mid);
    vector<int> right(a.begin() + mid, a.end());

    left = merge_sort(left);
    right = merge_sort(right);

    return merge(left, right);
}

void sift_down(vector<int>& a, int i, int n) {
    while (2 * i + 1 < n) {
        int child = 2 * i + 1;

        if (child + 1 < n &&
            a[child + 1] > a[child]) {
            child++;
        }

        if (a[i] >= a[child]) {
            break;
        }

        swap(a[i], a[child]);
        i = child;
    }
}

void heap_sort(vector<int>& a) {
    int n = a.size();

    for (int i = n / 2 - 1; i >= 0; i--) {
        sift_down(a, i, n);
    }

    for (int end = n - 1; end > 0; end--) {
        swap(a[0], a[end]);
        sift_down(a, 0, end);
    }
}
~~~

~~~cpp-test
int main() {
    vector<int> p{6, 2, 8, 4, 2, 5};

    auto [lt, gt] = partition(p, 0, p.size(), 4);

    assert(lt == 2);
    assert(gt == 3);

    for (int i = 0; i < lt; i++) {
        assert(p[i] < 4);
    }

    for (int i = lt; i < gt; i++) {
        assert(p[i] == 4);
    }

    for (int i = gt; i < int(p.size()); i++) {
        assert(p[i] > 4);
    }

    assert(merge({2, 6, 8}, {1, 4, 5}) ==
           vector<int>({1, 2, 4, 5, 6, 8}));

    vector<vector<int>> cases{
        {},
        {5},
        {5, 2, 4, 1},
        {3, -1, 3, 0},
        {1, 2, 3, 4},
        {4, 3, 2, 1},
        {2, 2, 2, 2}
    };

    for (int n = 0; n < 80; n++) {
        vector<int> a(n);

        for (int& x : a) {
            x = uniform_int_distribution<int>(-10, 10)(rng);
        }

        cases.push_back(a);
    }

    for (const auto& input : cases) {
        vector<int> expected = input;
        sort(expected.begin(), expected.end());

        vector<int> a = input;
        quicksort(a, 0, a.size());
        assert(a == expected);

        a = input;
        heap_sort(a);
        assert(a == expected);

        assert(merge_sort(input) == expected);

        for (int k = 0; k < int(input.size()); k++) {
            a = input;
            assert(quickselect(a, k) == expected[k]);
        }
    }
}
~~~

The random number generator uses a fixed seed so that the examples and tests are reproducible. C++17 structured bindings allow us to assign the two returned partition boundaries directly to `lt` and `gt`. The quickselect function assumes that the supplied rank is valid.

### Python

~~~python
import random

rng = random.Random(23)


def choose_pivot(a, lo, hi):
    return a[rng.randrange(lo, hi)]


def partition(a, lo, hi, pivot):
    lt = lo
    i = lo
    gt = hi

    while i < gt:
        if a[i] < pivot:
            a[i], a[lt] = a[lt], a[i]
            lt += 1
            i += 1

        elif a[i] > pivot:
            gt -= 1
            a[i], a[gt] = a[gt], a[i]

        else:
            i += 1

    return lt, gt


def quicksort(a, lo, hi):
    if hi - lo <= 1:
        return

    pivot = choose_pivot(a, lo, hi)
    lt, gt = partition(a, lo, hi, pivot)

    quicksort(a, lo, lt)
    quicksort(a, gt, hi)


def quickselect(a, k):
    lo = 0
    hi = len(a)

    while True:
        pivot = choose_pivot(a, lo, hi)
        lt, gt = partition(a, lo, hi, pivot)

        if k < lt:
            hi = lt

        elif k >= gt:
            lo = gt

        else:
            return a[k]


def merge(left, right):
    out = []

    i = 0
    j = 0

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


def merge_sort(a):
    if len(a) <= 1:
        return a.copy()

    mid = len(a) // 2

    left = merge_sort(a[:mid])
    right = merge_sort(a[mid:])

    return merge(left, right)


def sift_down(a, i, n):
    while 2 * i + 1 < n:
        child = 2 * i + 1

        if child + 1 < n and a[child + 1] > a[child]:
            child += 1

        if a[i] >= a[child]:
            break

        a[i], a[child] = a[child], a[i]
        i = child


def heap_sort(a):
    n = len(a)

    for i in range(n // 2 - 1, -1, -1):
        sift_down(a, i, n)

    for end in range(n - 1, 0, -1):
        a[0], a[end] = a[end], a[0]
        sift_down(a, 0, end)
~~~

~~~python-test
p = [6, 2, 8, 4, 2, 5]

lt, gt = partition(p, 0, len(p), 4)

assert lt == 2
assert gt == 3

assert all(x < 4 for x in p[:lt])
assert all(x == 4 for x in p[lt:gt])
assert all(x > 4 for x in p[gt:])

assert merge([2, 6, 8], [1, 4, 5]) == [1, 2, 4, 5, 6, 8]

cases = [
    [],
    [5],
    [5, 2, 4, 1],
    [3, -1, 3, 0],
    [1, 2, 3, 4],
    [4, 3, 2, 1],
    [2, 2, 2, 2]
]

for n in range(80):
    a = [rng.randrange(-10, 11) for _ in range(n)]
    cases.append(a)

for values in cases:
    expected = sorted(values)

    a = values.copy()
    quicksort(a, 0, len(a))
    assert a == expected

    a = values.copy()
    heap_sort(a)
    assert a == expected

    assert merge_sort(values) == expected

    for k in range(len(values)):
        a = values.copy()
        assert quickselect(a, k) == expected[k]
~~~

Quicksort, quickselect and heapsort modify their input lists. Merge sort constructs new lists and leaves its input unchanged. Python list slicing creates copies, so merge sort requires additional storage for its recursive subproblems. The tests compare each sorting algorithm against the standard library and check quickselect against every valid rank.

## G. Comparing the methods

The algorithms in this chapter reduce work in different ways.

| Algorithm | Main idea |
| --- | --- |
| Quicksort | Partition values, then sort the remaining regions. |
| Merge sort | Sort smaller arrays, then merge their results. |
| Heapsort | Maintain a heap and repeatedly extract its maximum. |
| Quickselect | Partition values and continue only towards the required rank. |

<!-- dsa-anchor: time-and-space -->

### Complexity and lower bounds

| Algorithm | Expected time | Worst-case time | Worst-case auxiliary space | Stable? |
| --- | --- | --- | --- | --- |
| Selection sort | $\Theta(n^2)$ | $\Theta(n^2)$ | $O(1)$ | No |
| Insertion sort | $\Theta(n^2)$ | $\Theta(n^2)$ | $O(1)$ | Yes |
| Quicksort | $O(n\log n)$ | $\Theta(n^2)$ | $O(n)$ | No |
| Merge sort | $\Theta(n\log n)$ | $\Theta(n\log n)$ | $O(n)$ | Yes |
| Heapsort | $O(n\log n)$ | $\Theta(n\log n)$ | $O(1)$ | No |

For insertion sort, the expected time assumes a uniformly random initial ordering of distinct values. For randomised quicksort, the expectation is over the random pivot choices. Quickselect is not included as a sorting algorithm because it only guarantees the value of a requested rank. Its expected running time is linear.

<!-- dsa-anchor: can-comparison-sorting-become-faster -->

Every sorting algorithm studied so far determines the ordering of entries by comparing their values. These are called comparison sorts.

Suppose we have $n$ distinct entries.

There are

$$
n!
$$

possible initial orderings.

A comparison between two distinct entries has two possible outcomes. We can represent a sequence of comparisons using a binary decision tree.

~~~tikz Comparisons as binary decisions
\begin{tikzpicture}
  \node[dsa cell] (a) at (0,0) {$a<b$?};

  \node[dsa cell] (b) at (-2,-1.4) {$b<c$?};
  \node[dsa cell] (c) at (2,-1.4) {$a<c$?};

  \node[dsa cell] (d) at (-3,-2.8) {$a,b,c$};
  \node[dsa cell] (e) at (-1,-2.8) {More tests};
  \node[dsa cell] (f) at (1,-2.8) {$b,a,c$};
  \node[dsa cell] (g) at (3,-2.8) {More tests};

  \draw[dsa arrow] (a)--(b)
    node[midway,left,font=\small] {Yes};

  \draw[dsa arrow] (a)--(c)
    node[midway,right,font=\small] {No};

  \draw[dsa arrow] (b)--(d)
    node[midway,left,font=\small] {Yes};

  \draw[dsa arrow] (b)--(e)
    node[midway,right,font=\small] {No};

  \draw[dsa arrow] (c)--(f)
    node[midway,left,font=\small] {Yes};

  \draw[dsa arrow] (c)--(g)
    node[midway,right,font=\small] {No};
\end{tikzpicture}
~~~

Each completed path must identify the correct ordering of the entries. The decision tree therefore needs at least $n!$ leaves. A binary tree of height $h$ has at most $2^h$ leaves.

Consequently,

$$
2^h\ge n!.
$$

Taking logarithms,

$$
h\ge\log_2(n!).
$$

Using the growth rate of the factorial,

$$
\log_2(n!)=\Theta(n\log n).
$$

Therefore, any comparison-based sorting algorithm requires

$$
\Omega(n\log n)
$$

comparisons in the worst case.

Merge sort and heapsort achieve this asymptotic bound.

::: note
This lower bound applies to general comparison-based sorting. It does not prevent faster sorting when we know additional information about the keys, such as their integer range or digit representation.
:::

### Standard library algorithms

In ordinary programs, standard library sorting functions are generally preferable to writing a sorting algorithm from scratch.

| Task | C++ | Python |
| --- | --- | --- |
| General sorting | `std::sort` | `list.sort()` |
| Stable sorting | `std::stable_sort` | `list.sort()` |
| Return a sorted copy | Copy and sort | `sorted()` |
| Select a particular rank | `std::nth_element` | No direct built-in equivalent |

Try [VisuAlgo sorting](https://visualgo.net/en/sorting) to compare the operations performed by different sorting algorithms.



Comparison sorting uses comparisons to discover the ordering of entries. However, comparisons are not the only source of information available to an algorithm. If the keys have a known structure, we may be able to establish their ordering without comparing every pair of candidates.

Continue to [Non-comparison sorting](/DSA-Guide/Non-Comparison-Sorting/).