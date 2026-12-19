---
title: Greedy algorithms
group: Algorithms
order: 24
---

A greedy algorithm commits to a locally chosen option at each step.


Suppose a program must choose which requests to schedule, which item to take next or which connection to build. Sometimes a decision that looks best right now can be made permanently, without reconsidering it later. A greedy algorithm makes such choices one at a time.

## A. When local choices work

A greedy choice is safe when it can be part of an optimal solution.

Mathematical optimisation asks for the best answer over a set of allowed choices. In calculus we might compare stationary points and endpoints; in linear programming we might compare vertices of a feasible region. Those methods do not assume that a small improvement at the current position automatically reaches the best overall answer.

With a greedy approach, we're relying on something more specific about the problem. I'd like to find a choice that we can make now and keep, without having to revisit it later. An exchange argument is useful because it shows how that choice relates to an optimal complete solution.

Simply choosing the smallest or largest value doesn't make an algorithm greedy in a useful sense. We need to establish that committing to the choice still allows us to reach an optimal complete answer.

Imagine we're booking a single meeting room. Each request has a start and finish time, and we want to fit as many non-overlapping bookings in as possible. Picking the earliest start could leave the room occupied for the rest of the day. I'd try choosing the earliest finish instead, so we leave as much time as possible for the bookings that follow.

~~~tikz Four requests, with a long request overlapping three short requests
\begin{tikzpicture}
\draw[dsa arrow] (0,0)--(7.4,0);
\foreach \x in {0,1,2,3,4,5,6,7}{\node[dsa index] at (\x,-.3){\x};}
\draw[fill=dsablue,draw=dsablueedge] (0,.35) rectangle (7,.8);
\draw[fill=dsaamber,draw=dsaamberedge] (1,1) rectangle (3,1.45);
\draw[fill=dsaamber,draw=dsaamberedge] (3,1.65) rectangle (5,2.1);
\draw[fill=dsaamber,draw=dsaamberedge] (5,2.3) rectangle (7,2.75);
\end{tikzpicture}
~~~

Choosing the long request gives one booking. Choosing the earliest finishing request leaves room for two more.

## B. Interval scheduling

Interval scheduling selects compatible requests in earliest finishing order.

Sort requests by finishing time. Keep the finish time of the last accepted request. A new request is compatible if its starting time is at least that finish time. We treat intervals as half-open: $[1,3)$ and $[3,5)$ do not overlap.

~~~pseudocode
SORT intervals by increasing finish
last ← -INFINITY
chosen ← []
FOR EACH (start,finish) IN intervals
    IF start ≥ last
        APPEND (start,finish) TO chosen
        last ← finish
RETURN chosen
~~~

Why is the earliest finish safe? Take any optimal schedule and look at its first booking. Replace that booking with the globally earliest finishing one. All later bookings still fit, since the replacement ends no later. The number of bookings has not decreased. Repeat the reasoning on the remaining time. This is an exchange argument: we transform an optimal answer to agree with our choice.

Sorting takes $O(n \log n)$ time; scanning takes $O(n)$. A sorted input needs only the scan. Output storage depends on how many bookings we keep.

## C. Fractional knapsack

Fractional knapsack prioritises items by value per unit of weight.

Consider the resource constraints in a simple linear programming model. Let $x_i$ be the amount of each item taken, bounded between zero and its available weight. If the value per unit weight is $r_i$, the total value is $\sum_i r_i x_i$ and the total weight is $\sum_i x_i$. There is a single shared capacity constraint.

If capacity is being spent on a lower-value unit while a higher-value unit remains available, move a small amount of capacity from the former to the latter. The weight stays the same and the value increases. Repeating that reasoning explains why the highest value per unit weight should be filled first. It relies on being able to take fractions; if the items must be taken whole, the exchange may be impossible.

An application has a capacity $W$ and items with weights and values. In the fractional version, we may take any fraction of an item and receive the same fraction of its value.

| Item | Weight | Value | Value per unit weight |
| --- | ---: | ---: | ---: |
| A | 10 | 60 | 6 |
| $B$ | 20 | 100 | 5 |
| $C$ | 30 | 120 | 4 |

With capacity 50, take A, then $B$, then 20 units of $C$. The result is $60+100+80=240$. Every unit of capacity should go to the most valuable available unit. If a solution uses some lower-density material while higher-density material remains, exchanging equal weights cannot reduce its value.

~~~pseudocode
SORT items by decreasing value/weight
total ← 0
FOR EACH item
    take ← MIN(W,item.weight)
    total ← total + take * item.value/item.weight
    W ← W-take
    IF W = 0
        BREAK
RETURN total
~~~

Assume positive weights, nonnegative values and capacity. Time is $O(n \log n)$ for sorting and $O(n)$ for the scan. Use cross-products to compare ratios exactly when integer arithmetic is wide enough.

## D. When greedy fails

Greedy methods fail when local choices can exclude the global optimum.

The distinction is like a non-integer vertex in a linear programming problem. The continuous model may allow a fractional solution, but a real choice such as purchasing an indivisible device may require an integer. Rounding or choosing the highest immediate ratio is not automatically optimal. We need a method that considers the alternatives imposed by the indivisibility constraint. That is the motivation for the $0/1$ knapsack dynamic programming state.

In $0/1$ knapsack we must take each item whole or not at all. For the same table, taking A and $B$ leaves 20 capacity, too little for $C$. Value is 160. Taking $B$ and $C$ fits exactly and gives 220. The locally best density choice blocks a better complete answer.

This is why a greedy rule needs a reason it is safe. Checking a few examples is not a proof. [Dynamic programming](/DSA-Guide/Dynamic-Programming/) will solve the whole-item version by remembering the best results of smaller capacity problems.

Another counterexample: with coins of denominations 1, 3 and 4, making 6 by choosing the largest possible coin gives $4+1+1$. Two 3 coins are better. A rule that works for familiar currency need not work for arbitrary denominations.

## E. Implementations

The interval example returns the maximum number of requests, and fractional knapsack returns a floating-point value. For this teaching implementation ratio comparisons use floating point; use exact cross-products if close ratios matter.

### C++17
~~~cpp
#include <bits/stdc++.h>
using namespace std;

bool earlier_finish(const pair<int, int>& a, const pair<int, int>& b) {
    return a.second < b.second;
}

// Keep compatible intervals in earliest-finish order.
int intervals(vector<pair<int, int>> a) {
    sort(a.begin(), a.end(), earlier_finish);
    int end = numeric_limits<int>::min(), count = 0;
    for (const pair<int, int>& interval : a) {
        int start = interval.first;
        int finish = interval.second;
        if (start >= end) {
            count++;
            end = finish;
        }
    }
    return count;
}

struct Item {
    double w;
    double v;
};

bool higher_ratio(Item a, Item b) {
    return a.v / a.w > b.v / b.w;
}

// Take items in descending value per unit weight.
double fractional(vector<Item> a, double capacity) {
    sort(a.begin(), a.end(), higher_ratio);
    double value = 0;
    for (Item x : a) {
        double take = min(capacity, x.w);
        value += take * x.v / x.w;
        capacity -= take;
        if (capacity <= 0) {
            break;
        }
    }
    return value;
}
~~~

~~~cpp-test
int main() {
    assert(intervals({{0, 7}, {1, 3}, {3, 5}, {5, 7}}) == 3);
    assert(intervals({}) == 0);
    assert(abs(fractional({{10, 60}, {20, 100}, {30, 120}}, 50) - 240) < 1e-9);
    assert(fractional({}, 10) == 0);
}
~~~

### Python
~~~python
# Keep compatible intervals in earliest-finish order.
def intervals(a):
    end = float("-inf")
    count = 0

    def finish(interval):
        return interval[1]

    for s, f in sorted(a, key=finish):
        if s >= end:
            count += 1
            end = f
    return count


# Take items in descending value per unit weight.
def fractional(a, capacity):
    value = 0.0

    def ratio(item):
        return item[1] / item[0]

    for w, v in sorted(a, key=ratio, reverse=True):
        take = min(capacity, w)
        value += take * v / w
        capacity -= take
        if capacity <= 0:
            break
    return value
~~~

~~~python-test
assert intervals([(0, 7), (1, 3), (3, 5), (5, 7)]) == 3
assert intervals([]) == 0
assert abs(fractional([(10, 60), (20, 100), (30, 120)], 50) - 240) < 1e-9
assert fractional([], 10) == 0
~~~

The next chapters use greedy decisions to select routes and connections. They explain why those choices work rather than assuming that any locally cheapest choice is always correct.
