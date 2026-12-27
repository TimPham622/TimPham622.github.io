---
title: Searching algorithms
group: Algorithms
order: 130
description: Use ordering and monotonic conditions to search for values, boundaries and optimal feasible answers.
---

Properties of entire collections can reduce the work an algorithm performs. A search problem asks us to locate information. This may involve finding a value in an array, identifying a boundary between two groups of values, or determining the smallest or largest number satisfying a condition. The efficiency of a search depends on what we know about its possible answers.

## A. Linear search

To find 5 in an unsorted array, we examine entries until the target is found. Examining 8 and 2 tells us that neither is the target, but gives us no information about the remaining positions.

~~~array
{"values":[8,2,5,3],"highlight":[2],"caption":"5 is found at index 2."}
~~~

This approach is called linear search.

~~~pseudocode
FUNCTION linear_search(a,x)
    FOR i FROM 0 TO LENGTH(a)-1
        IF a[i] = x
            RETURN i

    RETURN -1
~~~

Returning `-1` indicates that the target is absent. If several entries equal the target, this implementation returns the first matching index.

<!-- dsa-anchor: counting-the-work -->

Let $n$ be the number of entries. The search makes $i+1$ comparisons if the first match is at index $i$, and $n$ comparisons if the target is absent. The best-case time complexity is $\Theta(1)$, worst-case time complexity is $\Theta(n)$, and the algorithm uses $O(1)$ auxiliary space.

<!-- dsa-anchor: using-additional-information -->

Linear search makes no assumptions about the ordering of the array. A sorted array provides enough information to eliminate entire ranges of candidates, which leads to binary search.

## B. Binary search

The entries of an array are sorted in nondecreasing order, and we want to find the value 12. Instead of beginning at the first entry, we examine the middle entry.

~~~array
{"values":[1,3,5,7,9,12,15],"highlight":[3],"caption":"The middle value is 7."}
~~~

Since $7<12$, every entry before 7 must also be smaller than 12. We can eliminate the middle entry and everything before it.

~~~tikz Eliminating positions that cannot contain the target
\begin{tikzpicture}
  \foreach \i/\v in {0/1,1/3,2/5,3/7,4/9,5/12,6/15}{
    \ifnum\i<4
      \node[dsa cell,fill=gray!15,text=gray] at (\i,0) {\v};
    \else
      \node[dsa cell,dsa highlight] at (\i,0) {\v};
    \fi
    \node[dsa index] at (\i,-.65) {\i};
  }

  \draw[dsa edge] (-.4,-1)--(3.4,-1);
  \node[below,font=\small] at (1.5,-1) {Eliminated};

  \draw[dsa edge] (3.6,-1)--(6.4,-1);
  \node[below,font=\small] at (5,-1) {Remaining candidates};
\end{tikzpicture}
~~~

We repeat the same reasoning within the remaining range.

~~~array
{"values":[1,3,5,7,9,12,15],"highlight":[5],"caption":"The new middle entry is 12, so the search succeeds."}
~~~

This is binary search: at each step, ordering allows us to eliminate approximately half of the remaining candidates.

<!-- dsa-anchor: representing-the-search-interval -->

<!-- dsa-anchor: the-binary-search-algorithm -->


We use two indices, `lo` and `hi`, to describe the remaining candidate positions. The interval is half-open, $[lo,hi)$: the index `lo` is included, but `hi` is excluded. Initially, $lo=0$ and $hi=n$.

~~~tikz A half-open search interval
\begin{tikzpicture}
  \foreach \i/\v in {0/1,1/3,2/5,3/7,4/9,5/12,6/15}{
    \node[dsa cell] at (\i,0) {\v};
    \node[dsa index] at (\i,-.65) {\i};
  }

  \node[dsa index] at (7,-.65) {7};

  \draw[dsa arrow] (0,1)--(0,.45);
  \node[above] at (0,1) {$lo$};

  \draw[dsa arrow] (7,1)--(7,.45);
  \node[above] at (7,1) {$hi$};

  \draw[dsa edge] (-.4,-1)--(6.4,-1);
  \node[below,font=\small] at (3,-1) {Candidate positions};
\end{tikzpicture}
~~~

The number of remaining candidates is $hi-lo$. When `lo` equals `hi`, the interval is empty.

<!-- dsa-anchor: choosing-the-middle-position -->

We calculate the middle index using

$$
mid=lo+\left\lfloor\frac{hi-lo}{2}\right\rfloor.
$$

This is equivalent to taking the floor of $(lo+hi)/2$ but avoids adding two potentially large indices in fixed-width integer arithmetic.

<!-- dsa-anchor: eliminating-candidates -->

| Comparison | Meaning | Action |
| --- | --- | --- |
| $a[mid]=x$ | The target has been found | Return `mid` |
| $a[mid]<x$ | The target cannot occur at or before `mid` | `lo ← mid + 1` |
| $a[mid]>x$ | The target cannot occur at or after `mid` | `hi ← mid` |

The middle position has already been examined, so it does not need to remain a candidate.

<!-- dsa-anchor: the-algorithm -->

~~~pseudocode
FUNCTION binary_search(a,x)
    lo ← 0
    hi ← LENGTH(a)

    WHILE lo < hi
        mid ← lo + FLOOR((hi-lo)/2)

        IF a[mid] = x
            RETURN mid

        IF a[mid] < x
            lo ← mid + 1
        ELSE
            hi ← mid

    RETURN -1
~~~

Unlike linear search, this implementation does not necessarily return the first occurrence when duplicate values exist.

<!-- dsa-anchor: why-binary-search-works -->

### Correctness and complexity

::: definition Loop invariant
A loop invariant is a statement that is true before the first iteration of a loop and remains true after every iteration.
:::

For binary search, we maintain the following invariant: if the target exists, at least one matching position remains within $[lo,hi)$. Initially, the interval contains every position. Each unsuccessful comparison eliminates only positions that cannot contain the target, so the invariant is preserved. If the interval becomes empty, the target cannot exist in the array.

<!-- dsa-anchor: why-the-algorithm-terminates -->

Both possible updates strictly decrease the nonnegative integer $hi-lo$, so the algorithm must terminate.

<!-- dsa-anchor: counting-the-work-2 -->

Initially, there are $n$ candidate positions. After $k$ unsuccessful comparisons, at most $n/2^k$ remain. For positive $n$, we are guaranteed at most one remaining candidate once

$$
\frac{n}{2^k}\le 1
\quad\Longrightarrow\quad
k\ge\log_2 n.
$$

At most one further comparison is needed.

| Algorithm | Best-case time | Worst-case time | Auxiliary space |
| --- | --- | --- | --- |
| Linear search | $\Theta(1)$ | $\Theta(n)$ | $O(1)$ |
| Binary search | $\Theta(1)$ | $\Theta(\log n)$ | $O(1)$ |

Binary search requires a sorted array with efficient indexed access. The recursive implementation studied in [Recursion](/DSA-Guide/Recursion/Recursive-Algorithms/) uses the same elimination rule, but requires a logarithmic call stack.

::: note
Sorting an unsorted array solely to perform one binary search may require more work than a linear search. Binary search is particularly useful when the array is already sorted or when we need to perform many searches.
:::

~~~context
{
  "title": "Card catalogues",
  "paragraphs": [
    "Before searchable digital catalogues, libraries used organised drawers of index cards. The US Copyright Office maintained cards recording information such as authors, titles and registration numbers; its virtual catalogue now provides scans of records from 1870 to 1977. An organised collection makes it possible to narrow a search rather than examine every record."
  ],
  "reference": {
    "label": "US Copyright Office: Virtual Card Catalog",
    "url": "https://www.copyright.gov/vcc/"
  }
}
~~~

## C. Searching for a boundary

For the sorted array `[1,4,4,4,7]`, an ordinary binary search may return any of the three occurrences of 4. To count them, we need to identify where the matching values begin and where they end.

<!-- dsa-anchor: lower-and-upper-bounds -->

### Boundaries and monotonic predicates

::: definition Lower bound
The lower bound of $x$ is the first index whose value is greater than or equal to $x$.
:::

::: definition Upper bound
The upper bound of $x$ is the first index whose value is strictly greater than $x$.
:::

If no such index exists, the corresponding bound is $n$, one position beyond the array.

~~~tikz Lower and upper bounds of 4
\begin{tikzpicture}
  \foreach \i/\v in {0/1,1/4,2/4,3/4,4/7}{
    \ifnum\v=4
      \node[dsa cell,dsa highlight] at (\i,0) {\v};
    \else
      \node[dsa cell] at (\i,0) {\v};
    \fi
    \node[dsa index] at (\i,-.65) {\i};
  }

  \draw[dsa arrow] (1,1)--(1,.45);
  \node[above,font=\small] at (1,1) {Lower bound};

  \draw[dsa arrow] (4,1)--(4,.45);
  \node[above,font=\small] at (4,1) {Upper bound};

  \draw[dsa edge] (.6,-1)--(3.4,-1);
  \node[below,font=\small] at (2,-1) {Occurrences of 4};
\end{tikzpicture}
~~~

The lower bound is 1 and the upper bound is 4. Every occurrence of 4 lies within $[1,4)$, giving $4-1=3$ occurrences.

<!-- dsa-anchor: monotonic-predicates -->

A predicate is a condition that evaluates to either true or false. For a sorted array, the predicate $P(i)=(a[i]\ge x)$ becomes true at the lower bound and remains true at every later position.

~~~tikz The predicate a[i] is greater than or equal to 4
\begin{tikzpicture}
  \foreach \i/\v/\p in {0/1/F,1/4/T,2/4/T,3/4/T,4/7/T}{
    \node[dsa cell] at (\i,0) {\v};

    \ifnum\v<4
      \node[dsa cell,fill=gray!15] at (\i,-1) {\p};
    \else
      \node[dsa cell,dsa highlight] at (\i,-1) {\p};
    \fi

    \node[dsa index] at (\i,-1.7) {\i};
  }

  \draw[dsa edge,dashed] (.5,.5)--(.5,-2);

  \node[above,font=\small] at (0,.6) {False};
  \node[above,font=\small] at (2.5,.6) {True};
\end{tikzpicture}
~~~

::: definition Monotonic predicate
A predicate over an ordered search space is monotonic if its truth values can change at most once, either from false to true or from true to false.
:::

~~~tikz Finding the first true position
\begin{tikzpicture}
  \foreach \i in {0,...,7}{
    \ifnum\i<3
      \node[dsa cell,fill=gray!15] at (\i,0) {F};
    \else
      \node[dsa cell,dsa highlight] at (\i,0) {T};
    \fi
    \node[dsa index] at (\i,-.65) {\i};
  }

  \draw[dsa arrow] (3,1)--(3,.45);
  \node[above,font=\small] at (3,1) {First true};
\end{tikzpicture}
~~~

<!-- dsa-anchor: finding-the-first-true-position -->

Evaluate the predicate at `mid`. If it is false, the first true position must be strictly after `mid`. If it is true, the first true position may be `mid` itself or an earlier position.

| Predicate result | Update |
| --- | --- |
| False | `lo ← mid + 1` |
| True | `hi ← mid` |

Unlike exact binary search, a true result does not necessarily mean we have found the required boundary.

<!-- dsa-anchor: the-boundary-invariant -->

Every valid array index before `lo` is known to be false, and every valid index at or after `hi` is known to be true. The boundary itself must lie within the inclusive range $[lo,hi]$, even though we only evaluate indices in $[lo,hi)$.

~~~pseudocode
FUNCTION first_true(n,P)
    lo ← 0
    hi ← n

    WHILE lo < hi
        mid ← lo + FLOOR((hi-lo)/2)

        IF P(mid)
            hi ← mid
        ELSE
            lo ← mid + 1

    RETURN lo
~~~

If every position is false, the algorithm returns $n$. If every position is true, it returns 0.

<!-- dsa-anchor: implementing-lower-bound -->

### Lower and upper bound algorithms

Both bounds use the same first-true algorithm. Lower bound uses $P(i)=(a[i]\ge x)$, so we move `lo` right when $a[mid]<x$.

::: example Finding the lower bound of 4

| `lo` | `hi` | `mid` | `a[mid]` | Update |
| ---: | ---: | ---: | ---: | --- |
| 0 | 5 | 2 | 4 | `hi = 2` |
| 0 | 2 | 1 | 4 | `hi = 1` |
| 0 | 1 | 0 | 1 | `lo = 1` |

The search terminates when `lo = hi = 1`. The lower bound is index 1.
:::

<!-- dsa-anchor: implementing-upper-bound -->

Upper bound differs only in its comparison: $P(i)=(a[i]>x)$, so we move `lo` right when $a[mid]\le x$.

<!-- dsa-anchor: using-the-boundaries -->

| Question | Answer |
| --- | --- |
| First value at least $x$ | `lower_bound(a,x)` |
| First value greater than $x$ | `upper_bound(a,x)` |
| Number of values smaller than $x$ | `lower_bound(a,x)` |
| Number of values at most $x$ | `upper_bound(a,x)` |
| Number of occurrences of $x$ | `upper_bound(a,x) - lower_bound(a,x)` |

We can also use lower bound to find the first exact occurrence.

~~~pseudocode
FUNCTION first_occurrence(a,x)
    i ← lower_bound(a,x)

    IF i < LENGTH(a) AND a[i] = x
        RETURN i

    RETURN -1
~~~

The bounds check is necessary because lower bound may return $n$.

Binary search can find the boundary of any monotonic predicate, even when the predicate values have not been stored in an array.

## D. Searching a rotated sorted array

<!-- dsa-anchor: rotating-a-sorted-array -->

<!-- dsa-anchor: the-rotated-array-search -->

A rotated sorted array consists of two increasing sections separated by a rotation point. For example, moving the first three entries of `[1,2,4,6,8,9]` to the end produces the following array.

~~~tikz The two sorted sections of a rotated array
\begin{tikzpicture}
  \foreach \i/\v in {0/6,1/8,2/9,3/1,4/2,5/4}{
    \node[dsa cell] at (\i,0) {\v};
    \node[dsa index] at (\i,-.65) {\i};
  }

  \draw[dsa edge,dashed] (2.5,.6)--(2.5,-1.6);

  \draw[dsa edge] (-.4,-1)--(2.4,-1);
  \node[below,font=\small] at (1,-1) {Increasing};

  \draw[dsa edge] (2.6,-1)--(5.4,-1);
  \node[below,font=\small] at (4,-1) {Increasing};
\end{tikzpicture}
~~~

An ordinary binary search cannot determine which half to discard using only a comparison with the middle value. However, at least one side of the middle position must still be sorted.

<!-- dsa-anchor: identifying-the-sorted-half -->

Assume that all values are distinct. In the half-open candidate interval $[lo,hi)$, if $a[lo]\le a[mid]$, the left section through `mid` is sorted. Otherwise, the right section from `mid` through `hi-1` must be sorted.

<!-- dsa-anchor: choosing-which-half-to-search -->

Once we identify a sorted section, we can use its endpoints to determine whether the target could belong to it.

| Sorted section | Target belongs to it when |
| --- | --- |
| Left | $a[lo]\le x<a[mid]$ |
| Right | $a[mid]<x\le a[hi-1]$ |

First check whether the middle value equals the target. Otherwise, search the sorted section if the target lies within its range, or search the other section if it does not.

<!-- dsa-anchor: the-algorithm-2 -->

~~~pseudocode
FUNCTION rotated_search(a,x)
    lo ← 0
    hi ← LENGTH(a)

    WHILE lo < hi
        mid ← lo + FLOOR((hi-lo)/2)

        IF a[mid] = x
            RETURN mid

        IF a[lo] ≤ a[mid]
            IF a[lo] ≤ x AND x < a[mid]
                hi ← mid
            ELSE
                lo ← mid + 1
        ELSE
            IF a[mid] < x AND x ≤ a[hi-1]
                lo ← mid + 1
            ELSE
                hi ← mid

    RETURN -1
~~~

::: example Searching for 2

For the array `[6,8,9,1,2,4]`:

| `lo` | `hi` | `mid` | Middle value | Decision |
| ---: | ---: | ---: | ---: | --- |
| 0 | 6 | 3 | 1 | Right section is sorted; `lo = 4` |
| 4 | 6 | 5 | 4 | Left section is sorted; `hi = 5` |
| 4 | 5 | 4 | 2 | Target found |

~~~array
{"values":[6,8,9,1,2,4],"highlight":[4],"caption":"The target is found at index 4."}
~~~
:::

<!-- dsa-anchor: complexity -->

<!-- dsa-anchor: complexity-and-duplicates -->

Every unsuccessful iteration eliminates approximately half of the remaining candidates, giving $O(\log n)$ worst-case time and $O(1)$ auxiliary space.

<!-- dsa-anchor: what-changes-when-duplicates-are-allowed -->

Distinct values are important because equal endpoints can hide the rotation point, as in `[1,1,1,3,1]`. Removing ambiguous equal endpoints can be necessary, and the worst-case time may become $O(n)$.

## E. Binary search on the answer

Binary search is not limited to array indices. If we can test whether a proposed answer works, and the test is monotonic, we can search for the boundary between unsuccessful and successful answers. This technique is called binary search on the answer.

<!-- dsa-anchor: from-optimisation-to-feasibility -->

<!-- dsa-anchor: feasibility-and-monotonicity -->

<!-- dsa-anchor: minimum-feasible-answer -->

### Feasible answer searches

A delivery service must transport packages in a fixed order. The vehicle can make at most two trips. Packages cannot be split or reordered, and each trip must carry a consecutive group of packages. We want to determine the smallest vehicle capacity that allows every package to be delivered.

~~~array
{"values":[3,2,2,4],"caption":"Package weights in delivery order."}
~~~

<!-- dsa-anchor: testing-a-proposed-capacity -->

For any proposed capacity, load packages in order until adding another would exceed the capacity. Capacity 5 requires three trips.

~~~tikz Delivering packages with capacity 5
\begin{tikzpicture}
  \node[dsa cell] at (0,0) {3};
  \node[dsa cell] at (1,0) {2};

  \node[dsa cell] at (2.7,0) {2};

  \node[dsa cell] at (4.4,0) {4};

  \draw[dsa edge] (-.4,-.6)--(1.4,-.6);
  \node[below,font=\small] at (.5,-.6) {Trip 1: 5};

  \draw[dsa edge] (2.3,-.6)--(3.1,-.6);
  \node[below,font=\small] at (2.7,-.6) {Trip 2: 2};

  \draw[dsa edge] (4,-.6)--(4.8,-.6);
  \node[below,font=\small] at (4.4,-.6) {Trip 3: 4};
\end{tikzpicture}
~~~

Capacity 6 requires just two trips.

~~~tikz Delivering packages with capacity 6
\begin{tikzpicture}
  \node[dsa cell] at (0,0) {3};
  \node[dsa cell] at (1,0) {2};

  \node[dsa cell] at (2.7,0) {2};
  \node[dsa cell] at (3.7,0) {4};

  \draw[dsa edge] (-.4,-.6)--(1.4,-.6);
  \node[below,font=\small] at (.5,-.6) {Trip 1: 5};

  \draw[dsa edge] (2.3,-.6)--(4.1,-.6);
  \node[below,font=\small] at (3.2,-.6) {Trip 2: 6};
\end{tikzpicture}
~~~

<!-- dsa-anchor: why-the-predicate-is-monotonic -->

Define the predicate $P(c)$ to be true if capacity $c$ permits delivery within the trip limit. If a particular capacity is sufficient, increasing the capacity cannot invalidate the existing delivery schedule. Therefore, once $P(c)$ becomes true, it remains true for every larger capacity.

~~~tikz The boundary between infeasible and feasible capacities
\begin{tikzpicture}
  \foreach \i/\v in {0/4,1/5,2/6,3/7,4/8,5/9,6/10,7/11}{
    \ifnum\v<6
      \node[dsa cell,fill=gray!15] at (\i,0) {\v};
      \node[dsa index] at (\i,-.65) {F};
    \else
      \node[dsa cell,dsa highlight] at (\i,0) {\v};
      \node[dsa index] at (\i,-.65) {T};
    \fi
  }

  \draw[dsa arrow] (2,1)--(2,.45);
  \node[above,font=\small] at (2,1) {Minimum feasible capacity};
\end{tikzpicture}
~~~

<!-- dsa-anchor: choosing-the-initial-bounds -->

<!-- dsa-anchor: the-minimum-feasible-answer-algorithm -->

The smallest possible capacity is the weight of the heaviest package, and the total weight is always sufficient. For the example, this gives the inclusive answer interval $[4,11]$.

<!-- dsa-anchor: implementing-the-feasibility-test -->

~~~pseudocode
FUNCTION can_ship(a,trip_limit,capacity)
    trips ← 1
    load ← 0

    FOR EACH weight IN a
        IF weight > capacity
            RETURN FALSE

        IF load + weight > capacity
            trips ← trips + 1
            load ← 0

        load ← load + weight

    RETURN trips ≤ trip_limit
~~~

This strategy minimises the number of trips for a fixed capacity. Each trip carries the longest possible prefix of the remaining packages, so no other valid schedule using the same number of trips can progress further through the package sequence.

<!-- dsa-anchor: finding-the-minimum-feasible-answer -->

We want the first true answer. If the middle capacity works, the optimal capacity is at most `mid`. Otherwise, the optimal capacity must be greater than `mid`.

~~~pseudocode
FUNCTION minimum_capacity(a,trip_limit)
    lo ← MAX(a)
    hi ← SUM(a)

    WHILE lo < hi
        mid ← lo + FLOOR((hi-lo)/2)

        IF can_ship(a,trip_limit,mid)
            hi ← mid
        ELSE
            lo ← mid + 1

    RETURN lo
~~~

::: example Finding the minimum capacity

For package weights `[3,2,2,4]` and a limit of two trips:

| `lo` | `hi` | `mid` | Trips required | Update |
| ---: | ---: | ---: | ---: | --- |
| 4 | 11 | 7 | 2 | `hi = 7` |
| 4 | 7 | 5 | 3 | `lo = 6` |
| 6 | 7 | 6 | 2 | `hi = 6` |

The interval converges to capacity 6. This is the smallest feasible capacity.
:::

<!-- dsa-anchor: counting-the-work-3 -->

Let $n$ be the number of packages, and $R=hi-lo+1$ the size of the initial candidate interval. Each feasibility test takes $O(n)$ time. Including the initial calculation of the bounds, the total time is $O(n(1+\log R))$, with $O(1)$ auxiliary space. For positive integer weights with total $S$, this is also $O(n\log(S+1))$.

<!-- dsa-anchor: f-maximum-feasible-answer -->

<!-- dsa-anchor: maximising-the-minimum-distance -->

<!-- dsa-anchor: distance-feasibility-and-monotonicity -->

<!-- dsa-anchor: maximum-feasible-answer -->


Some optimisation problems ask for the largest feasible value rather than the smallest. We want the last true answer.

The baskets are at positions `[1,2,4,8,9]`. We want to place three balls into different baskets and maximise the smallest distance between any two placed balls. Placing balls at positions 1, 4 and 8 gives consecutive distances of 3 and 4.

~~~tikz A placement with minimum distance 3
\begin{tikzpicture}
  \draw[dsa arrow] (.5,0)--(9.7,0);

  \foreach \x in {1,...,9}{
    \draw[dsa edge] (\x,-.1)--(\x,.1);
    \node[dsa index] at (\x,-.45) {\x};
  }

  \foreach \x in {1,4,8}{
    \node[dsa cell,dsa highlight,minimum width=.6cm] at (\x,.6) {$\bullet$};
  }

  \foreach \x in {2,9}{
    \node[dsa cell,minimum width=.6cm] at (\x,.6) {};
  }

  \draw[dsa edge,<->] (1,1.4)--(4,1.4);
  \node[above,font=\small] at (2.5,1.4) {3};

  \draw[dsa edge,<->] (4,1.4)--(8,1.4);
  \node[above,font=\small] at (6,1.4) {4};
\end{tikzpicture}
~~~

<!-- dsa-anchor: testing-a-proposed-distance -->

For a required minimum distance $d$, place the first ball at the earliest available basket. Choose each subsequent basket as early as possible, at least distance $d$ from the previously placed ball. This leaves at least as much space for later balls as choosing any later position. Checking consecutive placed balls is sufficient because all other pairwise distances are at least as large.

~~~pseudocode
FUNCTION can_place(positions,balls,distance)
    count ← 1
    last ← positions[0]

    FOR i FROM 1 TO LENGTH(positions)-1
        IF positions[i] - last ≥ distance
            count ← count + 1
            last ← positions[i]

    RETURN count ≥ balls
~~~

<!-- dsa-anchor: why-the-predicate-is-monotonic-2 -->

If a placement satisfies a minimum distance of $d$, it satisfies every smaller minimum distance. Feasibility therefore changes from true to false as the required distance increases.

~~~tikz The last feasible minimum distance
\begin{tikzpicture}
  \foreach \i in {0,...,8}{
    \ifnum\i<4
      \node[dsa cell,dsa highlight] at (\i,0) {\i};
      \node[dsa index] at (\i,-.65) {T};
    \else
      \node[dsa cell,fill=gray!15] at (\i,0) {\i};
      \node[dsa index] at (\i,-.65) {F};
    \fi
  }

  \draw[dsa arrow] (3,1)--(3,.45);
  \node[above,font=\small] at (3,1) {Maximum feasible};
\end{tikzpicture}
~~~

<!-- dsa-anchor: choosing-the-initial-bounds-2 -->

<!-- dsa-anchor: the-maximum-feasible-answer-algorithm -->

Zero is always feasible when there are enough baskets. The largest possible distance is bounded by the difference between the first and last sorted positions. The initial candidate interval in our example is $[0,8]$.

<!-- dsa-anchor: updating-the-interval -->

If the middle distance is feasible, move `lo` to `mid`. Otherwise, set `hi ← mid - 1`.

<!-- dsa-anchor: why-we-need-an-upper-midpoint -->

Consider an interval containing only two possible answers, $lo=3$ and $hi=4$. Using the lower midpoint gives $mid=3$. If 3 is feasible, the update `lo ← mid` leaves the interval unchanged. To guarantee progress, round the midpoint upwards.

~~~tikz Lower and upper midpoints when two candidates remain
\begin{tikzpicture}
  \begin{scope}
    \node[dsa cell,dsa highlight] at (0,0) {3};
    \node[dsa cell] at (1.2,0) {4};

    \node[above,font=\small] at (.6,.7) {Lower midpoint};
    \node[below,font=\small] at (.6,-.6) {A true result leaves $lo$ unchanged};
  \end{scope}

  \begin{scope}[xshift=5cm]
    \node[dsa cell] at (0,0) {3};
    \node[dsa cell,dsa highlight] at (1.2,0) {4};

    \node[above,font=\small] at (.6,.7) {Upper midpoint};
    \node[below,font=\small] at (.6,-.6) {Either result reduces the interval};
  \end{scope}
\end{tikzpicture}
~~~

For integer arithmetic, the upper midpoint is

$$
mid=lo+\left\lfloor\frac{hi-lo+1}{2}\right\rfloor.
$$

<!-- dsa-anchor: the-algorithm-3 -->

~~~pseudocode
FUNCTION maximum_distance(positions,balls)
    SORT positions

    lo ← 0
    hi ← positions[LAST] - positions[0]

    WHILE lo < hi
        mid ← lo + CEILING((hi-lo)/2)

        IF can_place(positions,balls,mid)
            lo ← mid
        ELSE
            hi ← mid - 1

    RETURN lo
~~~

::: example Finding the maximum minimum distance

For basket positions `[1,2,4,8,9]` and three balls:

| `lo` | `hi` | `mid` | Feasible? | Update |
| ---: | ---: | ---: | --- | --- |
| 0 | 8 | 4 | No | `hi = 3` |
| 0 | 3 | 2 | Yes | `lo = 2` |
| 2 | 3 | 3 | Yes | `lo = 3` |

The maximum feasible minimum distance is 3. A minimum distance of 4 is impossible because the earliest valid placements would be at positions 1 and 8, leaving no valid position for the third ball.
:::

<!-- dsa-anchor: complexity-2 -->

### Complexity and comparison

Let $n$ be the number of baskets and $D$ the distance between the first and last positions. Each feasibility test takes $O(n)$ time, and the candidate interval contains $D+1$ integer distances. Including sorting, the time complexity is $O(n\log n+n(1+\log(D+1)))$. The sorting term is unnecessary if the input is already sorted. The feasibility test and binary search themselves use $O(1)$ auxiliary space, excluding any sorting or copying.

<!-- dsa-anchor: comparing-the-two-boundary-searches -->

| Property | Minimum feasible answer | Maximum feasible answer |
| --- | --- | --- |
| Predicate pattern | False, then true | True, then false |
| Required boundary | First true | Last true |
| Midpoint | Round down | Round up |
| True result | `hi ← mid` | `lo ← mid` |
| False result | `lo ← mid + 1` | `hi ← mid - 1` |

::: rule Binary search on the answer

Define the ordered range of possible answers, develop a feasibility test, and establish why the predicate is monotonic. Decide which boundary to find and choose initial bounds containing the optimum. Every iteration must strictly reduce the interval. A predicate that changes from false to true and then back to false cannot be searched using these templates.
:::

<!-- dsa-anchor: g-implementations -->

## F. Implementations

The following implementations correspond to the algorithms developed throughout this lesson.

| Function | Purpose |
| --- | --- |
| `linear_search` | Find the first matching array entry |
| `binary_search` | Find any matching entry in a sorted array |
| `lower_bound_index` | Find the first entry greater than or equal to a target |
| `upper_bound_index` | Find the first entry strictly greater than a target |
| `rotated_search` | Search a rotated sorted array |
| `minimum_capacity` | Find the first feasible capacity |
| `maximum_distance` | Find the last feasible distance |

The ordinary array searches return `-1` when an exact target is absent. Boundary searches return the length of the array when no qualifying entry exists.

### C++17

~~~cpp
#include <bits/stdc++.h>
using namespace std;

int linear_search(const vector<int>& a, int x) {
    for (int i = 0; i < int(a.size()); i++) {
        if (a[i] == x) {
            return i;
        }
    }

    return -1;
}

int binary_search(const vector<int>& a, int x) {
    int lo = 0;
    int hi = a.size();

    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;

        if (a[mid] == x) {
            return mid;
        }

        if (a[mid] < x) {
            lo = mid + 1;
        } else {
            hi = mid;
        }
    }

    return -1;
}

int lower_bound_index(const vector<int>& a, int x) {
    int lo = 0;
    int hi = a.size();

    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;

        if (a[mid] < x) {
            lo = mid + 1;
        } else {
            hi = mid;
        }
    }

    return lo;
}

int upper_bound_index(const vector<int>& a, int x) {
    int lo = 0;
    int hi = a.size();

    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;

        if (a[mid] <= x) {
            lo = mid + 1;
        } else {
            hi = mid;
        }
    }

    return lo;
}

int first_occurrence(const vector<int>& a, int x) {
    int i = lower_bound_index(a, x);

    if (i < int(a.size()) && a[i] == x) {
        return i;
    }

    return -1;
}

int rotated_search(const vector<int>& a, int x) {
    int lo = 0;
    int hi = a.size();

    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;

        if (a[mid] == x) {
            return mid;
        }

        if (a[lo] <= a[mid]) {
            if (a[lo] <= x && x < a[mid]) {
                hi = mid;
            } else {
                lo = mid + 1;
            }
        } else {
            if (a[mid] < x && x <= a[hi - 1]) {
                lo = mid + 1;
            } else {
                hi = mid;
            }
        }
    }

    return -1;
}

bool can_ship(const vector<int>& weights,
              int trip_limit,
              long long capacity) {
    int trips = 1;
    long long load = 0;

    for (int weight : weights) {
        if (weight > capacity) {
            return false;
        }

        if (load + weight > capacity) {
            trips++;
            load = 0;
        }

        load += weight;
    }

    return trips <= trip_limit;
}

long long minimum_capacity(const vector<int>& weights,
                           int trip_limit) {
    long long lo = *max_element(weights.begin(), weights.end());
    long long hi = accumulate(weights.begin(), weights.end(), 0LL);

    while (lo < hi) {
        long long mid = lo + (hi - lo) / 2;

        if (can_ship(weights, trip_limit, mid)) {
            hi = mid;
        } else {
            lo = mid + 1;
        }
    }

    return lo;
}

bool can_place(const vector<int>& positions,
               int balls,
               long long distance) {
    int count = 1;
    long long last = positions[0];

    for (int i = 1; i < int(positions.size()); i++) {
        if (positions[i] - last >= distance) {
            count++;
            last = positions[i];
        }
    }

    return count >= balls;
}

long long maximum_distance(vector<int> positions, int balls) {
    sort(positions.begin(), positions.end());

    long long lo = 0;
    long long hi = static_cast<long long>(positions.back())
                 - positions.front();

    while (lo < hi) {
        long long mid = lo + (hi - lo + 1) / 2;

        if (can_place(positions, balls, mid)) {
            lo = mid;
        } else {
            hi = mid - 1;
        }
    }

    return lo;
}
~~~

~~~cpp-test
int main() {
    assert(linear_search({8, 2, 5, 3}, 5) == 2);
    assert(linear_search({8, 2, 5, 3}, 7) == -1);
    assert(linear_search({}, 5) == -1);

    vector<int> a{1, 3, 5, 7, 9, 12, 15};

    assert(binary_search(a, 12) == 5);
    assert(binary_search(a, 1) == 0);
    assert(binary_search(a, 15) == 6);
    assert(binary_search(a, 8) == -1);
    assert(binary_search({}, 8) == -1);
    assert(binary_search({8}, 8) == 0);
    assert(binary_search({8}, 3) == -1);

    vector<int> b{1, 4, 4, 4, 7};

    assert(lower_bound_index(b, 4) == 1);
    assert(upper_bound_index(b, 4) == 4);
    assert(first_occurrence(b, 4) == 1);
    assert(first_occurrence(b, 5) == -1);

    assert(lower_bound_index(b, 0) == 0);
    assert(upper_bound_index(b, 0) == 0);
    assert(lower_bound_index(b, 8) == 5);
    assert(upper_bound_index(b, 8) == 5);

    assert(lower_bound_index({}, 4) == 0);
    assert(upper_bound_index({}, 4) == 0);

    assert(lower_bound_index({4, 4, 4}, 4) == 0);
    assert(upper_bound_index({4, 4, 4}, 4) == 3);

    for (int x = -2; x <= 10; x++) {
        assert(lower_bound_index(b, x) ==
               std::lower_bound(b.begin(), b.end(), x) - b.begin());

        assert(upper_bound_index(b, x) ==
               std::upper_bound(b.begin(), b.end(), x) - b.begin());
    }

    vector<int> rotated{6, 8, 9, 1, 2, 4};

    assert(rotated_search(rotated, 2) == 4);
    assert(rotated_search(rotated, 6) == 0);
    assert(rotated_search(rotated, 4) == 5);
    assert(rotated_search(rotated, 7) == -1);
    assert(rotated_search({}, 2) == -1);
    assert(rotated_search({2}, 2) == 0);
    assert(rotated_search({1, 2, 4, 6}, 4) == 2);

    vector<int> ordered{1, 3, 5, 7, 9};

    for (int k = 0; k < int(ordered.size()); k++) {
        vector<int> r = ordered;
        rotate(r.begin(), r.begin() + k, r.end());

        for (int x = 0; x <= 10; x++) {
            assert(rotated_search(r, x) == linear_search(r, x));
        }
    }

    vector<int> weights{3, 2, 2, 4};

    assert(!can_ship(weights, 2, 3));
    assert(!can_ship(weights, 2, 5));
    assert(can_ship(weights, 2, 6));
    assert(can_ship(weights, 2, 7));

    assert(minimum_capacity(weights, 2) == 6);
    assert(minimum_capacity(weights, 1) == 11);
    assert(minimum_capacity(weights, 4) == 4);
    assert(minimum_capacity({5}, 1) == 5);

    vector<int> positions{1, 2, 4, 8, 9};

    assert(can_place(positions, 3, 3));
    assert(!can_place(positions, 3, 4));

    assert(maximum_distance(positions, 3) == 3);
    assert(maximum_distance(positions, 2) == 8);
    assert(maximum_distance(positions, 5) == 1);
    assert(maximum_distance({9, 1, 8, 4, 2}, 3) == 3);
}
~~~

The answer-search implementations use `long long` for capacities, accumulated weights and distances. These values may exceed the range of an individual `int`.

The capacity algorithm assumes a nonempty collection of positive weights and a positive trip limit. The placement algorithm assumes distinct basket positions and a ball count between two and the number of available baskets. The `maximum_distance` function receives a copy of the positions so that sorting does not modify the original vector. This copy requires $O(n)$ additional space.

### Python

~~~python
def linear_search(a, x):
    for i in range(len(a)):
        if a[i] == x:
            return i

    return -1


def binary_search(a, x):
    lo = 0
    hi = len(a)

    while lo < hi:
        mid = lo + (hi - lo) // 2

        if a[mid] == x:
            return mid

        if a[mid] < x:
            lo = mid + 1
        else:
            hi = mid

    return -1


def lower_bound_index(a, x):
    lo = 0
    hi = len(a)

    while lo < hi:
        mid = lo + (hi - lo) // 2

        if a[mid] < x:
            lo = mid + 1
        else:
            hi = mid

    return lo


def upper_bound_index(a, x):
    lo = 0
    hi = len(a)

    while lo < hi:
        mid = lo + (hi - lo) // 2

        if a[mid] <= x:
            lo = mid + 1
        else:
            hi = mid

    return lo


def first_occurrence(a, x):
    i = lower_bound_index(a, x)

    if i < len(a) and a[i] == x:
        return i

    return -1


def rotated_search(a, x):
    lo = 0
    hi = len(a)

    while lo < hi:
        mid = lo + (hi - lo) // 2

        if a[mid] == x:
            return mid

        if a[lo] <= a[mid]:
            if a[lo] <= x < a[mid]:
                hi = mid
            else:
                lo = mid + 1
        else:
            if a[mid] < x <= a[hi - 1]:
                lo = mid + 1
            else:
                hi = mid

    return -1


def can_ship(weights, trip_limit, capacity):
    trips = 1
    load = 0

    for weight in weights:
        if weight > capacity:
            return False

        if load + weight > capacity:
            trips += 1
            load = 0

        load += weight

    return trips <= trip_limit


def minimum_capacity(weights, trip_limit):
    lo = max(weights)
    hi = sum(weights)

    while lo < hi:
        mid = lo + (hi - lo) // 2

        if can_ship(weights, trip_limit, mid):
            hi = mid
        else:
            lo = mid + 1

    return lo


def can_place(positions, balls, distance):
    count = 1
    last = positions[0]

    for i in range(1, len(positions)):
        if positions[i] - last >= distance:
            count += 1
            last = positions[i]

    return count >= balls


def maximum_distance(positions, balls):
    positions = sorted(positions)

    lo = 0
    hi = positions[-1] - positions[0]

    while lo < hi:
        mid = lo + (hi - lo + 1) // 2

        if can_place(positions, balls, mid):
            lo = mid
        else:
            hi = mid - 1

    return lo
~~~

~~~python-test
from bisect import bisect_left, bisect_right

assert linear_search([8, 2, 5, 3], 5) == 2
assert linear_search([8, 2, 5, 3], 7) == -1
assert linear_search([], 5) == -1

a = [1, 3, 5, 7, 9, 12, 15]

assert binary_search(a, 12) == 5
assert binary_search(a, 1) == 0
assert binary_search(a, 15) == 6
assert binary_search(a, 8) == -1
assert binary_search([], 8) == -1
assert binary_search([8], 8) == 0
assert binary_search([8], 3) == -1

b = [1, 4, 4, 4, 7]

assert lower_bound_index(b, 4) == 1
assert upper_bound_index(b, 4) == 4
assert first_occurrence(b, 4) == 1
assert first_occurrence(b, 5) == -1

assert lower_bound_index(b, 0) == 0
assert upper_bound_index(b, 0) == 0
assert lower_bound_index(b, 8) == 5
assert upper_bound_index(b, 8) == 5

assert lower_bound_index([], 4) == 0
assert upper_bound_index([], 4) == 0

assert lower_bound_index([4, 4, 4], 4) == 0
assert upper_bound_index([4, 4, 4], 4) == 3

for x in range(-2, 11):
    assert lower_bound_index(b, x) == bisect_left(b, x)
    assert upper_bound_index(b, x) == bisect_right(b, x)

rotated = [6, 8, 9, 1, 2, 4]

assert rotated_search(rotated, 2) == 4
assert rotated_search(rotated, 6) == 0
assert rotated_search(rotated, 4) == 5
assert rotated_search(rotated, 7) == -1
assert rotated_search([], 2) == -1
assert rotated_search([2], 2) == 0
assert rotated_search([1, 2, 4, 6], 4) == 2

ordered = [1, 3, 5, 7, 9]

for k in range(len(ordered)):
    r = ordered[k:] + ordered[:k]

    for x in range(11):
        assert rotated_search(r, x) == linear_search(r, x)

weights = [3, 2, 2, 4]

assert not can_ship(weights, 2, 3)
assert not can_ship(weights, 2, 5)
assert can_ship(weights, 2, 6)
assert can_ship(weights, 2, 7)

assert minimum_capacity(weights, 2) == 6
assert minimum_capacity(weights, 1) == 11
assert minimum_capacity(weights, 4) == 4
assert minimum_capacity([5], 1) == 5

positions = [1, 2, 4, 8, 9]

assert can_place(positions, 3, 3)
assert not can_place(positions, 3, 4)

assert maximum_distance(positions, 3) == 3
assert maximum_distance(positions, 2) == 8
assert maximum_distance(positions, 5) == 1
assert maximum_distance([9, 1, 8, 4, 2], 3) == 3
~~~

Python's integers can grow as required, so the implementations do not need a separate integer type for large capacities or distances. The `sorted` function constructs a new list, preserving the original positions but requiring additional storage.

### Using standard library searches

<!-- dsa-anchor: standard-library-support -->

| Operation | C++ | Python |
| --- | --- | --- |
| Lower bound | `std::lower_bound` | `bisect_left` |
| Upper bound | `std::upper_bound` | `bisect_right` |

C++ returns an iterator into the searched range. Python returns an integer index. For arrays, vectors and Python lists, these searches take logarithmic time. Inserting at the returned position may still take linear time to move existing entries.

In practice, we often use the standard library when searching an already sorted collection.

C++17

~~~cpp
#include <bits/stdc++.h>
using namespace std;

vector<int> a{1, 4, 4, 4, 7};

auto first = lower_bound(a.begin(), a.end(), 4);
auto last = upper_bound(a.begin(), a.end(), 4);

int left_index = first - a.begin();
int right_index = last - a.begin();
int occurrences = last - first;

bool found = binary_search(a.begin(), a.end(), 4);
~~~

~~~cpp-test
int main() {
    assert(left_index == 1);
    assert(right_index == 4);
    assert(occurrences == 3);
    assert(found);
}
~~~

Python

~~~python
from bisect import bisect_left, bisect_right

a = [1, 4, 4, 4, 7]

left_index = bisect_left(a, 4)
right_index = bisect_right(a, 4)

count = right_index - left_index

found = left_index < len(a) and a[left_index] == 4
~~~

~~~python-test
assert left_index == 1
assert right_index == 4
assert count == 3
assert found
~~~

The standard library is appropriate when we need an ordinary array boundary. For more specialised problems, such as searching rotated arrays or finding optimal feasible answers, we must develop the appropriate elimination rules ourselves.

### Choosing a searching algorithm

| Problem | Suitable approach |
| --- | --- |
| Find a value in an unsorted collection | Linear search |
| Find a value in a sorted array | Binary search |
| Find the first or last occurrence of a value | Boundary search |
| Search an array with a known rotation structure | Modified binary search |
| Minimise a value subject to a monotonic condition | First feasible answer |
| Maximise a value subject to a monotonic condition | Last feasible answer |

The common idea behind binary search is the elimination of candidates using known properties of the search space. In a sorted array, ordering provides those properties. In binary search on the answer, they come from the monotonicity of a feasibility test. Throughout this chapter, we have assumed that certain collections are already sorted. We have seen how useful that ordering can be.

Continue to [Searching worked problems](/DSA-Guide/Searching/Applications/).