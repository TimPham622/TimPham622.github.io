---
title: Searching algorithms
group: Algorithms
order: 13
description: Find values, boundaries and optimal feasible answers using binary search.
---


A search problem asks us to locate information. Sometimes the information is a particular entry in an array. Other times we are searching for a number that meets a condition, even though nobody has stored the possible numbers in an array.

## A. Linear search

Linear search checks entries one at a time.

Take the unsorted sequence `[8,2,5,3]` and suppose we're looking for 5. Seeing the first entry doesn't tell us where 5 could be, since we know nothing about the order. We'll check the entries one at a time until we find a match or reach the end. This is linear search.

~~~pseudocode
FUNCTION linear_search(a,x)
    FOR i FROM 0 TO LENGTH(a)-1
        IF a[i] = x
            RETURN i
    RETURN -1
~~~

A search may finish immediately, but an absent target requires $n$ comparisons. Worst-case time is $O(n)$ and working storage $O(1)$. If we repeatedly search the same data by key, a hash table may be a better choice. If we also need ordered information, sorting can help.

## B. Binary search

Binary search repeatedly halves a sorted search range.

Imagine an increasing continuous function crossing a target value. If we evaluate it in the middle of an interval and get something too small, we know the crossing cannot be on the left. Repeated halving gives us an approximation of the crossing, as in numerical bisection. We'll use the same reasoning on integer positions in an ordered array. Here we can stop exactly, either when the range is empty or when we find the element. We only need ordering, rather than a continuous function or a derivative.

~~~tikz An increasing function crosses a target between two endpoints; a middle value below target excludes the left interval
\begin{tikzpicture}
\draw[dsa arrow] (0,0)--(6,0) node[right]{$x$};
\draw[dsa arrow] (0,0)--(0,3.3) node[above]{$f(x)$};
\draw[dsablueedge,thick] (.5,.5)--(5.3,2.9);
\draw[dsa edge,dashed] (0,2.3)--(5.5,2.3) node[right]{target};
\draw[dsa edge,dashed] (2.9,0)--(2.9,1.7);
\fill[dsaamberedge] (2.9,1.7) circle (2pt);
\draw[dsa edge,very thick] (2.9,-.12)--(5.3,-.12);
\node[below,font=\small] at (2.9,-.2){mid};
\node[below,font=\small] at (5.3,-.2){upper};
\node[below,font=\scriptsize] at (4.1,-.7){Remaining interval};
\end{tikzpicture}
~~~

Now give us a sorted array instead. I'd compare the target with the middle entry. When that entry is too small, we can see that every earlier entry must also be too small, so we don't need to check any of them individually.

~~~array
{"values":[1,3,5,7,9,12,15],"highlight":[3],"caption":"Search for 12. The middle value 7 is too small."}
~~~

~~~array
{"values":[1,3,5,7,9,12,15],"highlight":[5],"caption":"Only indices 4 through 6 remain. The middle entry is 12."}
~~~

We use a half-open interval $[lo,hi)$, so `hi` is one past the last candidate. This matches the array and recursion chapters. When `lo` equals `hi`, there are no candidates left.

~~~pseudocode
FUNCTION exact(a,x)
    lo ← 0; hi ← LENGTH(a)
    WHILE lo < hi
        mid ← lo+FLOOR((hi-lo)/2)
        IF a[mid] = x
            RETURN mid
        IF a[mid] < x
            lo ← mid+1
        ELSE
            hi ← mid
    RETURN -1
~~~

Each unsuccessful comparison removes at least half of the candidate positions, rounding down the number that remain. After $k$ such steps at most $n/2^k$ positions remain. To reduce a positive $n$ to at most one, require $2^k \ge  n$, so $k \ge  \log_2 n$. One final comparison is enough. Time is $O(\log(n+1))$ for positive $n$, with constant work for an empty array. The loop uses constant extra memory. The recursive version in [Recursion](/DSA-Guide/Recursion/Recursive-Algorithms/) uses a logarithmic call stack.

## C. Searching for a boundary

A boundary search finds the first or last position satisfying an ordered condition.

If there are several copies of $x$, finding any copy may not answer the question. For `[1,4,4,4,7]`, the first index whose value is at least 4 is 1; the first index whose value is greater than 4 is 4. The copies occupy the half-open range $[1,4)$.

The first index satisfying a rule is a useful general problem. For a sorted array, the condition $a[i]\ge x$ is false for a prefix and true for the rest. Such a condition is called a monotonic predicate. Here a predicate means a yes/no test; monotonic means its truth value changes direction at most once.

~~~array
{"values":[1,4,4,4,7],"highlight":[1,4],"caption":"Lower boundary 1 and upper boundary 4 enclose the three copies of 4."}
~~~

~~~pseudocode
FUNCTION lower_bound(a,x)
    lo ← 0; hi ← LENGTH(a)
    WHILE lo < hi
        mid ← lo+FLOOR((hi-lo)/2)
        IF a[mid] < x
            lo ← mid+1
        ELSE
            hi ← mid
    RETURN lo
~~~

When `mid` qualifies, do not discard it: it could be the first qualifying index. Set `hi` to `mid`, keeping `mid` as a possible boundary even though no further array access at `hi` is needed. At the end `lo` is the first qualifying index, or $n$ if none qualifies.

For `upper_bound`, replace the comparison $a[\text{mid}]<x$ with $a[\text{mid}]\le x$. Subtract `lower_bound` from `upper_bound` to count occurrences. Check that `lower_bound` is within the array and actually equals $x$ before treating it as an exact match.

C++ offers `std::lower_bound` and `std::upper_bound` for ordered ranges; Python offers `bisect_left` and `bisect_right`. Searching a vector or list takes logarithmic time; inserting in the middle still takes linear time because entries must move.

## D. Searching a rotated sorted array

A rotated sorted array still has a sorted half at each search step.

Suppose a sorted array of distinct values has been rotated, giving `[6,8,9,1,2,4]`. We cannot simply discard one half by comparing the target with the middle. However, at least one of the two halves is still sorted.

If $a[\text{lo}]\le a[\text{mid}]$, the left half is sorted. Check whether $x$ lies between `a[lo]` and `a[mid]` (excluding `mid`, which we already tested). If so, search that half. Otherwise search the right half. If the left half is not sorted, the right half must be sorted; use its endpoints instead.

~~~pseudocode
FUNCTION rotated(a,x)
    lo ← 0; hi ← LENGTH(a)-1
    WHILE lo ≤ hi
        mid ← lo+FLOOR((hi-lo)/2)
        IF a[mid] = x
            RETURN mid
        IF a[lo] ≤ a[mid]
            IF a[lo] ≤ x AND x < a[mid]
                hi ← mid-1
            ELSE
                lo ← mid+1
        ELSE
            IF a[mid] < x AND x ≤ a[hi]
                lo ← mid+1
            ELSE
                hi ← mid-1
    RETURN -1
~~~

Here we use inclusive endpoints because the test reads `a[hi]`. The interval becomes empty when `lo > hi`. Distinct keys let us identify the sorted half from the endpoints. With duplicates such as `[1,1,1,3,1]`, equal endpoints can hide the rotation; a version that shrinks ambiguous endpoints may take linear time.

## E. Binary search on the answer

Binary search on the answer finds a boundary between feasible and infeasible values.

A linear programming problem describes a feasible region: some choices satisfy every inequality, and others do not. Here we have only one unknown number, the capacity. For any proposed capacity, the constraints determine whether a delivery schedule is possible. If a capacity works, increasing it cannot make the old schedule invalid. This is the precise reason the feasible choices form an interval.

Imagine colouring every integer capacity red for impossible and blue for possible. We are searching for the point where the colour first changes, rather than searching for a package in an array. The test may itself be an algorithm, as the delivery example shows.

~~~tikz Feasible capacities form one side of an integer boundary
\begin{tikzpicture}
\foreach \i/\v/\lab in {0/4/no,1/5/no,2/6/yes,3/7/yes,4/8/yes}{
\ifnum\i<2
\node[dsa cell,minimum width=1cm] at (1.15*\i,0) {\v};
\else
\node[dsa cell,dsa highlight,minimum width=1cm] at (1.15*\i,0) {\v};
\fi
\node[dsa index] at (1.15*\i,-.65){\lab};
}
\draw[dsa arrow] (2.3,1)--(2.3,.43);
\node[above,font=\small] at (2.3,1){Minimum feasible};
\end{tikzpicture}
~~~

Binary search is not limited to an array. Suppose a delivery service has packages of weights `[3,2,2,4]` in a fixed order. A vehicle can make two trips, and we want the smallest capacity that works. A trip must take a consecutive group of packages; packages cannot be split.

We do not know the answer, but we can check a proposed capacity. At capacity 5, the trips need groups `[3,2]`, `[2]` and `[4]`, so two trips are insufficient. At capacity 6, the groups can be `[3,2]` and `[2,4]`, so it works. Any capacity greater than 6 also works: we could use the very same groups.

| Capacity | Feasible in two trips? |
| --- | --- |
| 4 | No |
| 5 | No |
| 6 | Yes |
| 7 | Yes |
| 8 | Yes |

The yes/no test changes from false to true. Find the first true answer using binary search. A lower bound is the heaviest package, because even one package must fit. An upper bound is the total weight, because it allows all packages in one trip. For each candidate, greedily fill a trip until the next package would exceed the capacity. Starting the next trip earlier cannot reduce the number of trips needed, so this check finds the minimum number of trips for that capacity.

~~~pseudocode
FUNCTION feasible(a,days,cap)
    trips ← 1; load ← 0
    FOR x IN a
        IF load+x > cap
            trips ← trips+1; load ← 0
        load ← load+x
    RETURN trips ≤ days

lo ← MAX(a); hi ← SUM(a)
WHILE lo < hi
    mid ← lo+FLOOR((hi-lo)/2)
    IF feasible(a,days,mid)
        hi ← mid
    ELSE
        lo ← mid+1
RETURN lo
~~~

The feasibility test costs $O(n)$, and the candidate interval contains at most $S$ integers where $S$ is the total weight. Time is $O(n \log(S+1))$ and auxiliary space $O(1)$, assuming positive integer weights and at least one trip. The search finds an answer without enumerating every capacity.

## F. Maximum feasible answer

For a maximum feasible answer, search for the last value that satisfies the condition.

A maximum feasible answer reverses the boundary. Imagine a budget: if a certain number of items fits within it, fewer items also fit, assuming identical nonnegative unit prices. But buying more may fail. The truth values now go from yes to no. This explains why the update rules are reversed and why an upper midpoint is convenient when we want the last successful candidate. The monotonic condition, rather than the story about the items, determines the search method.

Sometimes feasibility runs the other way. For example, we have baskets at positions `[1,2,4,8,9]` and want to place three balls so that the smallest distance between any two is as large as possible. If distance 3 is possible, every smaller distance is also possible. Test a distance by placing the first ball at the earliest basket, then greedily placing each later ball at the earliest basket at least that far away.

The earliest valid placement leaves as much space as possible for later placements. The predicate is true for small distances and false for larger ones. We want the last true value. When only two possible answers remain, use the upper middle (round up) so a successful test advances lo rather than getting stuck.

~~~pseudocode
lo ← 0; hi ← last_position-first_position
WHILE lo < hi
    mid ← lo+CEILING((hi-lo)/2)
    IF can_place_at_least_m_balls(mid)
        lo ← mid
    ELSE
        hi ← mid-1
RETURN lo
~~~

For the example, placing at 1,4,8 gives minimum distance 3. Distance 4 cannot fit three balls, so 3 is optimal. Sorting the positions, if needed, costs $O(n \log n)$; each feasibility test is linear and the number of tests is logarithmic in the position span.

::: rule Choosing boundaries
Write down the meaning of lo and hi, whether endpoints are included, what the predicate returns, and which end moves after a true result. Use a midpoint that guarantees progress. A predicate that changes from false to true and then back to false cannot be searched using these templates.
:::

Try [VisuAlgo binary search trees](https://visualgo.net/en/bst) for a related ordering-based search; [Python's bisect documentation](https://docs.python.org/3/library/bisect.html) describes practical array boundary queries.

## G. Implementations

All examples assume valid input and use integer bounds. The capacity function expects a nonempty array of positive weights. Placement expects distinct positions and a ball count between 2 and the number of positions.

### C++17
~~~cpp
#include <bits/stdc++.h>
using namespace std;

using ll = long long;

// Return the first matching position.
int linear(const vector<int>& values, int target) {
    for (int i = 0; i < int(values.size()); ++i) {
        if (values[i] == target) {
            return i;
        }
    }
    return -1;
}

// Maintain the boundary between false and true predicates.
int boundary(const vector<int>& values, int target, bool upper = false) {
    int left_index = 0;
    int right_index = values.size();
    while (left_index < right_index) {
        int middle_index = left_index + (right_index - left_index) / 2;
        if (values[middle_index] < target || (upper && values[middle_index] == target)) {
            left_index = middle_index + 1;
        } else {
            right_index = middle_index;
        }
    }
    return left_index;
}

// Check whether the lower-bound position matches.
int exact(const vector<int>& values, int target) {
    int i = boundary(values, target);
    if (i < values.size() && values[i] == target) {
        return i;
    }
    return -1;
}

// Identify the sorted half before discarding a region.
int rotated(const vector<int>& values, int target) {
    int left_index = 0;
    int right_index = int(values.size()) - 1;
    while (left_index <= right_index) {
        int middle_index = left_index + (right_index - left_index) / 2;
        if (values[middle_index] == target) {
            return middle_index;
        }
        if (values[left_index] <= values[middle_index]) {
            if (values[left_index] <= target && target < values[middle_index]) {
                right_index = middle_index - 1;
            } else {
                left_index = middle_index + 1;
            }
        } else {
            if (values[middle_index] < target && target <= values[right_index]) {
                left_index = middle_index + 1;
            } else {
                right_index = middle_index - 1;
            }
        }
    }
    return -1;
}

// Find the smallest capacity that meets the deadline.
bool can_ship(const vector<int>& weights, int days, ll capacity) {
    ll load = 0;
    int trips = 1;
    for (int weight : weights) {
        if (load + weight > capacity) {
            trips++;
            load = 0;
        }
        load += weight;
    }
    return trips <= days;
}

ll capacity(const vector<int>& values, int days) {
    ll left = 0;
    ll right = 0;
    for (int weight : values) {
        if (weight > left) {
            left = weight;
        }
        right += weight;
    }
    while (left < right) {
        ll mid = left + (right - left) / 2;
        if (can_ship(values, days, mid)) {
            right = mid;
        } else {
            left = mid + 1;
        }
    }
    return left;
}

// Find the greatest feasible spacing.
bool can_place(const vector<int>& positions, int balls, ll distance) {
    int count = 1;
    ll last = positions[0];
    for (int i = 1; i < positions.size(); i++) {
        if (positions[i] - last >= distance) {
            last = positions[i];
            count++;
        }
    }
    return count >= balls;
}

ll max_distance(vector<int> values, int balls) {
    sort(values.begin(), values.end());
    ll left = 0;
    ll right = ll(values.back()) - values.front();
    while (left < right) {
        ll mid = left + (right - left + 1) / 2;
        if (can_place(values, balls, mid)) {
            left = mid;
        } else {
            right = mid - 1;
        }
    }
    return left;
}
~~~

~~~cpp-test
int main() {
    vector<int> values{1, 4, 4, 4, 7};
    assert(linear(values, 4) == 1 && exact(values, 4) == 1 && exact(values, 8) == -1);
    assert(boundary(values, 4) == 1 && boundary(values, 4, true) == 4);
    assert(boundary({}, 3) == 0 && exact({}, 3) == -1);
    assert(rotated({6, 8, 9, 1, 2, 4}, 2) == 4 && rotated({}, 2) == -1);
    assert(capacity({3, 2, 2, 4}, 2) == 6 && capacity({5}, 1) == 5);
    assert(max_distance({1, 2, 4, 8, 9}, 3) == 3);
}
~~~

### Python
~~~python
# Return the first matching position.
def linear(values, target):
    for i in range(len(values)):
        if values[i] == target:
            return i
    return -1


# Maintain the boundary between false and true predicates.
def boundary(values, target, upper=False):
    left_index, right_index = 0, len(values)
    while left_index < right_index:
        middle_index = left_index + (right_index - left_index) // 2
        if values[middle_index] < target or (upper and values[middle_index] == target):
            left_index = middle_index + 1
        else:
            right_index = middle_index
    return left_index


# Check whether the lower-bound position matches.
def exact(values, target):
    i = boundary(values, target)
    if i < len(values) and values[i] == target:
        return i
    return -1


# Identify the sorted half before discarding a region.
def rotated(values, target):
    left_index, right_index = 0, len(values) - 1
    while left_index <= right_index:
        middle_index = left_index + (right_index - left_index) // 2
        if values[middle_index] == target:
            return middle_index
        if values[left_index] <= values[middle_index]:
            if values[left_index] <= target < values[middle_index]:
                right_index = middle_index - 1
            else:
                left_index = middle_index + 1
        else:
            if values[middle_index] < target <= values[right_index]:
                left_index = middle_index + 1
            else:
                right_index = middle_index - 1
    return -1


# Find the smallest capacity that meets the deadline.
def can_ship(weights, days, capacity):
    load = 0
    trips = 1
    for weight in weights:
        if load + weight > capacity:
            trips += 1
            load = 0
        load += weight
    return trips <= days


def capacity(values, days):
    left = max(values)
    right = sum(values)
    while left < right:
        mid = left + (right - left) // 2
        if can_ship(values, days, mid):
            right = mid
        else:
            left = mid + 1
    return left


# Find the greatest feasible spacing.
def can_place(positions, balls, distance):
    count = 1
    last = positions[0]
    for i in range(1, len(positions)):
        if positions[i] - last >= distance:
            last = positions[i]
            count += 1
    return count >= balls


def max_distance(values, balls):
    values = sorted(values)
    left = 0
    right = values[-1] - values[0]
    while left < right:
        mid = left + (right - left + 1) // 2
        if can_place(values, balls, mid):
            left = mid
        else:
            right = mid - 1
    return left
~~~

~~~python-test
values = [1, 4, 4, 4, 7]
assert linear(values, 4) == exact(values, 4) == 1 and exact(values, 8) == -1
assert boundary(values, 4) == 1 and boundary(values, 4, True) == 4
assert boundary([], 3) == 0 and exact([], 3) == -1
assert rotated([6, 8, 9, 1, 2, 4], 2) == 4 and rotated([], 2) == -1
assert capacity([3, 2, 2, 4], 2) == 6 and capacity([5], 1) == 5
assert max_distance([1, 2, 4, 8, 9], 3) == 3
~~~

Continue to [Sorting fundamentals](/DSA-Guide/Sorting-Fundamentals/).

