---
title: Dynamic programming worked problems
order: 90
---

Dynamic programming can count solutions, maximise values or test feasibility.

Think of a recurrence table with an exact meaning for every entry. For stairs the entry is a count of ways. For nonadjacent selection it is a maximum value. For equal-sum partition it is a yes/no answer. The arithmetic changes, but the reasoning is the same: split the possibilities into cases, express each using previously solved states, and combine them using addition, maximum or logical OR as appropriate.

## A. 70. Climbing Stairs

[LeetCode 70 — Easy](https://leetcode.com/problems/climbing-stairs/)

Count the ways to climb $n$ stairs by taking one or two steps.

::: solution Solution
Start with four stairs remaining. We can take one step (three remain) or two steps (two remain). A brute-force recursive solution counts both choices until there are zero stairs left. If there is one stair left, only a one-step move is possible.

~~~tikz Recursive counts for four remaining stairs; repeated two-stair subproblems are marked.
\begin{tikzpicture}
\node[dsa node] (a) at (0,0) {4};
\node[dsa node] (b) at (-1.6,-1) {3};
\node[dsa node,dsa highlight] (c) at (1.6,-1) {2};
\node[dsa node,dsa highlight] (d) at (-2.5,-2) {2};
\node[dsa node] (e) at (-.7,-2) {1};
\draw[dsa edge] (a)--(b); \draw[dsa edge] (a)--(c);
\draw[dsa edge] (b)--(d); \draw[dsa edge] (b)--(e);
\end{tikzpicture}
~~~

The two highlighted calls ask the same question. A memoised recursive solution stores the answer for each remaining stair count after computing it once. There are only $n+1$ distinct states.

Instead of starting at the top of the decision tree, compute the smaller states first. Let $D[i]$ be the number of ways to reach step $i$. The last move came from $i-1$ or $i-2$, so $D[i]=D[i-1]+D[i-2]$. Set $D[0]=D[1]=1$: there is one empty sequence and one way to climb a single stair.

| Step $i$ | From one step earlier | From two steps earlier | $D[i]$ |
| ---: | ---: | ---: | ---: |
| 0 | — | — | 1 |
| 1 | 1 | — | 1 |
| 2 | 1 | 1 | 2 |
| 3 | 2 | 1 | 3 |
| 4 | 3 | 2 | 5 |

The full table takes $O(n)$ time and space. Each new value needs only the previous two, so the final implementation saves space by retaining those two counts.

~~~pseudocode
a ← 1; b ← 1
FOR i FROM 2 TO n
    (a,b) ← (b,a+b)
RETURN b
~~~

$O(n)$ time and $O(1)$ working space for fixed-size counts.

C++17

~~~cpp
#include <bits/stdc++.h>
using namespace std;

// Keep only the two preceding staircase counts.
class Solution {
public:
    int climbStairs(int n) {
        int older = 1;
        int previous = 1;
        for (int i = 2; i <= n; i++) {
            int current = older + previous;
            older = previous;
            previous = current;
        }
        return previous;
    }
};
~~~

Python

~~~python
# Keep only the two preceding staircase counts.
class Solution:
    def climbStairs(self, n):
        older = 1
        previous = 1
        for i in range(2, n + 1):
            current = older + previous
            older = previous
            previous = current
        return previous
~~~
:::

## B. 198. House Robber

[LeetCode 198 — Medium](https://leetcode.com/problems/house-robber/)

Maximise the sum of selected values without selecting neighbouring positions.

::: solution Solution
At the first house we have two choices: rob it and skip the next house, or skip it and consider the next house. A brute-force recursive search explores both choices. Different sequences of decisions can reach the same remaining suffix, so memoising the best result for each suffix avoids recalculating it.

For tabulation, work with prefixes instead. Let $D[i]$ be the greatest amount obtainable from the first $i$ houses. If we skip house $i$, we retain $D[i-1]$. If we take it, its neighbour cannot be selected, so add its value to $D[i-2]$. We choose whichever result is larger. The empty prefix has value zero; for a single house the best is its value.

| House value | Skip (previous best) | Take (best two positions back + value) | Best |
| ---: | ---: | ---: | ---: |
| 2 | 0 | $0 + 2 = 2$ | 2 |
| 7 | 2 | $0 + 7 = 7$ | 7 |
| 9 | 7 | $2 + 9 = 11$ | 11 |
| 3 | 11 | $7 + 3 = 10$ | 11 |
| 1 | 11 | $11 + 1 = 12$ | 12 |

The best total is 12, from choosing 2, 9 and 1. The table took linear time and storage. As with stairs, the next row depends only on two preceding answers. Keep those answers instead of the entire table.

~~~pseudocode
older ← 0; previous ← 0
FOR x IN a
    current ← MAX(previous,older+x)
    older ← previous; previous ← current
RETURN previous
~~~

$O(n)$ time, $O(1)$ working space.

C++17

~~~cpp
#include <bits/stdc++.h>
using namespace std;

// Choose between skipping and taking the current house.
class Solution {
public:
    int rob(vector<int>& values) {
        int older = 0;
        int previous = 0;
        for (int value : values) {
            int skip = previous;
            int take = older + value;
            int current = max(skip, take);
            older = previous;
            previous = current;
        }
        return previous;
    }
};
~~~

Python

~~~python
# Choose between skipping and taking the current house.
class Solution:
    def rob(self, values):
        older = 0
        previous = 0
        for value in values:
            skip = previous
            take = older + value
            current = max(skip, take)
            older = previous
            previous = current
        return previous
~~~
:::

## C. 416. Partition Equal Subset Sum

[LeetCode 416 — Medium](https://leetcode.com/problems/partition-equal-subset-sum/)

Decide whether positive integers can be split into two subsets with equal sums.

::: solution Solution
If the total is odd, equal halves are impossible. Otherwise the target $W$ is half the total. A brute-force search considers taking or skipping each number. The same question (can the remaining items reach a particular sum?) occurs along many decision paths. Memoisation stores an answer for each pair of item index and remaining sum.

For tabulation, let $D[i][c]$ mean that some subset of the first $i$ numbers has sum $c$. Start with $D[0][0]$ true and all other entries false. For a new value $x$, either leave it out (keep the previous row's answer at $c$) or take it (use the previous row's answer at $c-x$, if $c\geq x$). For [1,5,11,5], the target is 11. Instead of printing every false entry, list the sums that are true in each row.

| Items processed | Reachable sums up to 11 |
| --- | --- |
| None | 0 |
| 1 | 0, 1 |
| 1, 5 | 0, 1, 5, 6 |
| 1, 5, 11 | 0, 1, 5, 6, 11 |
| 1, 5, 11, 5 | 0, 1, 5, 6, 10, 11 |

The final row contains 11, so an equal partition exists. The table requires $O(nW)$ time and storage. Since each row reads only the preceding row, we can reuse one array of $W+1$ booleans.

Why iterate backwards? Consider the case where the only value is 3 and the target is 6. Start with only sum 0 reachable. If we scan forwards, we first mark 3 reachable, then incorrectly use that newly marked 3 to reach 6 with the same item. Scanning from 6 down to 3 checks 6 before 3 has changed. The source entry still represents the previous row. This enforces the rule that every item is used at most once.

~~~pseudocode
IF total is odd RETURN false
W ← total/2
possible ← W+1 false values
possible[0] ← true
FOR x IN a
    FOR c FROM W DOWN TO x
        possible[c] ← possible[c] OR possible[c-x]
RETURN possible[W]
~~~

$O(nW)$ time and $O(W)$ working space, pseudo-polynomial in the target sum.

C++17

~~~cpp
#include <bits/stdc++.h>
using namespace std;

// Scan capacities backwards so each number is used once.
class Solution {
public:
    bool canPartition(vector<int>& values) {
        int sum = 0;
        for (int value : values) {
            sum += value;
        }
        if (sum % 2 != 0) {
            return false;
        }
        int target = sum / 2;
        vector<bool> reachable(target + 1, false);
        reachable[0] = true;
        for (int value : values) {
            for (int capacity = target; capacity >= value; capacity--) {
                if (reachable[capacity - value]) {
                    reachable[capacity] = true;
                }
            }
        }
        return reachable[target];
    }
};
~~~

Python

~~~python
# Scan capacities backwards so each number is used once.
class Solution:
    def canPartition(self, values):
        total = 0
        for value in values:
            total += value
        if total % 2 != 0:
            return False
        target = total // 2
        reachable = [False] * (target + 1)
        reachable[0] = True
        for value in values:
            for capacity in range(target, value - 1, -1):
                if reachable[capacity - value]:
                    reachable[capacity] = True
        return reachable[target]
~~~
:::
