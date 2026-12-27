---
title: Greedy algorithms
group: Algorithms
order: 200
description: Derive greedy choices, prove their correctness and identify when they fail.
---

A greedy algorithm constructs a solution by making local choices without reconsidering earlier decisions. We have already encountered this idea in [Searching algorithms](/DSA-Guide/Searching/), where placing an object at the earliest available position helped us determine whether a minimum separation was possible. Greedy algorithms use similar reasoning to solve optimisation problems directly. The difficulty is determining which choices can be made permanently without excluding a better solution.

## A. When local choices work

An optimisation problem asks us to find the best solution among a collection of allowed solutions.

For example, we might want to:

- Schedule as many compatible activities as possible.
- Obtain the greatest value within a limited capacity.
- Connect a collection of vertices at minimum total cost.

A solution that satisfies the problem's constraints is called a feasible solution. A feasible solution that achieves the best possible objective value is called an optimal solution.

<!-- dsa-anchor: making-a-local-choice -->

A greedy algorithm constructs its solution incrementally. At each step, it chooses an option according to a particular rule and commits to that choice.

~~~pseudocode
solution ← empty solution

WHILE more choices can be made
    choice ← best available option according to the greedy rule
    ADD choice TO solution
    UPDATE remaining choices

RETURN solution
~~~

This is a general pattern rather than a complete algorithm. The meaning of "best" depends on the problem. Choosing the smallest cost, earliest finish or greatest value may be useful in one problem but incorrect in another.

<!-- dsa-anchor: when-is-a-choice-safe -->

::: definition Greedy-choice property
A problem has the greedy-choice property for a particular rule if an optimal solution can be constructed by making that greedy choice and then optimally solving the remaining problem.
:::

The greedy choice does not need to appear in every optimal solution. It is sufficient that at least one optimal solution contains it. Once we establish that a choice is safe, we can commit to it and apply the same reasoning to the remaining problem.

<!-- dsa-anchor: exchange-arguments -->

One way to prove that a greedy choice is safe is to begin with an optimal solution. If that solution does not contain our greedy choice, we attempt to modify it so that it does.

The modification must preserve feasibility and must not make the objective value worse.

~~~tikz Exchanging a choice in an optimal solution
\begin{tikzpicture}
  \node[font=\small,anchor=east] at (-.6,0)
    {Optimal solution};

  \node[font=\small,anchor=east] at (-.6,-1.7)
    {Modified solution};

  \foreach \i/\v in {0/x,1/a,2/b,3/c}{
    \node[dsa cell,minimum width=.85cm]
      at (\i*.85,0) {$\v$};
  }

  \node[dsa cell,dsa highlight,minimum width=.85cm]
    at (0,-1.7) {$g$};

  \foreach \i/\v in {1/a,2/b,3/c}{
    \node[dsa cell,minimum width=.85cm]
      at (\i*.85,-1.7) {$\v$};
  }

  \draw[dsa arrow] (0,-.35)--node[right,font=\small]
    {Exchange}(0,-1.35);
\end{tikzpicture}
~~~

If the modified solution is still optimal, we have shown that committing to the greedy choice does not prevent us from obtaining an optimal answer. This method is called an exchange argument. We use it to justify two different greedy algorithms.

## B. Interval scheduling

Several people want to book the same meeting room. Each request specifies a starting time and a finishing time. Only one booking can use the room at a time. Our objective is to accept as many requests as possible.

~~~tikz Four requests for the same meeting room
\begin{tikzpicture}
  \draw[dsa arrow] (0,0)--(7.5,0);

  \foreach \x in {0,...,7}{
    \node[dsa index] at (\x,-.3) {\x};
  }

  \draw[fill=dsablue,draw=dsablueedge]
    (0,.4) rectangle (7,.9);

  \draw[fill=dsaamber,draw=dsaamberedge]
    (1,1.1) rectangle (3,1.6);

  \draw[fill=dsaamber,draw=dsaamberedge]
    (3,1.8) rectangle (5,2.3);

  \draw[fill=dsaamber,draw=dsaamberedge]
    (5,2.5) rectangle (7,3);

  \node at (3.5,.65) {A};
  \node at (2,1.35) {B};
  \node at (4,2.05) {C};
  \node at (6,2.75) {D};
\end{tikzpicture}
~~~

We represent each request as a half-open interval $[s,f)$, where $s<f$. Two intervals may share an endpoint without overlapping. For example, $[1,3)$ and $[3,5)$ are compatible.

<!-- dsa-anchor: choosing-a-greedy-rule -->

### The greedy algorithm

One possibility is to accept the request that starts earliest. However, accepting $A$ would prevent us from accepting any other request.

Another possibility is to accept the request with the shortest duration. This also fails in some cases.

~~~tikz The shortest interval can block two compatible intervals
\begin{tikzpicture}
  \draw[dsa arrow] (0,0)--(8.5,0);

  \foreach \x in {0,...,8}{
    \node[dsa index] at (\x,-.3) {\x};
  }

  \draw[fill=dsablue,draw=dsablueedge]
    (0,.4) rectangle (4,.9);

  \draw[fill=dsaamber,draw=dsaamberedge]
    (3,1.1) rectangle (5,1.6);

  \draw[fill=dsablue,draw=dsablueedge]
    (4,1.8) rectangle (8,2.3);

  \node at (2,.65) {A};
  \node at (4,1.35) {B};
  \node at (6,2.05) {C};
\end{tikzpicture}
~~~

Accepting $B$ prevents us from accepting either $A$ or $C$. Accepting $A$ and $C$ instead gives two bookings. Rather than choosing the earliest starting or shortest request, we choose the compatible request that finishes earliest. This leaves the remaining room availability as large as possible.

<!-- dsa-anchor: the-algorithm -->

Sort the requests by increasing finishing time. Maintain the finishing time of the most recently accepted request.

A new request is compatible if

$$
s\geq \text{last}.
$$

~~~pseudocode
FUNCTION interval_scheduling(intervals)
    SORT intervals by increasing finish

    last ← -INFINITY
    chosen ← []

    FOR EACH (start,finish) IN intervals
        IF start ≥ last
            APPEND (start,finish) TO chosen
            last ← finish

    RETURN chosen
~~~

For the original example, one possible sorted order is $B$, $C$, $A$, $D$.

| Request | Interval | Decision | Last finish |
| --- | --- | --- | ---: |
| $B$ | $[1,3)$ | Accept | 3 |
| $C$ | $[3,5)$ | Accept | 5 |
| $A$ | $[0,7)$ | Reject | 5 |
| $D$ | $[5,7)$ | Accept | 7 |

The resulting schedule contains three requests.

~~~tikz The selected non-overlapping schedule
\begin{tikzpicture}
  \draw[dsa arrow] (0,0)--(7.5,0);

  \foreach \x in {0,...,7}{
    \node[dsa index] at (\x,-.3) {\x};
  }

  \foreach \s/\f/\name in {1/3/B,3/5/C,5/7/D}{
    \draw[fill=dsaamber,draw=dsaamberedge]
      (\s,.4) rectangle (\f,1);

    \node at ({(\s+\f)/2},.7) {\name};
  }
\end{tikzpicture}
~~~

<!-- dsa-anchor: why-earliest-finish-works -->

### Correctness and complexity

Let $g$ be the request with the earliest finishing time.

Consider an optimal schedule whose first request is $o_1$.

Since $g$ finishes earliest,

$$
f(g)\leq f(o_1).
$$

Every later request in the optimal schedule starts at or after $f(o_1)$.

Replacing $o_1$ with $g$ therefore cannot introduce an overlap.

~~~tikz Replacing the first optimal request with the greedy choice
\begin{tikzpicture}
  \node[anchor=east,font=\small] at (-.4,1.7)
    {Optimal};

  \node[anchor=east,font=\small] at (-.4,.5)
    {Modified};

  \draw[fill=dsablue,draw=dsablueedge]
    (1,1.4) rectangle (4,2);

  \node at (2.5,1.7) {$o_1$};

  \draw[fill=dsaamber,draw=dsaamberedge]
    (0,.2) rectangle (3,.8);

  \node at (1.5,.5) {$g$};

  \foreach \y in {.2,1.4}{
    \draw[fill=dsablue,draw=dsablueedge]
      (4.5,\y) rectangle (6,{\y+.6});

    \draw[fill=dsablue,draw=dsablueedge]
      (6.5,\y) rectangle (8,{\y+.6});

    \node at (5.25,{\y+.3}) {$o_2$};
    \node at (7.25,{\y+.3}) {$o_3$};
  }

  \draw[dsa edge,dashed] (3,0)--(3,2.2);
  \draw[dsa edge,dashed] (4,0)--(4,2.2);
\end{tikzpicture}
~~~

The modified schedule contains the same number of requests and remains feasible. Therefore, an optimal schedule exists that begins with $g$.

After accepting $g$, the remaining problem is another interval scheduling problem containing only requests compatible with $g$.

Applying the same exchange argument repeatedly proves that the greedy algorithm produces an optimal schedule.

<!-- dsa-anchor: time-and-space -->

| Operation | Time |
| --- | --- |
| Sort requests | $O(n\log n)$ |
| Examine sorted requests | $\Theta(n)$ |
| Complete algorithm | $O(n\log n)$ |

If the requests are already sorted by finishing time, only the linear scan is needed. The scan uses $O(1)$ auxiliary space apart from the selected intervals. Returning the selected intervals requires up to $O(n)$ output space.

::: note
This algorithm maximises the number of accepted requests. If different requests have different values and we want to maximise their total value, earliest finish is not necessarily optimal.
:::

## C. Fractional knapsack

Suppose a container can carry at most $W$ units of weight. Several items are available, each with a weight and a value. Our objective is to maximise the total value carried without exceeding the capacity. In fractional knapsack, we may take any fraction of an item and receive the corresponding fraction of its value.

The container has a capacity of 50.

| Item | Weight | Value | Value per unit weight |
| --- | ---: | ---: | ---: |
| $A$ | 10 | 60 | 6 |
| $B$ | 20 | 100 | 5 |
| $C$ | 30 | 120 | 4 |

<!-- dsa-anchor: choosing-by-value-density -->

### Choosing items by value density

Taking the item with the greatest total value does not necessarily make the best use of the available capacity. Instead, compare how much value each item provides per unit of weight.

::: definition Value density
For an item with value $v_i$ and positive weight $w_i$, its value density is

$$
r_i=\frac{v_i}{w_i}.
$$
:::

Item $A$ provides the greatest value per unit of weight. We take all of $A$, followed by all of $B$, and then use the remaining capacity for part of $C$.

~~~tikz Filling the knapsack in decreasing value density
\begin{tikzpicture}
  \draw[fill=dsablue,draw=dsablueedge]
    (0,0) rectangle (1.6,.9);

  \draw[fill=dsaamber,draw=dsaamberedge]
    (1.6,0) rectangle (4.8,.9);

  \draw[fill=dsablue!50,draw=dsablueedge]
    (4.8,0) rectangle (8,.9);

  \node at (.8,.45) {A};
  \node at (3.2,.45) {B};
  \node at (6.4,.45) {C};

  \foreach \x/\w in {0/0,1.6/10,4.8/30,8/50}{
    \node[dsa index] at (\x,-.35) {\w};
  }

  \node[font=\small] at (.8,1.25) {Value 60};
  \node[font=\small] at (3.2,1.25) {Value 100};
  \node[font=\small] at (6.4,1.25) {Value 80};

  \draw[dsa edge,dashed] (8,0) rectangle (9.6,.9);
  \node[font=\small] at (8.8,.45) {Unused};
\end{tikzpicture}
~~~

| Item | Weight taken | Value gained | Remaining capacity |
| --- | ---: | ---: | ---: |
| $A$ | 10 | 60 | 40 |
| $B$ | 20 | 100 | 20 |
| $C$ | 20 | 80 | 0 |

The total value is

$$
60+100+80=240.
$$

<!-- dsa-anchor: the-algorithm-2 -->

Sort items by decreasing value density. For each item, take as much as the remaining capacity allows.

~~~pseudocode
FUNCTION fractional_knapsack(items,capacity)
    SORT items by decreasing value/weight

    total ← 0

    FOR EACH (weight,value) IN items
        take ← MIN(capacity,weight)

        total ← total + take × value/weight
        capacity ← capacity - take

        IF capacity = 0
            BREAK

    RETURN total
~~~

<!-- dsa-anchor: why-greatest-density-works -->

### Correctness and cost of fractional knapsack

Let $x_i$ denote the weight taken from item $i$.

The capacity constraint is

$$
\sum_i x_i\leq W,
$$

where

$$
0\leq x_i\leq w_i.
$$

Our objective is to maximise

$$
\sum_i r_i x_i.
$$

Suppose a solution takes some weight from an item with density $r_j$, while an item with greater density $r_i$ still has available weight.

Since

$$
r_i>r_j,
$$

we can replace an amount $\delta$ of the lower-density item with the same weight of the higher-density item.

~~~tikz Exchanging equal amounts of weight
\begin{tikzpicture}
  \node[font=\small] at (1.5,1)
    {Higher density $r_i$};

  \node[font=\small] at (6,1)
    {Lower density $r_j$};

  \draw[fill=dsaamber,draw=dsaamberedge]
    (0,0) rectangle (3,.65);

  \draw[fill=dsablue,draw=dsablueedge]
    (4.5,0) rectangle (7.5,.65);

  \node at (1.5,.325) {$\delta$};
  \node at (6,.325) {$\delta$};

  \draw[dsa arrow]
    (6,-.15) to[bend left=25]
    node[below,font=\small]{Replace equal weight}
    (1.5,-.15);
\end{tikzpicture}
~~~

The total weight remains unchanged.

The change in value is

$$
\Delta v=\delta r_i-\delta r_j.
$$

Rearranging gives

$$
\Delta v=\delta(r_i-r_j)>0.
$$

The original allocation therefore cannot have been optimal.

An optimal allocation must use available higher-density material before lower-density material. This justifies filling the knapsack in decreasing value density.

<!-- dsa-anchor: time-and-space-2 -->

Sorting takes $O(n\log n)$ time. Examining the sorted items takes $O(n)$ time. The scan requires only the remaining capacity and accumulated value, so it uses $O(1)$ auxiliary space apart from sorting. We assume positive item weights, nonnegative values and nonnegative capacity.

~~~context
{
  "title": "Greedy choices in data compression",
  "paragraphs": [
    "David Huffman’s 1952 coding method builds a binary code by repeatedly joining the two least frequent symbols or groups. Under the usual prefix-code model, the resulting assignment minimises the average code length for the given frequencies. This is a greedy algorithm whose correctness depends on the structure of the coding problem."
  ],
  "reference": {
    "label": "Huffman: A method for the construction of minimum-redundancy codes (1952)",
    "url": "https://doi.org/10.1109/JRPROC.1952.273898"
  }
}
~~~

## D. When greedy fails

The correctness of a greedy algorithm depends on the choices permitted by the problem. A rule that works under one set of constraints may fail when those constraints change.

### 0/1 knapsack

In fractional knapsack, we can take part of an item. In 0/1 knapsack, each item must either be taken completely or left behind. Keep the same items and capacity of 50.

| Item | Weight | Value | Value density |
| --- | ---: | ---: | ---: |
| $A$ | 10 | 60 | 6 |
| $B$ | 20 | 100 | 5 |
| $C$ | 30 | 120 | 4 |

Applying the same greedy rule selects $A$ and $B$. The remaining capacity is 20, which is insufficient for $C$.

~~~tikz Greedy and optimal whole-item allocations
\begin{tikzpicture}
  \node[font=\small,anchor=east] at (-.4,1.65)
    {Greedy};

  \node[font=\small,anchor=east] at (-.4,.3)
    {Optimal};

  \draw[fill=dsablue,draw=dsablueedge]
    (0,1.3) rectangle (1.6,2);

  \draw[fill=dsaamber,draw=dsaamberedge]
    (1.6,1.3) rectangle (4.8,2);

  \draw[dsa edge,dashed]
    (4.8,1.3) rectangle (8,2);

  \node at (.8,1.65) {A};
  \node at (3.2,1.65) {B};
  \node[font=\small] at (6.4,1.65) {Empty};

  \draw[fill=dsaamber,draw=dsaamberedge]
    (0,-.05) rectangle (3.2,.65);

  \draw[fill=dsablue!50,draw=dsablueedge]
    (3.2,-.05) rectangle (8,.65);

  \node at (1.6,.3) {B};
  \node at (5.6,.3) {C};

  \node[anchor=west,font=\small] at (8.2,1.65)
    {160};

  \node[anchor=west,font=\small] at (8.2,.3)
    {220};

  \foreach \x/\w in {0/0,1.6/10,3.2/20,4.8/30,6.4/40,8/50}{
    \node[dsa index] at (\x,-.4) {\w};
  }
\end{tikzpicture}
~~~

| Selection | Total weight | Total value |
| --- | ---: | ---: |
| $A$ and $B$ | 30 | 160 |
| $A$ and $C$ | 40 | 180 |
| $B$ and $C$ | 50 | 220 |

The optimal solution excludes $A$, even though $A$ has the greatest value density.

Why does the previous exchange argument fail?

We can no longer exchange arbitrary equal amounts of weight. Each item is indivisible. Choosing $A$ permanently removes the possibility of selecting both $B$ and $C$. We solve this version in [Dynamic programming](/DSA-Guide/Dynamic-Programming/), where we retain the results of alternative choices rather than committing to a single local decision.

<!-- dsa-anchor: another-counterexample-coin-change -->

### Coin change and when greedy is valid

Coins of denominations 1, 3 and 4 are available in unlimited quantities. We want to make a total of 6 using as few coins as possible. A greedy rule might repeatedly choose the largest coin that does not exceed the remaining amount.

~~~tikz Greedy and optimal coin selections
\begin{tikzpicture}
  \node[anchor=east,font=\small] at (-.7,1.2)
    {Greedy};

  \node[dsa node] at (0,1.2) {4};
  \node[dsa node] at (1,1.2) {1};
  \node[dsa node] at (2,1.2) {1};

  \node[anchor=west,font=\small] at (2.7,1.2)
    {3 coins};

  \node[anchor=east,font=\small] at (-.7,0)
    {Optimal};

  \node[dsa node,dsa highlight] at (0,0) {3};
  \node[dsa node,dsa highlight] at (1,0) {3};

  \node[anchor=west,font=\small] at (2.7,0)
    {2 coins};
\end{tikzpicture}
~~~

The largest available coin is not always a safe choice. A greedy rule may work for one currency system but fail for another.

<!-- dsa-anchor: recognising-a-valid-greedy-algorithm -->

Before relying on a greedy rule, ask:

- Does each choice preserve the problem's constraints?
- Can an optimal solution be modified to contain that choice?
- Does the remaining problem allow the same reasoning to be applied again?

Testing examples can reveal that a greedy rule is incorrect.

However, successful examples alone do not prove that the rule is correct.
## E. Implementations

The following implementations use sorting to determine the order in which greedy choices are considered.

| Algorithm | Sorting rule | Result |
| --- | --- | --- |
| Interval scheduling | Increasing finishing time | Selected intervals |
| Fractional knapsack | Decreasing value density | Maximum total value |

Both implementations preserve the original input collections by sorting copies.

### C++17

~~~cpp
#include <bits/stdc++.h>
using namespace std;

using Interval = pair<int, int>;

bool earlier_finish(const Interval& a, const Interval& b) {
    return a.second < b.second;
}

vector<Interval> interval_scheduling(vector<Interval> intervals) {
    sort(intervals.begin(), intervals.end(), earlier_finish);

    vector<Interval> chosen;
    int last = numeric_limits<int>::min();

    for (auto [start, finish] : intervals) {
        if (start >= last) {
            chosen.push_back({start, finish});
            last = finish;
        }
    }

    return chosen;
}

struct Item {
    int weight;
    int value;
};

bool higher_density(const Item& a, const Item& b) {
    return 1LL * a.value * b.weight >
           1LL * b.value * a.weight;
}

double fractional_knapsack(vector<Item> items, int capacity) {
    sort(items.begin(), items.end(), higher_density);

    double total = 0;

    for (const Item& item : items) {
        int take = min(capacity, item.weight);

        total += double(take) * item.value / item.weight;
        capacity -= take;

        if (capacity == 0) {
            break;
        }
    }

    return total;
}
~~~

~~~cpp-test
int main() {
    vector<Interval> requests{
        {0, 7}, {1, 3}, {3, 5}, {5, 7}
    };

    vector<Interval> expected{
        {1, 3}, {3, 5}, {5, 7}
    };

    assert(interval_scheduling(requests) == expected);

    // Empty input.
    assert(interval_scheduling({}).empty());

    // All intervals are compatible.
    assert(interval_scheduling({
        {0, 1}, {1, 2}, {2, 3}
    }).size() == 3);

    // All intervals overlap.
    assert(interval_scheduling({
        {0, 5}, {1, 4}, {2, 3}
    }).size() == 1);

    // Negative starting times.
    assert(interval_scheduling({
        {-5, -2}, {-2, 1}, {1, 3}
    }).size() == 3);

    // Shortest duration is not always optimal.
    assert(interval_scheduling({
        {0, 4}, {3, 5}, {4, 8}
    }).size() == 2);

    vector<Item> items{
        {10, 60}, {20, 100}, {30, 120}
    };

    // A fraction of the final item is taken.
    assert(abs(fractional_knapsack(items, 50)
               - 240.0) < 1e-9);

    // Only part of the first item is taken.
    assert(abs(fractional_knapsack(items, 5)
               - 30.0) < 1e-9);

    // Every item fits.
    assert(abs(fractional_knapsack(items, 100)
               - 280.0) < 1e-9);

    // Empty input and zero capacity.
    assert(fractional_knapsack({}, 10) == 0);
    assert(fractional_knapsack(items, 0) == 0);
}
~~~

The interval comparator orders requests by their finishing times. The knapsack comparator uses cross-products to compare value densities.

For positive weights,

$$
\frac{v_a}{w_a}>\frac{v_b}{w_b}
$$

is equivalent to

$$
v_aw_b>v_bw_a.
$$

Using `1LL` promotes the multiplication to a 64-bit integer. This is sufficient for the products of the 32-bit integer weights and values used here. The final fractional value is still calculated using floating-point arithmetic.

### Python

~~~python
def finish_time(interval):
    return interval[1]


def interval_scheduling(intervals):
    chosen = []
    last = float("-inf")

    for start, finish in sorted(intervals, key=finish_time):
        if start >= last:
            chosen.append((start, finish))
            last = finish

    return chosen


def value_density(item):
    weight, value = item
    return value / weight


def fractional_knapsack(items, capacity):
    total = 0.0

    for weight, value in sorted(
        items, key=value_density, reverse=True
    ):
        take = min(capacity, weight)

        total += take * value / weight
        capacity -= take

        if capacity == 0:
            break

    return total
~~~

~~~python-test
requests = [(0, 7), (1, 3), (3, 5), (5, 7)]

assert interval_scheduling(requests) == [
    (1, 3), (3, 5), (5, 7)
]

# Empty input.
assert interval_scheduling([]) == []

# All intervals are compatible.
assert len(interval_scheduling([
    (0, 1), (1, 2), (2, 3)
])) == 3

# All intervals overlap.
assert len(interval_scheduling([
    (0, 5), (1, 4), (2, 3)
])) == 1

# Negative starting times.
assert len(interval_scheduling([
    (-5, -2), (-2, 1), (1, 3)
])) == 3

# Shortest duration is not always optimal.
assert len(interval_scheduling([
    (0, 4), (3, 5), (4, 8)
])) == 2

items = [(10, 60), (20, 100), (30, 120)]

# A fraction of the final item is taken.
assert abs(fractional_knapsack(items, 50) - 240) < 1e-9

# Only part of the first item is taken.
assert abs(fractional_knapsack(items, 5) - 30) < 1e-9

# Every item fits.
assert abs(fractional_knapsack(items, 100) - 280) < 1e-9

# Empty input and zero capacity.
assert fractional_knapsack([], 10) == 0
assert fractional_knapsack(items, 0) == 0
~~~

Python's `sorted` function accepts a key function that determines the value used for sorting. Setting `reverse=True` sorts the items in decreasing value density. This implementation uses floating-point densities for simplicity. If exact ordering of very close ratios is required, Python's `fractions.Fraction` can represent the ratios exactly.

<!-- dsa-anchor: complexity -->

| Algorithm | Time | Auxiliary space in these implementations |
| --- | --- | --- |
| Interval scheduling | $O(n\log n)$ | $O(n)$ |
| Fractional knapsack | $O(n\log n)$ | $O(n)$ |

Both implementations create sorted copies of their inputs. The greedy scans themselves require only constant auxiliary space, excluding the selected intervals returned by interval scheduling.

---

A greedy algorithm is justified by showing that its local choices preserve the possibility of reaching an optimal solution. For interval scheduling, we can exchange the first request in an optimal schedule with the earliest finishing request. For fractional knapsack, we can exchange equal weights of items to favour greater value density. These arguments depend on the constraints of their respective problems.

In [Shortest paths](/DSA-Guide/Shortest-Paths/), we will examine how Dijkstra's algorithm permanently selects vertices whose shortest distances have been determined. Later, [Minimum spanning trees](/DSA-Guide/Minimum-Spanning-Trees/) will develop greedy algorithms that select edges to connect a graph at minimum total cost.