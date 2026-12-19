---
title: Dynamic programming
group: Algorithms
order: 28
---

Dynamic programming stores and reuses solutions to subproblems.


We've already used recursion to express an answer in terms of smaller answers. Sometimes, though, several branches of the computation need exactly the same result. Instead of calculating it every time, we can store it when we first work it out. That's the idea we'll develop into dynamic programming (DP).

## A. The problem with repeated recursion

Repeated recursive calls can calculate the same result many times.

Think of calculating a loan balance month by month. Once we've worked out the balance for month one, we can use it to find month two. I'd keep those balances in a table rather than calculate months zero through eleven again whenever I need another result.

This becomes particularly useful when each new calculation depends on the answers to the previous two. If we expand all those requests into smaller ones, we'll come across the same request in several places. I think of a state as the question we're trying to answer, rather than as a particular invocation of a function. If its inputs haven't changed, we can keep the answer we've already found.


Imagine a staircase of $n$ steps. We can move one or two steps at a time. Let `ways(n)` count the possible sequences that reach the top exactly. If the first move uses one step, the rest is a staircase of $n-1$ steps. If it uses two, the rest has $n-2$ steps. These are disjoint choices, so add the counts.

There is exactly one way to finish a staircase of zero remaining steps: make no further moves. For one remaining step there is one way.

~~~pseudocode
FUNCTION ways(n)
    IF n = 0 OR n = 1
        RETURN 1
    RETURN ways(n-1)+ways(n-2)
~~~

~~~tikz Call tree for ways(4), with repeated ways(2) states highlighted
\begin{tikzpicture}
\node[dsa node] (a) at (0,0) {4};
\node[dsa node] (b) at (-2,-1.2) {3};
\node[dsa node,dsa highlight] (c) at (2,-1.2) {2};
\node[dsa node,dsa highlight] (d) at (-3,-2.4) {2};
\node[dsa node] (e) at (-1,-2.4) {1};
\node[dsa node] (f) at (1.3,-2.4) {1};
\node[dsa node] (g) at (2.7,-2.4) {0};
\node[dsa node] (h) at (-3.7,-3.6) {1};
\node[dsa node] (i) at (-2.3,-3.6) {0};
\foreach \x/\y in {a/b,a/c,b/d,b/e,c/f,c/g,d/h,d/i}{\draw[dsa edge] (\x)--(\y);}
\end{tikzpicture}
~~~

The two `ways(2)` calls have identical inputs and identical answers. The direct recursion performs the same work twice. For larger $n$ the number of repeated calls grows rapidly. The time is exponential (bounded above by $O(2^n)$); the peak depth is linear. Recursion itself is not the problem. Binary search has just one smaller call, and merge sort splits into disjoint halves. It is repeated subproblems that we want to eliminate.

## B. Top-down dynamic programming

Top-down dynamic programming solves states recursively and caches their answers.

Imagine a student filling in an incomplete recurrence table only when a later calculation requests an earlier cell. Once a cell is filled, it can be read by any later calculation. Top-down memoisation works in that order: start with the requested answer, discover its dependencies, and save each result when it returns. The table is not a list of function calls; it is a collection indexed by the information that determines the answer.


A state is the information needed to describe a subproblem. For the staircase the state is just the number of remaining steps. If two calls have the same state, they must have the same answer. Save results in an array indexed by state.

~~~pseudocode
memo ← n+1 unknown entries
FUNCTION ways(n)
    IF n ≤ 1
        RETURN 1
    IF memo[n] is known
        RETURN memo[n]
    memo[n] ← ways(n-1)+ways(n-2)
    RETURN memo[n]
~~~

This is memoisation, first introduced in [Recursion](/DSA-Guide/Recursion/Recursive-Algorithms/). It is called top-down because we begin with the requested state and compute only the smaller states it needs. Each state is computed once, and each computation makes at most two calls. There are $n+1$ states, so time and memory are $O(n)$. The stack still has linear depth.

## C. Bottom-up dynamic programming

Bottom-up dynamic programming solves states in dependency order.

A spreadsheet that calculates monthly account balances uses the opposite order. Fill the initial row, then fill rows in increasing month order. When a formula needs an earlier row, the answer already exists. In dynamic programming we can do the same whenever there is an order in which every required smaller state comes first.

~~~tikz A table of recurrence states filled forwards; each new state reads earlier ones
\begin{tikzpicture}
\foreach \i/\lab in {0/{initial},1/{initial},2/{known},3/{known},4/{next}}{
\ifnum\i=4
\node[dsa cell,dsa highlight,minimum width=1.2cm] (n\i) at (1.45*\i,0){\lab};
\else
\node[dsa cell,minimum width=1.2cm] (n\i) at (1.45*\i,0){\lab};
\fi
\node[dsa index] at (1.45*\i,-.65){\i};
}
\draw[dsa arrow] (n2.north) to[bend left=30] (n4.north);
\draw[dsa arrow] (n3.north) to[bend left=20] (n4.north);
\end{tikzpicture}
~~~


We can also fill the answers in an order that guarantees the smaller states are ready first. This is called tabulation or bottom-up DP.

| Remaining steps $i$ | 0 | 1 | 2 | 3 | 4 | 5 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| `ways[i]` | 1 | 1 | 2 | 3 | 5 | 8 |

~~~pseudocode
dp[0] ← 1
IF n ≥ 1
    dp[1] ← 1
FOR i FROM 2 TO n
    dp[i] ← dp[i-1]+dp[i-2]
RETURN dp[n]
~~~

There are no suspended calls. Every table entry refers only to earlier entries. If we need only the final count, retain the last two numbers instead of the entire table: the next answer never reads older values. This gives constant working storage under fixed-size arithmetic.

## D. Designing states and transitions

A state records the information needed to determine a subproblem's answer.

In financial mathematics the current balance is sufficient to calculate the next balance if the interest rate and payment are fixed. We do not need the entire history of deposits to determine the next state. That is a good model for choosing a dynamic programming state: keep every part of the past that can affect future choices, but discard details that cannot affect the answer.

If two partial solutions have the same remaining capacity and the same set of items still available, their future options are identical. We can keep the best result for that state instead of preserving every different history that reached it. Choosing a state that forgets an important constraint, however, would merge questions with different answers.


Before choosing loops or recursion, write a sentence describing exactly what one table entry means. Then identify the possible last or first decisions and express the answer using smaller states. A transition is the rule that combines those earlier answers.

For minimum coin change, `dp[x]` is the minimum number of coins needed to make amount $x$. To make $x$ using a final coin of value $c$, the remaining amount is $x-c$. Try each valid coin and choose the smallest answer plus one. `dp[0]=0`; impossible states have infinity. All coins must be positive so the remaining amount is smaller.

For coins 1,3,4 and target 6, greedy chooses 4,1,1. DP finds 3,3. The table records the best result for each amount rather than committing to the largest coin.

~~~pseudocode
dp ← W+1 entries of INFINITY
dp[0] ← 0
FOR x FROM 1 TO W
    FOR EACH c IN coins
        IF c ≤ x
            dp[x] ← MIN(dp[x],dp[x-c]+1)
RETURN dp[W]
~~~

If there are $c$ coin denominations, time is $O(Wc)$ and auxiliary space is $O(W)$. This is polynomial in the numerical amount, not necessarily its number of binary digits.

## E. The 0/1 knapsack problem

The 0/1 knapsack problem selects whole items within a capacity limit.

A linear programming problem may allow a continuous quantity of a resource. Here the choices are binary: take an item or leave it. Imagine preparing a school event with a spending limit. Each indivisible purchase has a cost and a benefit. Spending a given amount on one purchase leaves a smaller budget for the earlier purchases. We cannot safely replace an exact choice with a fraction.

Let $V(i,c)$ be the best benefit from the first $i$ purchases with budget $c$. Compare two cases. If we do not purchase item $i$, the budget is unchanged and the best result is $V(i-1,c)$. If we do purchase it, subtract its cost $w_i$ from the budget and add its benefit $v_i$ to the best result obtainable with the remaining budget. The two choices exhaust the possibilities, so the larger result must be the best one. This is how the transition formula arises from the constraints, rather than appearing as a rule to memorise.

~~~tikz The two cases for one knapsack state lead to smaller item sets
\begin{tikzpicture}
\node[dsa cell,dsa highlight,minimum width=2cm] (a) at (0,0){$V(i,c)$};
\node[dsa cell,minimum width=2.7cm] (b) at (-2.1,-1.5){$V(i-1,c)$};
\node[dsa cell,minimum width=3.3cm] (d) at (2.2,-1.5){$v_i+V(i-1,c-w_i)$};
\draw[dsa arrow] (a)--node[above left,font=\small]{skip}(b);
\draw[dsa arrow] (a)--node[above right,font=\small]{take if it fits}(d);
\node[font=\small] at (0,-2.3){Choose the larger feasible value};
\end{tikzpicture}
~~~


Recall [fractional knapsack](/DSA-Guide/Greedy-Algorithms/). When items cannot be split, greedy value-per-weight is not guaranteed to work.

Let `dp[i][c]` mean the best value obtainable using only the first $i$ items and capacity at most $c$. We have two possibilities for item $i$: leave it out (keep `dp[i-1][c]`), or take it if its weight $w$ fits (add its value $v$ to `dp[i-1][c-w]`). Both choices look at the previous row, so the same item cannot be used again.

~~~pseudocode
dp[0][c] ← 0 for every c
FOR i FROM 1 TO n
    FOR c FROM 0 TO W
        dp[i][c] ← dp[i-1][c]
        IF weight[i] ≤ c
            dp[i][c] ← MAX(dp[i][c],value[i]+dp[i-1][c-weight[i]])
RETURN dp[n][W]
~~~

For items (weight,value) = (2,3), (3,4), (4,5) and capacity 5:

| Items available | 0 | 1 | 2 | 3 | 4 | 5 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| `None` | 0 | 0 | 0 | 0 | 0 | 0 |
| First | 0 | 0 | 3 | 3 | 3 | 3 |
| First two | 0 | 0 | 3 | 4 | 4 | 7 |
| All three | 0 | 0 | 3 | 4 | 5 | 7 |

At capacity 5 in the second row, taking the second item leaves capacity 2 for the first, giving $4+3=7$. The third item leaves capacity 1, giving only 5. Leaving it out preserves 7. The optimal value is 7.

The table contains ($n+1$)($W+1$) entries, each doing constant work. Time and space are $O(nW)$ for positive $n$,$W$. This is called pseudo-polynomial: a large capacity can make the table enormous even if $W$ takes only a few digits to write.

We can reuse one row of $W+1$ entries, processing capacities from $W$ down to $w$. At that moment `dp[c-w]` still belongs to the previous item set. If we process upwards, `dp[c-w]` may already include the current item and we can accidentally take it twice. For reconstruction of chosen items keep the full table and trace decisions backwards. The compact implementation returns the value only.

~~~context
{"title":"Text comparison","paragraphs":["Text editors and version-control tools often compare two versions of a document to identify changed lines. One classic approach computes a longest common subsequence, preserving the order of matching lines even when other lines have been inserted or removed.","Python's difflib provides sequence-comparison tools; its SequenceMatcher uses a different matching strategy. DP is useful when we specifically need an optimal longest common subsequence."],"reference":{"label":"Python difflib documentation","url":"https://docs.python.org/3/library/difflib.html"}}
~~~

Try [VisuAlgo recursion and memoisation](https://visualgo.net/en/recursion) or [University of San Francisco dynamic programming](https://www.cs.usfca.edu/~galles/visualization/DPChange.html).

## F. Implementations

The staircase functions use small nonnegative $n$ (up to 91 for signed 64-bit counts). Coin denominations and weights are positive integers, values nonnegative, capacities nonnegative. Coin change returns -1 when impossible.

### C++17
~~~cpp
#include <bits/stdc++.h>
using namespace std;

// Memoise each staircase count after computing it.
long long ways(int n, vector<long long>& memo) {
    if (n <= 1) {
        return 1;
    }
    if (memo[n] == -1) {
        memo[n] = ways(n - 1, memo) + ways(n - 2, memo);
    }
    return memo[n];
}

long long top_down(int n) {
    vector<long long> memo(n + 1, -1);
    return ways(n, memo);
}

// Keep only the two preceding staircase counts.
long long bottom_up(int n) {
    long long previous = 1;
    long long current = 1;
    for (int i = 2; i <= n; i++) {
        long long next = previous + current;
        previous = current;
        current = next;
    }
    return current;
}

// Extend smaller attainable amounts with one more coin.
int coins(const vector<int>& denominations, int amount) {
    vector<int> min_coins(amount + 1, amount + 1);
    min_coins[0] = 0;
    for (int subtotal = 1; subtotal <= amount; ++subtotal) {
        for (int coin : denominations) {
            if (coin <= subtotal) {
                min_coins[subtotal] = min(min_coins[subtotal], min_coins[subtotal - coin] + 1);
            }
        }
    }
    if (min_coins[amount] > amount) {
        return -1;
    }
    return min_coins[amount];
}

// Compare taking the item with leaving it behind.
int knapsack_table(const vector<int>& weights, const vector<int>& values, int capacity) {
    int n = weights.size();
    vector<vector<int>> best_value(n + 1, vector<int>(capacity + 1));
    for (int i = 1; i <= n; ++i) {
        for (int capacity_limit = 0; capacity_limit <= capacity; ++capacity_limit) {
            best_value[i][capacity_limit] = best_value[i - 1][capacity_limit];
            if (weights[i - 1] <= capacity_limit) {
                int take_item = values[i - 1] + best_value[i - 1][capacity_limit - weights[i - 1]];
                best_value[i][capacity_limit] = max(best_value[i][capacity_limit], take_item);
            }
        }
    }
    return best_value[n][capacity];
}

// Scan capacities backwards to avoid reusing an item.
int knapsack(const vector<int>& weights, const vector<int>& values, int capacity) {
    vector<int> best_value(capacity + 1);
    for (int i = 0; i < int(weights.size()); ++i) {
        for (int capacity_limit = capacity; capacity_limit >= weights[i]; --capacity_limit) {
            int take_item = values[i] + best_value[capacity_limit - weights[i]];
            best_value[capacity_limit] = max(best_value[capacity_limit], take_item);
        }
    }
    return best_value[capacity];
}
~~~

~~~cpp-test
int main() {
    for (int n = 0; n <= 30; ++n) {
        assert(top_down(n) == bottom_up(n));
    }
    assert(bottom_up(5) == 8);
    assert(coins({1, 3, 4}, 6) == 2 && coins({2}, 3) == -1 && coins({}, 0) == 0);
    assert(knapsack({2, 3, 4}, {3, 4, 5}, 5) == 7);
    assert(knapsack_table({2, 3, 4}, {3, 4, 5}, 5) == 7);
    assert(knapsack({10, 20, 30}, {60, 100, 120}, 50) == 220);
    assert(knapsack({2}, {3}, 4) == 3);
}
~~~

### Python
~~~python
# Memoise each staircase count after computing it.
def top_down(n):
    memo = [None] * (n + 1)
    return ways(n, memo)


def ways(n, memo):
    if n <= 1:
        return 1
    if memo[n] is None:
        memo[n] = ways(n - 1, memo) + ways(n - 2, memo)
    return memo[n]


# Keep only the two preceding staircase counts.
def bottom_up(n):
    previous = 1
    current = 1
    for i in range(2, n + 1):
        next_count = previous + current
        previous = current
        current = next_count
    return current


# Extend smaller attainable amounts with one more coin.
def coins(denominations, amount):
    min_coins = [amount + 1] * (amount + 1)
    min_coins[0] = 0
    for subtotal in range(1, amount + 1):
        for coin in denominations:
            if coin <= subtotal:
                min_coins[subtotal] = min(min_coins[subtotal], min_coins[subtotal - coin] + 1)
    if min_coins[amount] > amount:
        return -1
    return min_coins[amount]


# Compare taking the item with leaving it behind.
def knapsack_table(weights, values, capacity):
    best_value = []
    for i in range(len(weights) + 1):
        best_value.append([0] * (capacity + 1))
    for i in range(1, len(weights) + 1):
        weight = weights[i - 1]
        value = values[i - 1]
        for capacity_limit in range(capacity + 1):
            best_value[i][capacity_limit] = best_value[i - 1][capacity_limit]
            if weight <= capacity_limit:
                take_item = value + best_value[i - 1][capacity_limit - weight]
                best_value[i][capacity_limit] = max(best_value[i][capacity_limit], take_item)
    return best_value[-1][capacity]


# Scan capacities backwards to avoid reusing an item.
def knapsack(weights, values, capacity):
    best_value = [0] * (capacity + 1)
    for i in range(len(weights)):
        weight = weights[i]
        value = values[i]
        for capacity_limit in range(capacity, weight - 1, -1):
            take_item = value + best_value[capacity_limit - weight]
            best_value[capacity_limit] = max(best_value[capacity_limit], take_item)
    return best_value[capacity]
~~~

~~~python-test
for n in range(31):
    assert top_down(n) == bottom_up(n)
assert bottom_up(5) == 8
assert coins([1, 3, 4], 6) == 2 and coins([2], 3) == -1 and coins([], 0) == 0
assert knapsack([2, 3, 4], [3, 4, 5], 5) == 7
assert knapsack_table([2, 3, 4], [3, 4, 5], 5) == 7
assert knapsack([10, 20, 30], [60, 100, 120], 50) == 220
assert knapsack([2], [3], 4) == 3
~~~


