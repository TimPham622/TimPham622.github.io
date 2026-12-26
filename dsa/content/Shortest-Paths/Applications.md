---
title: Shortest-path worked problems
order: 90
---

Shortest-path problems differ in how they measure or constrain route costs.

Each problem changes what a route's cost means. In an ordinary network it is the sum of travel times. A flight limit adds a constraint on the number of edges, so a new state must retain that count. A maximum-effort path instead measures the largest single step. Before choosing Dijkstra or Bellman–Ford, write down how the cost of an extended route is calculated. That is the network version of choosing the correct objective function in an optimisation problem.

## A. 743. Network Delay Time

[LeetCode 743 — Medium](https://leetcode.com/problems/network-delay-time/)

Find how long a signal takes to reach every node in a directed network, or return `-1` if any node cannot be reached.

::: solution Solution
Each edge has a nonnegative delay. Find the earliest arrival time at every vertex using Dijkstra, then take the maximum of these times. The maximum matters because the last receiver determines when everyone has received the signal. If a vertex still has infinite distance, it is unreachable. With links $1\to 2$ cost 2, $2\to 3$ cost 1, and $1\to 3$ cost 5, node 3 receives the signal after 3 rather than 5.

~~~pseudocode
BUILD weighted adj
d ← DIJKSTRA(adj,start)
IF any vertex has infinite distance
    RETURN -1
RETURN maximum distance
~~~

$O((V+E) \log(E+2))$ time and $O(V+E)$ storage, including adjacency and the lazy heap.

C++17

~~~cpp
#include <bits/stdc++.h>
using namespace std;

// Relax shorter paths in increasing distance order.
class Solution {
public:
    int networkDelayTime(vector<vector<int>>& times, int n, int k) {
        vector<vector<pair<int, int>>> g(n + 1);
        for (const vector<int>& edge : times) {
            g[edge[0]].push_back({edge[1], edge[2]});
        }
        const int INF = 1000000000;
        vector<int> d(n + 1, INF);
        d[k] = 0;
        priority_queue<pair<int, int>, vector<pair<int, int>>, greater<pair<int, int>>> q;
        q.push({0, k});
        while (!q.empty()) {
            pair<int, int> entry = q.top();
            q.pop();
            int distance = entry.first;
            int u = entry.second;
            if (distance != d[u]) {
                continue;
            }
            for (const pair<int, int>& edge : g[u]) {
                int v = edge.first;
                int weight = edge.second;
                if (distance + weight < d[v]) {
                    d[v] = distance + weight;
                    q.push({d[v], v});
                }
            }
        }
        int answer = *max_element(d.begin() + 1, d.end());
        return answer == INF ? -1 : answer;
    }
};
~~~

Python

~~~python
import heapq


# Relax shorter paths in increasing distance order.
class Solution:
    def networkDelayTime(self, times, n, k):
        g = []
        for i in range(n + 1):
            g.append([])
        for u, v, w in times:
            g[u].append((v, w))
        d = [float("inf")] * (n + 1)
        d[k] = 0
        q = [(0, k)]
        while q:
            du, u = heapq.heappop(q)
            if du != d[u]:
                continue
            for v, w in g[u]:
                if du + w < d[v]:
                    d[v] = du + w
                    heapq.heappush(q, (d[v], v))
        answer = max(d[1:])
        if answer == float("inf"):
            return -1
        return answer
~~~
:::

## B. 787. Cheapest Flights Within K Stops

[LeetCode 787 — Medium](https://leetcode.com/problems/cheapest-flights-within-k-stops/)

Find the minimum cost from a source to a destination with at most $k$ intermediate stops.

::: solution Solution
At most $k$ stops means at most $k+1$ flights. Adapt Bellman–Ford: each pass must read only distances from the preceding pass. If we update in place, a single pass could use several flights and break the limit. For flights $A\to B$ cost 1, $B\to C$ cost 1 and $A\to C$ cost 5, zero stops allows only the direct cost 5. One stop allows the cost 2 route.

~~~pseudocode
d ← infinity except d[source]=0
REPEAT k+1 TIMES
    next ← copy of d
    FOR (u,v,w) IN edges
        next[v] ← MIN(next[v],d[u]+w)
    d ← next
RETURN d[target] or -1
~~~

$O((k+1)(V+E))$ time, $O(V)$ auxiliary space. The copy preserves the number-of-flights restriction.

C++17

~~~cpp
#include <bits/stdc++.h>
using namespace std;

// Use separate distance layers to enforce the flight limit.
class Solution {
public:
    int findCheapestPrice(int n, vector<vector<int>>& f, int s, int t, int k) {
        const int INF = 1000000000;
        vector<int> d(n, INF);
        d[s] = 0;
        for (int i = 0; i <= k; ++i) {
            vector<int> next = d;
            for (const vector<int>& flight : f) {
                int u = flight[0];
                int v = flight[1];
                int price = flight[2];
                if (d[u] != INF) {
                    next[v] = min(next[v], d[u] + price);
                }
            }
            d.swap(next);
        }
        return d[t] == INF ? -1 : d[t];
    }
};
~~~

Python

~~~python
# Use separate distance layers to enforce the flight limit.
class Solution:
    def findCheapestPrice(self, n, f, s, t, k):
        d = [float("inf")] * n
        d[s] = 0
        for _ in range(k + 1):
            next_d = d.copy()
            for u, v, price in f:
                next_d[v] = min(next_d[v], d[u] + price)
            d = next_d
        if d[t] == float("inf"):
            return -1
        return d[t]
~~~
:::

## C. 1631. Path With Minimum Effort

[LeetCode 1631 — Medium](https://leetcode.com/problems/path-with-minimum-effort/)

Find a grid path minimising the largest absolute height difference along any step.

::: solution Solution
The cost of a route is now its largest individual step, rather than the sum. Extending a route cannot reduce that largest value. Dijkstra's minimum-first reasoning still works with candidate=`max(current effort, edge difference)`. A route with step differences 2,3,1 has effort 3. A direct step of difference 5 is worse even though it uses fewer moves.

~~~pseudocode
effort[start] ← 0
pq ← (0,start)
WHILE pq not empty
    (d,u) ← POP_MIN
    IF d is stale CONTINUE
    IF u is goal RETURN d
    FOR each adjacent v
        candidate ← MAX(d,ABS(height[u]-height[v]))
        IF candidate < effort[v]
            effort[v] ← candidate
            PUSH (candidate,v)
~~~

There are $O(RC)$ grid vertices and edges. Time $O(RC \log(RC+1))$, working space $O(RC)$.

C++17

~~~cpp
#include <bits/stdc++.h>
using namespace std;

// Minimise the largest edge effort along the path.
class Solution {
public:
    int minimumEffortPath(vector<vector<int>>& h) {
        int R = h.size();
        int C = h[0].size();
        vector<vector<int>> d(R, vector<int>(C, 1000000000));
        d[0][0] = 0;
        using T = tuple<int, int, int>;
        priority_queue<T, vector<T>, greater<T>> q;
        q.push({0, 0, 0});
        int dr[] = {1, -1, 0, 0}, dc[] = {0, 0, 1, -1};
        while (!q.empty()) {
            auto [cost, r, c] = q.top();
            q.pop();
            if (cost != d[r][c]) {
                continue;
            }
            if (r == R - 1 && c == C - 1) {
                return cost;
            }
            for (int i = 0; i < 4; ++i) {
                int x = r + dr[i];
                int y = c + dc[i];
                if (x < 0 || x >= R || y < 0 || y >= C) {
                    continue;
                }
                int nd = max(cost, abs(h[x][y] - h[r][c]));
                if (nd < d[x][y]) {
                    d[x][y] = nd;
                    q.push({nd, x, y});
                }
            }
        }
        return -1;
    }
};
~~~

Python

~~~python
import heapq


# Minimise the largest edge effort along the path.
class Solution:
    def minimumEffortPath(self, h):
        R, C = len(h), len(h[0])
        d = []
        for row in range(R):
            d.append([float("inf")] * C)
        d[0][0] = 0
        q = [(0, 0, 0)]
        while q:
            cost, r, c = heapq.heappop(q)
            if cost != d[r][c]:
                continue
            if (r, c) == (R - 1, C - 1):
                return cost
            for x, y in [(r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)]:
                if 0 <= x < R and 0 <= y < C:
                    nd = max(cost, abs(h[x][y] - h[r][c]))
                    if nd < d[x][y]:
                        d[x][y] = nd
                        heapq.heappush(q, (nd, x, y))
~~~
:::
