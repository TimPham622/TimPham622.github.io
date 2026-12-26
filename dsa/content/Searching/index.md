---
title: Searching algorithms
group: Algorithms
order: 13
description: Use ordering and monotonic conditions to search for values, boundaries and optimal feasible answers.
---

We will now consider how properties of entire collections can reduce the amount of work an algorithm performs. A search problem asks us to locate information. This may involve finding a value in an array, identifying a boundary between two groups of values, or determining the smallest or largest number satisfying a condition. The efficiency of a search depends on what we know about its possible answers.

## A. Linear search

For finding the value 5 in an unsorted array.

~~~array
{"values":[8,2,5,3]}
~~~

Examining the first value tells us that it is not the target, but gives us no information about the remaining positions. We must continue examining candidates.

~~~array
{"values":[8,2,5,3],"highlight":[0],"caption":"8 is not the target."}
~~~

~~~array
{"values":[8,2,5,3],"highlight":[1],"caption":"2 is not the target."}
~~~

~~~array
{"values":[8,2,5,3],"highlight":[2],"caption":"5 is found at index 2."}
~~~

This approach is called linear search. It examines entries one at a time until a match is found or there are no entries remaining.

~~~pseudocode
FUNCTION linear_search(a,x)
    FOR i FROM 0 TO LENGTH(a)-1
        IF a[i] = x
            RETURN i

    RETURN -1
~~~

Returning `-1` indicates that the target is absent. If several entries equal the target, this implementation returns the first matching index.

<!-- dsa-anchor: counting-the-work -->

Let $n$ be the number of entries.

| Situation | Number of comparisons |
| --- | --- |
| Target is the first entry | 1 |
| Target is at index $i$ | $i+1$ |
| Target is the last entry | $n$ |
| Target is absent | $n$ |

The best-case time complexity is $\Theta(1)$, worst-case time complexity is $\Theta(n)$, and the algorithm uses $O(1)$ auxiliary space because it only maintains the current index.

<!-- dsa-anchor: using-additional-information -->

Linear search makes no assumptions about the ordering of the array, where without additional information, examining one entry cannot tell us whether another entry contains the target. Fortunately, we have already studied data structures that provide useful guarantees.

| Available structure | Information available |
| --- | --- |
| Unsorted array | No ordering guarantee |
| Sorted array | Values occur in nondecreasing order |
| Binary search tree | Subtrees satisfy an ordering rule |
| Hash table | Keys determine where to look for entries |

A sorted array provides enough information to eliminate entire ranges of candidates, this leads to binary search.

## B. Binary search

Now when the entries of an array are sorted in nondecreasing order, and we want to find the value 12:

~~~array
{"values":[1,3,5,7,9,12,15]}
~~~

Instead of beginning at the first entry, we examine the middle entry.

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

This is binary search, where at each step, ordering allows us to eliminate approximately half of the remaining candidates.

<!-- dsa-anchor: representing-the-search-interval -->

### The binary search algorithm

We use two indices, `lo` and `hi`, to describe the remaining candidate positions. The interval is half-open:

$$
[lo,hi).
$$

The index `lo` is included, but `hi` is excluded. Initially, every array position is a candidate.

$$
lo=0,\qquad hi=n.
$$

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

The number of remaining candidates is

$$
hi-lo.
$$

When `lo` equals `hi`, the interval is empty.

<!-- dsa-anchor: choosing-the-middle-position -->

We calculate the middle index using

$$
mid=lo+\left\lfloor\frac{hi-lo}{2}\right\rfloor.
$$

This is mathematically equivalent to taking the floor of $(lo+hi)/2$. The difference-based expression avoids unnecessarily adding two potentially large indices in fixed-width integer arithmetic.

<!-- dsa-anchor: eliminating-candidates -->

There are three possible comparison results.

| Comparison | Meaning | Action |
| --- | --- | --- |
| $a[mid]=x$ | The target has been found | Return `mid` |
| $a[mid]<x$ | The target cannot occur at or before `mid` | `lo ← mid + 1` |
| $a[mid]>x$ | The target cannot occur at or after `mid` | `hi ← mid` |

~~~tikz The two possible interval reductions
\begin{tikzpicture}
  \begin{scope}
    \foreach \i in {0,...,6}{
      \ifnum\i>3
        \node[dsa cell,dsa highlight] at (\i,0) {};
      \else
        \node[dsa cell,fill=gray!15] at (\i,0) {};
      \fi
    }

    \node[above,font=\small] at (3,.6) {$a[mid]<x$};
    \node[dsa index] at (3,-.65) {$mid$};
    \node[dsa index] at (4,-1.2) {New $lo$};
  \end{scope}

  \begin{scope}[yshift=-3cm]
    \foreach \i in {0,...,6}{
      \ifnum\i<3
        \node[dsa cell,dsa highlight] at (\i,0) {};
      \else
        \node[dsa cell,fill=gray!15] at (\i,0) {};
      \fi
    }

    \node[above,font=\small] at (3,.6) {$a[mid]>x$};
    \node[dsa index] at (3,-.65) {$mid$};
    \node[dsa index] at (3,-1.2) {New $hi$};
  \end{scope}
\end{tikzpicture}
~~~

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

Unlike linear search, this implementation does not necessarily return the first occurrence when duplicate values exist. It returns any matching position.

<!-- dsa-anchor: why-binary-search-works -->

### Correctness and complexity

::: definition Loop invariant
A loop invariant is a statement that is true before the first iteration of a loop and remains true after every iteration.
:::

For binary search, we maintain the following invariant: If the target exists in the array, at least one matching position remains within $[lo,hi)$. Initially, the interval contains every array position, so the invariant is true.

Each comparison eliminates only positions that cannot contain the target. The invariant therefore remains true after every unsuccessful iteration. If we find the target, we return its position. If the interval becomes empty, the invariant tells us that the target cannot exist in the array.

<!-- dsa-anchor: why-the-algorithm-terminates -->

Every unsuccessful iteration reduces the number of remaining candidates, where both possible updates strictly decrease $hi-lo$. Since the interval length is a nonnegative integer, it cannot decrease indefinitely and eventually, the algorithm either finds the target or reaches an empty interval.

<!-- dsa-anchor: counting-the-work-2 -->

Initially, there are $n$ candidate positions and unsuccessful comparison leaves at most half as many candidates as before.

| Unsuccessful comparisons | Maximum remaining candidates |
| ---: | --- |
| 0 | $n$ |
| 1 | $n/2$ |
| 2 | $n/4$ |
| 3 | $n/8$ |
| $k$ | $n/2^k$ |

For a positive $n$, reducing the search to at most one candidate requires

$$
\frac{n}{2^k}\le 1.
$$

Rearranging,

$$
2^k\ge n.
$$

Taking logarithms gives

$$
k\ge\log_2 n.
$$

At most one further comparison is needed. The worst-case time complexity is therefore $\Theta(\log n)$ for growing positive $n$, and the iterative implementation uses $O(1)$ auxiliary space.

| Algorithm | Best-case time | Worst-case time | Auxiliary space |
| --- | --- | --- | --- |
| Linear search | $\Theta(1)$ | $\Theta(n)$ | $O(1)$ |
| Binary search | $\Theta(1)$ | $\Theta(\log n)$ | $O(1)$ |

Binary search requires a sorted array with efficient indexed access. The recursive implementation studied in [Recursion](/DSA-Guide/Recursion/Recursive-Algorithms/) uses the same elimination rule, but requires a logarithmic call stack.

::: note
Sorting an unsorted array solely to perform one binary search may require more work than a linear search. Binary search is particularly useful when the array is already sorted or when we need to perform many searches.
:::

## C. Searching for a boundary

Finding any occurrence of a value is not always sufficient.

Consider the sorted array

~~~array
{"values":[1,4,4,4,7]}
~~~

We want to determine how many times 4 occurs. An ordinary binary search may return any of the three matching positions. Instead, we need to identify where the matching values begin and where they end.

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

The lower bound is 1 and the upper bound is 4.

Every occurrence of 4 lies within the half-open interval

$$
[1,4).
$$

The number of occurrences is therefore

$$
4-1=3.
$$

<!-- dsa-anchor: monotonic-predicates -->

A predicate is a condition that evaluates to either true or false.

Consider the predicate

$$
P(i)=(a[i]\ge x).
$$

For a sorted array and target 4, the predicate produces the following results.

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

Because the array is sorted, once the predicate becomes true, it remains true at every later position.

::: definition Monotonic predicate
A predicate over an ordered search space is monotonic if its truth values can change at most once, either from false to true or from true to false.
:::

For a false-to-true predicate, the search space has the form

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

We can locate the boundary without evaluating every predicate value.

<!-- dsa-anchor: finding-the-first-true-position -->

Evaluate the predicate at `mid`. If it is false, the first true position must be strictly after `mid`. If it is true, the first true position may be `mid` itself or an earlier position.

| Predicate result | Update |
| --- | --- |
| False | `lo ← mid + 1` |
| True | `hi ← mid` |

Notice the difference from exact binary search. A true result does not necessarily mean we have found the first true position. We must continue searching.

<!-- dsa-anchor: the-boundary-invariant -->

For boundary search, `lo` and `hi` describe possible boundary positions.

We maintain the following facts:

- Every array index before `lo` is known to be false.
- Every array index at or after `hi` is known to be true.

The boundary itself must therefore lie within the inclusive range $[lo,hi]$.

Although we only examine array indices in $[lo,hi)$, the boundary is allowed to equal `hi`.

This is why the update `hi ← mid` preserves `mid` as a possible answer.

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

The predicate is evaluated only at valid indices from 0 through $n-1$.

If every position is false, the algorithm returns $n$.

If every position is true, it returns 0.

<!-- dsa-anchor: implementing-lower-bound -->

### Lower and upper bound algorithms

For lower bound, the predicate is

$$
P(i)=(a[i]\ge x).
$$

~~~pseudocode
FUNCTION lower_bound(a,x)
    lo ← 0
    hi ← LENGTH(a)

    WHILE lo < hi
        mid ← lo + FLOOR((hi-lo)/2)

        IF a[mid] < x
            lo ← mid + 1
        ELSE
            hi ← mid

    RETURN lo
~~~

::: example Finding the lower bound of 4

For the array `[1,4,4,4,7]`, the search proceeds as follows.

| `lo` | `hi` | `mid` | `a[mid]` | Update |
| ---: | ---: | ---: | ---: | --- |
| 0 | 5 | 2 | 4 | `hi = 2` |
| 0 | 2 | 1 | 4 | `hi = 1` |
| 0 | 1 | 0 | 1 | `lo = 1` |

The search terminates when `lo = hi = 1`. The lower bound is index 1.
:::

<!-- dsa-anchor: implementing-upper-bound -->

For upper bound, the predicate is

$$
P(i)=(a[i]>x).
$$

The algorithm differs only in its comparison.

~~~pseudocode
FUNCTION upper_bound(a,x)
    lo ← 0
    hi ← LENGTH(a)

    WHILE lo < hi
        mid ← lo + FLOOR((hi-lo)/2)

        IF a[mid] ≤ x
            lo ← mid + 1
        ELSE
            hi ← mid

    RETURN lo
~~~

<!-- dsa-anchor: using-the-boundaries -->

Once we know both bounds, we can answer several questions.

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

### Standard library support

Both C++ and Python provide boundary-search operations.

| Operation | C++ | Python |
| --- | --- | --- |
| Lower bound | `std::lower_bound` | `bisect_left` |
| Upper bound | `std::upper_bound` | `bisect_right` |

C++ returns an iterator into the searched range. Python returns an integer index. For arrays, vectors and Python lists, these searches take logarithmic time. Finding an insertion position takes logarithmic time, but inserting into the middle of an array-based collection may still require linear time to move existing entries.

The important idea is that binary search can find the boundary of any monotonic predicate, even when the predicate values have not been stored in an array.

## D. Searching a rotated sorted array

Binary search normally relies on the entire search range being sorted. However, some arrays retain enough ordering to eliminate candidates even when they are no longer completely sorted.

<!-- dsa-anchor: rotating-a-sorted-array -->

### The rotated-array search

Consider the sorted array

~~~array
{"values":[1,2,4,6,8,9]}
~~~

Move the first three entries to the end, preserving their order.

~~~array
{"values":[6,8,9,1,2,4]}
~~~

The resulting array is called a rotated sorted array. It consists of two increasing sections separated by a rotation point.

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

Assume that all values are distinct. We maintain the half-open candidate interval $[lo,hi)$ and calculate its middle index.

If

$$
a[lo]\le a[mid],
$$

then the section from `lo` through `mid` is sorted.

Otherwise, that section contains the rotation point, so the section from `mid` through `hi-1` must be sorted.

~~~tikz Identifying which half remains sorted
\begin{tikzpicture}
  \begin{scope}
    \foreach \i/\v in {0/6,1/8,2/9,3/10,4/1,5/2,6/4}{
      \ifnum\i<4
        \node[dsa cell,dsa highlight] at (\i,0) {\v};
      \else
        \node[dsa cell] at (\i,0) {\v};
      \fi
    }

    \node[dsa index] at (0,-.65) {$lo$};
    \node[dsa index] at (3,-.65) {$mid$};
    \node[dsa index] at (6,-.65) {$hi-1$};

    \node[above,font=\small] at (3,.6) {Left section is sorted};
  \end{scope}

  \begin{scope}[yshift=-2.5cm]
    \foreach \i/\v in {0/8,1/9,2/1,3/2,4/4,5/6,6/7}{
      \ifnum\i>2
        \node[dsa cell,dsa highlight] at (\i,0) {\v};
      \else
        \node[dsa cell] at (\i,0) {\v};
      \fi
    }

    \node[dsa index] at (0,-.65) {$lo$};
    \node[dsa index] at (3,-.65) {$mid$};
    \node[dsa index] at (6,-.65) {$hi-1$};

    \node[above,font=\small] at (3,.6) {Right section is sorted};
  \end{scope}
\end{tikzpicture}
~~~

Once we identify a sorted section, we can use its endpoints to determine whether the target could belong to it.

<!-- dsa-anchor: choosing-which-half-to-search -->

First, check whether the middle value equals the target. If it does not, determine which section is sorted.

When the left section is sorted, the target can belong to it only if

$$
a[lo]\le x<a[mid].
$$

When the right section is sorted, the target can belong to it only if

$$
a[mid]<x\le a[hi-1].
$$

If the target does not belong to the sorted section, we search the other section.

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

Consider the array

~~~array
{"values":[6,8,9,1,2,4]}
~~~

Initially, the candidate interval is $[0,6)$. The middle index is 3, containing 1. Since $6>1$, the right section must be sorted. The target 2 lies between 1 and 4, so we search the positions after the middle.

~~~array
{"values":[6,8,9,1,2,4],"highlight":[4,5],"caption":"The remaining candidate interval is [4,6)."}
~~~

The next middle index is 5, containing 4. The left section is sorted, and the target lies within its value range. We reduce the interval to $[4,5)$.

~~~array
{"values":[6,8,9,1,2,4],"highlight":[4],"caption":"The target is found at index 4."}
~~~
:::

<!-- dsa-anchor: complexity -->

### Complexity and duplicates

Identifying the sorted section requires only a constant number of comparisons. Every unsuccessful iteration still eliminates approximately half of the remaining candidates. The worst-case time complexity is $O(\log n)$ for growing positive $n$, and the auxiliary space complexity is $O(1)$.

<!-- dsa-anchor: what-changes-when-duplicates-are-allowed -->

Distinct values are important because equal endpoints can hide the rotation point.

For example, consider

~~~array
{"values":[1,1,1,3,1],"highlight":[0,2,4]}
~~~

The first, middle and last values are equal, but the array contains a rotation point. In this situation, endpoint comparisons may not provide enough information to eliminate half of the candidates. An algorithm can remove ambiguous equal endpoints and continue searching, but its worst-case time complexity may become $O(n)$. This illustrates an important principle: binary search depends on having enough information to eliminate candidates safely.

## E. Binary search on the answer

So far, our search spaces have consisted of array indices. However, binary search only requires an ordered search space and enough information to eliminate candidates. The possible answers do not need to be stored in an array. Our goal is to find the smallest integer satisfying a condition.

If we can test whether a proposed answer works, and the test is monotonic, we can search for the boundary between unsuccessful and successful answers. This technique is called binary search on the answer.

<!-- dsa-anchor: from-optimisation-to-feasibility -->

### Feasibility and monotonicity

Consider a delivery service that must transport packages in a fixed order.

~~~array
{"values":[3,2,2,4],"caption":"Package weights in delivery order."}
~~~

The vehicle can make at most two trips. Packages cannot be split or reordered, and each trip must carry a consecutive group of packages. We want to determine the smallest vehicle capacity that allows every package to be delivered. This is an optimisation problem: we want to minimise the required capacity. Instead of trying to determine the optimal capacity directly, consider a simpler question.

Given a particular capacity, can we deliver every package in at most two trips?

This is a feasibility problem.

<!-- dsa-anchor: testing-a-proposed-capacity -->

Suppose the vehicle has capacity 5. We load packages in order until adding another package would exceed the capacity.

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

Three trips are required, so capacity 5 is insufficient.

Now consider capacity 6.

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

Two trips are sufficient. Capacity 6 is feasible.

<!-- dsa-anchor: why-the-predicate-is-monotonic -->

Define the predicate

$$
P(c)=\text{capacity }c\text{ permits delivery within the trip limit}.
$$

If a particular capacity is sufficient, increasing the capacity cannot invalidate the existing delivery schedule. The same groups of packages would still fit. Therefore, once $P(c)$ becomes true, it remains true for every larger capacity.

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

This is the same false-to-true pattern encountered in lower-bound searching. The difference is that evaluating the predicate now requires an algorithm rather than a single array comparison.

<!-- dsa-anchor: choosing-the-initial-bounds -->

### The minimum feasible answer algorithm

We need an interval guaranteed to contain the optimal capacity. The capacity must be at least the weight of the heaviest package. Otherwise, that package could never be transported.

$$
lo=\max(a).
$$

A capacity equal to the total weight is always sufficient because every package can be transported in one trip.

$$
hi=\sum_{i=0}^{n-1}a[i].
$$

For the example, the initial candidate interval is

$$
[4,11].
$$

Both endpoints are possible answer values, so we use an inclusive interval.

<!-- dsa-anchor: implementing-the-feasibility-test -->

For a given capacity, load as many consecutive packages as possible into each trip. When the next package would exceed the capacity, begin a new trip.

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

This strategy minimises the number of trips for a fixed capacity. The first trip carries the longest possible prefix of the remaining packages. No valid schedule can transport more packages in its first trip. Applying the same reasoning to subsequent trips shows that this strategy progresses through the package sequence at least as far as any other valid schedule using the same number of trips.

We will examine this type of reasoning more generally in Greedy algorithms.

<!-- dsa-anchor: finding-the-minimum-feasible-answer -->

The predicate is false for insufficient capacities and true for sufficient capacities. We want the first true answer. If the middle capacity works, the optimal capacity is at most `mid`. Otherwise, the optimal capacity must be greater than `mid`.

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

Let $n$ be the number of packages and let

$$
R=hi-lo+1
$$

be the size of the initial candidate interval.

Each feasibility test examines at most $n$ packages, requiring $O(n)$ time. Binary search performs $O(\log R)$ feasibility tests when $R>1$.

Including the initial calculation of the bounds, the total time complexity is

$$
O(n(1+\log R)).
$$

The auxiliary space complexity is $O(1)$. If $S$ is the total weight of the packages, then $R\le S$ for positive integer weights.

We can also express the time complexity as

$$
O(n\log(S+1)).
$$

::: note
The logarithmic factor depends on the range of possible answers, not directly on the number of array entries. The array contains package weights, while the search space contains possible vehicle capacities.
:::

## F. Maximum feasible answer

Some optimisation problems ask for the largest feasible value rather than the smallest. In these problems, the predicate may be true for small values and false for larger values. We need to find the last true answer.

<!-- dsa-anchor: maximising-the-minimum-distance -->

### Distance feasibility and monotonicity

Consider baskets at the following positions.

~~~tikz Available basket positions
\begin{tikzpicture}
  \draw[dsa arrow] (.5,0)--(9.7,0);

  \foreach \x in {1,...,9}{
    \draw[dsa edge] (\x,-.1)--(\x,.1);
    \node[dsa index] at (\x,-.45) {\x};
  }

  \foreach \x in {1,2,4,8,9}{
    \node[dsa cell,minimum width=.6cm] at (\x,.6) {};
  }
\end{tikzpicture}
~~~

We want to place three balls into different baskets. Our objective is to maximise the smallest distance between any two placed balls.

For example, placing balls at positions 1, 4 and 8 gives consecutive distances of 3 and 4.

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

The minimum distance for this placement is 3.

Can we achieve a larger minimum distance?

<!-- dsa-anchor: testing-a-proposed-distance -->

Suppose we require every pair of balls to be at least distance $d$ apart. Place the first ball at the earliest available basket. For each subsequent ball, choose the earliest basket that is at least distance $d$ from the previously placed ball. Choosing the earliest valid position leaves at least as much space for the remaining balls as choosing any later position. We can therefore determine feasibility by scanning the sorted positions once.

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

If the positions are sorted, checking the distances between consecutive placed balls is sufficient. Every nonconsecutive pair is separated by at least as much distance as the consecutive gaps between them.

<!-- dsa-anchor: why-the-predicate-is-monotonic-2 -->

Define

$$
P(d)=\text{at least the required number of balls can be placed}.
$$

If a placement satisfies a minimum distance of $d$, it also satisfies every smaller minimum distance. The same placement remains valid. Therefore, feasibility changes from true to false as the required distance increases.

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

We want the last true answer.

<!-- dsa-anchor: choosing-the-initial-bounds-2 -->

### The maximum feasible answer algorithm

A minimum distance of zero is always feasible when there are enough baskets. No pair of baskets can be separated by more than the distance between the first and last positions.

We can therefore begin with

$$
lo=0
$$

and

$$
hi=positions[n-1]-positions[0].
$$

For the example, the initial candidate interval is $[0,8]$.

<!-- dsa-anchor: updating-the-interval -->

If the middle distance is feasible, it may be the optimal answer, or a larger distance may work.

We update

$$
lo\gets mid.
$$

If the middle distance is infeasible, it cannot be the answer, and neither can any larger distance.

We update

$$
hi\gets mid-1.
$$

<!-- dsa-anchor: why-we-need-an-upper-midpoint -->

Consider an interval containing only two possible answers.

$$
lo=3,\qquad hi=4.
$$

Using the lower midpoint gives

$$
mid=3.
$$

If 3 is feasible, the update `lo ← mid` leaves the interval unchanged. The next iteration would repeat exactly the same calculation. To guarantee progress, we instead round the midpoint upwards.

$$
mid=lo+\left\lceil\frac{hi-lo}{2}\right\rceil.
$$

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

For integer arithmetic, the upper midpoint can be calculated as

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

The maximum feasible minimum distance is 3. A placement at positions 1, 4 and 8 achieves this distance. A minimum distance of 4 is impossible because the earliest valid placements would be at positions 1 and 8, leaving no valid position for the third ball.
:::

<!-- dsa-anchor: complexity-2 -->

### Complexity and comparison

Let $n$ be the number of baskets and let $D$ be the distance between the first and last basket positions. Each feasibility test requires $O(n)$ time. The candidate interval contains $D+1$ possible integer distances. Binary search therefore requires $O(\log(D+1))$ feasibility tests.

If the positions must first be sorted, the total time complexity is

$$
O(n\log n+n\log(D+1)).
$$

If the positions are already sorted, the sorting term is unnecessary. The feasibility test and binary search themselves use $O(1)$ auxiliary space. Any additional storage required by sorting or copying the positions must be considered separately.

<!-- dsa-anchor: comparing-the-two-boundary-searches -->

| Property | Minimum feasible answer | Maximum feasible answer |
| --- | --- | --- |
| Predicate pattern | False, then true | True, then false |
| Required boundary | First true | Last true |
| Midpoint | Round down | Round up |
| True result | `hi ← mid` | `lo ← mid` |
| False result | `lo ← mid + 1` | `hi ← mid - 1` |

Both algorithms maintain an interval containing the optimal answer. Both eliminate approximately half of the candidate values at each iteration. The direction of the predicate determines which endpoint moves.

::: rule Binary search on the answer

Before applying binary search to an optimisation problem:

1. Define the ordered range of possible answers.
2. Develop a feasibility test for one proposed answer.
3. Establish why the predicate is monotonic.
4. Decide whether to find the first true or last true answer.
5. Choose initial bounds that contain the optimal answer.
6. Ensure every iteration strictly reduces the search interval.

A predicate that changes from false to true and then back to false cannot be searched using these templates.
:::

## G. Implementations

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

The next chapter examines how to establish such an ordering when the input is initially unsorted.

Continue to [Sorting fundamentals](/DSA-Guide/Sorting-Fundamentals/).