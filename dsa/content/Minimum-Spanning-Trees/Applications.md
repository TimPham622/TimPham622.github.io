---
title: Connectivity and spanning-tree worked problems
order: 90
---

These problems use connectivity and minimum-cost connections.

These problems use the mathematical idea of connected groups in different ways. Counting provinces asks how many separate groups remain. A redundant connection joins vertices already linked by another route, creating a cycle. Connecting points adds an objective function: minimise the sum of selected edge lengths. Once we distinguish membership in a connected component from the cost of connecting components, the reason for choosing union-find or Prim becomes clearer.

## A. 547. Number of Provinces

[LeetCode 547 — Medium](https://leetcode.com/problems/number-of-provinces/)

Count the connected components described by a symmetric adjacency matrix.

::: solution Solution
Initially every city is its own province. For each connection above the diagonal, join the two groups. A successful union reduces the group count by one; an edge within an existing group does not. We do not need to join the reverse edge again. For three cities where only the first two connect, the answer is two.

~~~pseudocode
dsu ← V separate groups
FOR i FROM 0 TO V-1
    FOR j FROM i+1 TO V-1
        IF M[i][j]=1
            dsu.UNION(i,j)
RETURN number of groups
~~~

$O(V^2 \alpha (V))$ time as written, $O(V)$ extra space; scanning the matrix dominates in ordinary use.

C++17

~~~cpp
#include <bits/stdc++.h>
using namespace std;

// Join connected cities and count remaining components.
class Solution {
    // Compress the path to the component representative.
    int find(vector<int>& p, int x) {
        if (p[x] != x) {
            p[x] = find(p, p[x]);
        }
        return p[x];
    }

public:
    int findCircleNum(vector<vector<int>>& a) {
        int n = a.size();
        int count = n;
        vector<int> p(n), s(n, 1);
        for (int i = 0; i < n; i++) {
            p[i] = i;
        }
        for (int i = 0; i < n; ++i) {
            for (int j = i + 1; j < n; ++j) {
                if (a[i][j]) {
                    int x = find(p, i);
                    int y = find(p, j);
                    if (x == y) {
                        continue;
                    }
                    if (s[x] < s[y]) {
                        swap(x, y);
                    }
                    p[y] = x;
                    s[x] += s[y];
                    --count;
                }
            }
        }
        return count;
    }
};
~~~

Python

~~~python
# Join connected cities and count remaining components.
class Solution:
    def findCircleNum(self, a):
        n = len(a)
        p = list(range(n))
        s = [1] * n
        count = n

        # Compress the path to the component representative.
        def find(x):
            if p[x] != x:
                p[x] = find(p[x])
            return p[x]

        for i in range(n):
            for j in range(i + 1, n):
                if not a[i][j]:
                    continue
                x, y = find(i), find(j)
                if x == y:
                    continue
                if s[x] < s[y]:
                    x, y = y, x
                p[y] = x
                s[x] += s[y]
                count -= 1
        return count
~~~
:::

## B. 684. Redundant Connection

[LeetCode 684 — Medium](https://leetcode.com/problems/redundant-connection/)

A tree received one extra undirected edge. Find the edge that can be removed, choosing the last such edge in input order.

::: solution Solution
Scan edges in input order using union-find. An edge whose endpoints already share a representative closes a cycle. In a tree plus one edge there is only one cycle, and the first failed union is the last edge of that cycle in input order. For `[1,2]`, `[1,3]`, `[2,3]`, the third edge closes the cycle.

~~~pseudocode
dsu ← separate groups
FOR edge (u,v) IN input
    IF NOT dsu.UNION(u,v)
        RETURN edge
~~~

$O(n \alpha (n))$ amortised time and $O(n)$ working storage.

C++17

~~~cpp
#include <bits/stdc++.h>
using namespace std;

// The first edge within one component closes a cycle.
class Solution {
    // Compress the path to the component representative.
    int find(vector<int>& p, int x) {
        if (p[x] != x) {
            p[x] = find(p, p[x]);
        }
        return p[x];
    }

public:
    vector<int> findRedundantConnection(vector<vector<int>>& e) {
        vector<int> p(e.size() + 1), s(p.size(), 1);
        for (int i = 0; i < p.size(); i++) {
            p[i] = i;
        }
        for (const vector<int>& edge : e) {
            int u = find(p, edge[0]);
            int v = find(p, edge[1]);
            if (u == v) {
                return edge;
            }
            if (s[u] < s[v]) {
                swap(u, v);
            }
            p[v] = u;
            s[u] += s[v];
        }
        return {};
    }
};
~~~

Python

~~~python
# The first edge within one component closes a cycle.
class Solution:
    def findRedundantConnection(self, e):
        p = list(range(len(e) + 1))
        s = [1] * len(p)

        # Compress the path to the component representative.
        def find(x):
            if p[x] != x:
                p[x] = find(p[x])
            return p[x]

        for a, b in e:
            u, v = find(a), find(b)
            if u == v:
                return [a, b]
            if s[u] < s[v]:
                u, v = v, u
            p[v] = u
            s[u] += s[v]
~~~
:::

## C. 1584. Min Cost to Connect All Points

[LeetCode 1584 — Medium](https://leetcode.com/problems/min-cost-to-connect-all-points/)

Connect all points at minimum total cost, where any pair may be joined at its Manhattan distance.

::: solution Solution
This is a complete weighted graph: every pair of points has a possible edge. Building every edge explicitly costs quadratic storage. Instead use dense Prim. For each unchosen point keep the cheapest single edge from the chosen set. Select the smallest such value, add it to the total, then update every other point with the distance from the newly chosen point. This avoids materialising the edge list.

~~~pseudocode
best ← infinity except best[0]=0
seen ← V false values
total ← 0
REPEAT V TIMES
    u ← unseen vertex with smallest best[u]
    seen[u] ← true; total ← total+best[u]
    FOR each unseen v
        best[v] ← MIN(best[v],MANHATTAN(u,v))
RETURN total
~~~

$O(V^2)$ time and $O(V)$ auxiliary space. For a dense complete graph this avoids the cost of sorting all edges.

C++17

~~~cpp
#include <bits/stdc++.h>
using namespace std;

// Repeatedly connect the cheapest remaining point.
class Solution {
public:
    int minCostConnectPoints(vector<vector<int>>& p) {
        int n = p.size();
        if (!n) {
            return 0;
        }
        vector<int> d(n, 1000000000);
        vector<bool> seen(n);
        d[0] = 0;
        int total = 0;
        for (int k = 0; k < n; ++k) {
            int u = -1;
            for (int v = 0; v < n; ++v) {
                if (!seen[v] && (u < 0 || d[v] < d[u])) {
                    u = v;
                }
            }
            seen[u] = true;
            total += d[u];
            for (int v = 0; v < n; ++v) {
                if (!seen[v]) {
                    d[v] = min(d[v], abs(p[u][0] - p[v][0]) + abs(p[u][1] - p[v][1]));
                }
            }
        }
        return total;
    }
};
~~~

Python

~~~python
# Repeatedly connect the cheapest remaining point.
class Solution:
    def minCostConnectPoints(self, p):
        n = len(p)
        if not n:
            return 0
        d = [float("inf")] * n
        d[0] = 0
        seen = [False] * n
        total = 0
        for _ in range(n):
            u = -1
            for v in range(n):
                if not seen[v] and (u == -1 or d[v] < d[u]):
                    u = v
            seen[u] = True
            total += d[u]
            for v in range(n):
                if not seen[v]:
                    d[v] = min(d[v], abs(p[u][0] - p[v][0]) + abs(p[u][1] - p[v][1]))
        return total
~~~
:::
