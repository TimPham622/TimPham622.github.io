---
title: Shortest paths
group: Algorithms
order: 25
---

Shortest-path algorithms find routes with minimum cost.


Imagine we're writing a navigation program and have several ways of reaching a destination. A route along two slow roads might take longer than a route along three fast ones. In this case, counting connections isn't enough. We need to add up the edge weights.

## A. Distances and relaxation

Relaxation improves a distance estimate using a newly considered route.

In a network, the route with the fewest connections need not have the lowest total cost. Imagine travelling by bus. A direct service might take longer than two shorter services. Adding travel times gives the cost of a complete route; the number of services alone cannot determine it.

Say we've found a route to a transfer point with cost $d(u)$, and the next service costs $w(u,v)$. Joining them gives us a candidate route. If $d(u)+w(u,v)$ is less than our current best estimate $d(v)$, we'll replace that estimate. We've arrived at relaxation just by comparing two possible costs.


Let `d[u]` be the smallest cost of any path to $u$ discovered so far. Initially `d[start] = 0` and all other distances are infinity. If we know a route to $u$ and an edge from $u$ to $v$ with cost $w$, we have found a candidate route to $v$ with cost $d[u]+w$.

If this is smaller than `d[v]`, replace `d[v]` and remember $u$ as the predecessor. This update is called relaxation. It is a shared idea in shortest-path algorithms.

~~~tikz Weighted directed graph A to B cost 5, A to C cost 2, C to B cost 1, B to D cost 3, C to D cost 8
\begin{tikzpicture}
\node[dsa node] (a) at (0,0) {A};
\node[dsa node] (b) at (2,1.3) {B};
\node[dsa node] (c) at (2,-1.3) {C};
\node[dsa node] (d) at (4,0) {D};
\draw[dsa arrow] (a)--node[above left]{5}(b);
\draw[dsa arrow] (a)--node[below left]{2}(c);
\draw[dsa arrow] (c)--node[right]{1}(b);
\draw[dsa arrow] (b)--node[above right]{3}(d);
\draw[dsa arrow] (c)--node[below right]{8}(d);
\end{tikzpicture}
~~~

A direct edge $A\to B$ costs 5. Through $C$ it costs $2+1=3$, so relaxation changes B's distance to 3. Through $B$ we can then reach $D$ with cost 6.

## B. Dijkstra's algorithm

Dijkstra's algorithm finds shortest paths with nonnegative edge weights.

Imagine a wave spreading through a transport network, where moving along each connection takes its nonnegative travel time. The first arrival at a location is the cheapest arrival. Once the next earliest arrival is chosen, continuing from a later arrival cannot go backwards in time and beat it. Dijkstra simulates this ordering with tentative distances and a priority queue. The wave is a model of accumulated cost, not physical distance.

~~~tikz Two routes reach the same destination at different accumulated times
\begin{tikzpicture}
\node[dsa node,dsa highlight] (a) at (0,0){A};
\node[dsa node] (b) at (2,1.2){B};
\node[dsa node] (c) at (4,0){C};
\draw[dsa arrow] (a)--node[above left]{2}(b);
\draw[dsa arrow] (b)--node[above right]{3}(c);
\draw[dsa arrow] (a)--node[below]{8}(c);
\node[font=\small] at (2,-1){Via B: $2+3<8$};
\end{tikzpicture}
~~~


If all weights are nonnegative, the cheapest currently unsettled vertex can be settled permanently. Every later route to it would have to pass through an unsettled vertex whose known cost is at least as large, and travelling further cannot reduce cost.

More precisely, imagine a shorter undiscovered route to the chosen vertex. Follow it from the start until it first enters an unsettled vertex. Its predecessor is already settled, so that edge has already been relaxed. The first unsettled vertex would have a tentative cost no greater than the supposedly shorter route. This contradicts choosing the minimum tentative cost.

Use the min-priority queue from [Heaps](/DSA-Guide/Heaps/). Store pairs (distance,vertex). A new shorter distance can be pushed without removing the old entry. On removal, compare the recorded distance with the current one; if they differ, ignore the outdated entry.

| Settled vertex | `d[A]` | `d[B]` | `d[C]` | `d[D]` |
| --- | ---: | ---: | ---: | ---: |
| Start | 0 | $\infty$ | $\infty$ | $\infty$ |
| A | 0 | 5 | 2 | $\infty$ |
| $C$ | 0 | 3 | 2 | 10 |
| $B$ | 0 | 3 | 2 | 6 |
| $D$ | 0 | 3 | 2 | 6 |

~~~pseudocode
d ← V entries of INFINITY
d[start] ← 0
pq ← MIN_HEAP containing (0,start)
WHILE pq not empty
    (cost,u) ← POP_MIN(pq)
    IF cost ≠ d[u]
        CONTINUE
    FOR EACH (v,w) IN adj[u]
        IF cost+w < d[v]
            d[v] ← cost+w
            parent[v] ← u
            PUSH (d[v],v) INTO pq
RETURN d,parent
~~~

Each settled vertex scans its edges once; each successful relaxation adds an entry. With a lazy heap there are at most $E+1$ insertions, so time is $O((V+E) \log(E+2))$ and working storage $O(V+E)$. For a simple graph the logarithm is also $O(\log(V+1))$. A dense matrix implementation that scans all vertices to choose the next minimum takes $O(V^2)$.

Zero-weight edges are fine. Negative weights break the argument. For example, $A\to B$ costs 2, $A\to C$ costs 5 and $C\to B$ costs -10. $B$ appears cheapest first but the later path costs -5. Do not settle $B$ using Dijkstra.

## C. Bellman–Ford

Bellman–Ford repeatedly relaxes edges and can handle negative weights.

Consider a balance that changes by additions and deductions along a sequence of transactions. A later deduction can make a route that looked expensive earlier end up cheaper. That is exactly what breaks the earliest-arrival reasoning when edges have negative weights. Instead of finalising a vertex permanently, Bellman–Ford repeatedly checks whether combining a known route with another edge improves the answer. The number of edges allowed in a route gives us a useful sequence of smaller questions.

If a closed sequence of changes has a negative total, repeating it reduces the cost each time. There can be no smallest finite cost for a route that can repeat that cycle and then reach the destination. This is the mathematical reason a reachable negative cycle needs special treatment.


When weights may be negative, use repeated relaxation over the entire edge list. After one pass, all paths of at most one edge have had a chance to improve distances. After $k$ passes, all paths of at most $k$ edges have had a chance. In-place updates may also discover longer paths early; that only helps.

If there is no reachable negative cycle, some shortest path to each reachable vertex is simple (does not repeat vertices): removing a cycle of nonnegative cost cannot make it worse. Such a path has at most $V-1$ edges.

~~~pseudocode
d ← V entries of INFINITY
d[start] ← 0
REPEAT V-1 TIMES
    changed ← false
    FOR EACH (u,v,w) IN edges
        IF d[u] is finite AND d[u]+w < d[v]
            d[v] ← d[u]+w
            changed ← true
    IF NOT changed
        BREAK
FOR EACH (u,v,w) IN edges
    IF d[u] is finite AND d[u]+w < d[v]
        RETURN REACHABLE_NEGATIVE_CYCLE
RETURN d
~~~

A negative cycle is a directed cycle whose weights sum to a negative value. If we can reach it, repeatedly following the cycle makes the cost smaller without limit. An improvement after $V-1$ passes shows that such a cycle is reachable. Vertices that cannot be reached from that cycle may still have finite shortest distances; this implementation reports the existence of a reachable negative cycle rather than classifying every vertex.

Time is $O(VE+V)$, working space $O(V)$. Bellman–Ford is slower than Dijkstra for ordinary nonnegative weights but supports negative edges and detects reachable negative cycles.

~~~context
{"title":"Network routes","paragraphs":["Routing software represents links and their costs before selecting a route. OSPF calculates a shortest-path tree from a network's link-state information using Dijkstra's algorithm.","A network cost is a value used to compare candidate routes. It need not be physical distance."],"reference":{"label":"RFC 2328: OSPF","url":"https://www.rfc-editor.org/rfc/rfc2328.html"},"image":"router","caption":"Ethernet connection ports on a home ADSL modem-router."}
~~~

Try [VisuAlgo single-source shortest paths](https://visualgo.net/en/sssp). NetworkX also provides [shortest-path functions](https://networkx.org/documentation/stable/reference/algorithms/shortest_paths.html).

## D. Implementations

The functions return distance arrays. Dijkstra also accepts an optional parent output in C++, and a separate path function in Python reconstructs a route using recorded parents. The example uses integer costs with sums safely below a chosen infinity sentinel in C++. Python uses mathematical infinity. Dijkstra requires nonnegative weights. Bellman–Ford returns no result when a reachable negative cycle exists.

### C++17
~~~cpp
#include <bits/stdc++.h>
using namespace std;

using ll = long long;
// Maintain the best known distance to each vertex.
const ll INF = 1LL << 60;

struct Edge {
    int from;
    int to;
    ll weight;
};

using Graph = vector<vector<pair<int, ll>>>;

// Expand the closest unsettled vertex first.
vector<ll> dijkstra(const Graph& g, int s, vector<int>* parent = nullptr) {
    vector<ll> d(g.size(), INF);
    if (parent) {
        parent->assign(g.size(), -1);
    }
    priority_queue<pair<ll, int>, vector<pair<ll, int>>, greater<pair<ll, int>>> q;
    d[s] = 0;
    q.push({0, s});
    while (!q.empty()) {
        pair<ll, int> entry = q.top();
        q.pop();
        ll distance = entry.first;
        int u = entry.second;
        if (distance != d[u]) {
            continue;
        }
        for (const pair<int, ll>& edge : g[u]) {
            int v = edge.first;
            ll weight = edge.second;
            ll candidate = distance + weight;
            if (candidate < d[v]) {
                d[v] = candidate;
                if (parent) {
                    (*parent)[v] = u;
                }
                q.push({d[v], v});
            }
        }
    }
    return d;
}

// Relax every edge repeatedly and check for negative cycles.
optional<vector<ll>> bellman(int n, const vector<Edge>& edges, int s) {
    vector<ll> d(n, INF);
    d[s] = 0;
    for (int k = 1; k < n; ++k) {
        bool changed = false;
        for (const Edge& edge : edges) {
            int u = edge.from;
            int v = edge.to;
            if (d[u] != INF && d[u] + edge.weight < d[v]) {
                d[v] = d[u] + edge.weight;
                changed = true;
            }
        }
        if (!changed) {
            break;
        }
    }
    for (const Edge& edge : edges) {
        int u = edge.from;
        int v = edge.to;
        if (d[u] != INF && d[u] + edge.weight < d[v]) {
            return nullopt;
        }
    }
    return d;
}
~~~

~~~cpp-test
int main() {
    vector<Edge> e{{0, 1, 5}, {0, 2, 2}, {2, 1, 1}, {1, 3, 3}, {2, 3, 8}};
    Graph g(5);
    for (const Edge& edge : e) {
        g[edge.from].push_back({edge.to, edge.weight});
    }
    vector<int> parent;
    vector<ll> d = dijkstra(g, 0, &parent);
    assert((d == vector<ll>{0, 3, 2, 6, INF}));
    assert(parent[3] == 1 && parent[1] == 2 && parent[2] == 0 && parent[4] == -1);
    assert(bellman(5, e, 0).value() == d);
    assert(bellman(3, {{0, 1, 2}, {0, 2, 5}, {2, 1, -10}}, 0).value()[1] == -5);
    assert(!bellman(3, {{0, 1, 1}, {1, 2, -2}, {2, 1, 0}}, 0));
    assert(bellman(3, {{1, 2, -2}, {2, 1, 0}}, 0).has_value());
}
~~~

### Python
~~~python
import heapq

# Maintain the best known distance to each vertex.
INF = float("inf")


# Expand the closest unsettled vertex first.
def dijkstra(g, s, parent=None):
    d = [INF] * len(g)
    d[s] = 0
    if parent is not None:
        parent[:] = [-1] * len(g)
    q = [(0, s)]
    while q:
        du, u = heapq.heappop(q)
        if du != d[u]:
            continue
        for v, w in g[u]:
            if du + w < d[v]:
                d[v] = du + w
                if parent is not None:
                    parent[v] = u
                heapq.heappush(q, (d[v], v))
    return d


# Follow predecessors backwards to reconstruct the path.
def route(parent, d, s, t):
    if d[t] == INF:
        return []
    path = [t]
    while path[-1] != s:
        path.append(parent[path[-1]])
    return path[::-1]


# Relax every edge repeatedly and check for negative cycles.
def bellman(n, edges, s):
    d = [INF] * n
    d[s] = 0
    for _ in range(n - 1):
        changed = False
        for u, v, w in edges:
            if d[u] != INF and d[u] + w < d[v]:
                d[v] = d[u] + w
                changed = True
        if not changed:
            break
    for u, v, w in edges:
        if d[u] != INF and d[u] + w < d[v]:
            return None
    return d
~~~

~~~python-test
e = [(0, 1, 5), (0, 2, 2), (2, 1, 1), (1, 3, 3), (2, 3, 8)]
g = []
for i in range(5):
    g.append([])
for u, v, w in e:
    g[u].append((v, w))
parent = []
d = dijkstra(g, 0, parent)
assert d == bellman(5, e, 0) == [0, 3, 2, 6, INF]
assert route(parent, d, 0, 3) == [0, 2, 1, 3] and route(parent, d, 0, 4) == []
assert bellman(3, [(0, 1, 2), (0, 2, 5), (2, 1, -10)], 0)[1] == -5
assert bellman(3, [(0, 1, 1), (1, 2, -2), (2, 1, 0)], 0) is None
assert bellman(3, [(1, 2, -2), (2, 1, 0)], 0) is not None
~~~


