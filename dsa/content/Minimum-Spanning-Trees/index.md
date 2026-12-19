---
title: Minimum spanning trees
group: Algorithms
order: 27
---

A minimum spanning tree connects every vertex at minimum total edge cost.


Imagine we're connecting a collection of buildings with cables. Every building needs to be able to communicate with the others, but we don't need a direct cable between every pair. Each possible connection has a cost, and we'd like to choose the cheapest collection of cables that connects everyone.

## A. Spanning trees

A spanning tree connects all vertices without forming a cycle.

This is a minimum-cost connection problem. Imagine connecting several buildings with fibre-optic cables. The goal is to make the entire network connected while minimising the amount of cable installed. It is not necessary for every building to have a direct cable to every other building, and the cheapest connected network need not give the shortest route between every pair.

In a connected network, an edge on a cycle can be removed without losing connectivity: the rest of the cycle still provides a route between its endpoints. If all cable costs are positive, a minimum-cost connected network therefore has no cycle. We are looking for a tree that spans every vertex. Minimum spanning tree algorithms solve that tree optimisation problem even when the edge weights are not physical cable lengths.


A spanning tree of a connected undirected graph uses all its vertices, remains connected and contains no cycle. It has $V-1$ edges. A minimum spanning tree (MST) has the smallest sum of edge weights among spanning trees.

~~~tikz Four vertices with possible cable costs; chosen edges of costs 1, 2 and 3 form a minimum spanning tree
\begin{tikzpicture}
\node[dsa node] (a) at (0,1.5) {A};
\node[dsa node] (b) at (3,1.5) {B};
\node[dsa node] (c) at (0,0) {C};
\node[dsa node] (d) at (3,0) {D};
\draw[dsa edge,very thick,dsaamberedge] (a)--node[above]{1}(b);
\draw[dsa edge,very thick,dsaamberedge] (a)--node[left]{2}(c);
\draw[dsa edge,very thick,dsaamberedge] (b)--node[right]{3}(d);
\draw[dsa edge] (b)--node[above left]{4}(c);
\draw[dsa edge] (c)--node[below]{5}(d);
\end{tikzpicture}
~~~

Add the selected costs and we get 6. Compare this with the shortest-path trees we used before. There we were interested in the distance from one starting vertex to each of the others. Here we're minimising the total cost of the selected connections, regardless of how long the individual routes are.

## B. The safe edge idea

A safe edge can be added without ruling out a minimum spanning tree.

Suppose a group of buildings has already been connected and must now be joined to the rest. Every complete network must contain at least one edge crossing the boundary. If an expensive crossing is chosen, there is a natural question: can we replace it with a cheaper crossing while keeping the network connected? The exchange argument answers yes for the chosen cut and an appropriate tree. It is the same principle as comparing two feasible solutions with one changed decision.

~~~tikz A cut divides vertices into two groups; crossing edges compete to connect them
\begin{tikzpicture}
\draw[dsa edge,dashed] (0,-1.5)--(0,1.8);
\node[dsa node] (a) at (-2,1){A};
\node[dsa node] (b) at (-1,-.8){B};
\node[dsa node] (c) at (1,1){C};
\node[dsa node] (d) at (2,-.8){D};
\draw[dsa edge] (a)--(b) (c)--(d);
\draw[dsa edge,very thick,dsaamberedge] (a)--node[above]{2}(c);
\draw[dsa edge] (b)--node[below]{5}(d);
\node[font=\small] at (-1.5,-1.7){One side};
\node[font=\small] at (1.5,-1.7){Other side};
\end{tikzpicture}
~~~


Divide the vertices into two groups. An edge crossing between the groups connects one side to the other. If we choose the cheapest crossing edge, there is an MST containing it (provided the cut does not split any edge we have already committed to).

To see why, start with an MST not containing the chosen edge. Adding the edge creates a cycle. That cycle must cross the boundary again, so it contains another crossing edge. Remove that other edge. Connectivity is preserved, and the cost cannot increase because the new edge was cheapest. This exchange argument explains why the greedy algorithms below work.

## C. Prim's algorithm

Prim's algorithm grows a tree using the cheapest edge crossing its boundary.

Imagine extending an existing connected cable installation one building at a time. Only cables with exactly one endpoint in the connected region can expand it. The cheapest among those cables is the next candidate. Prim remembers the expanding region, while its priority queue maintains possible additions. Kruskal takes a different approach: consider cables in cost order across the entire site and refuse a cable whose endpoints are already connected. Both approaches are justified by the same safe-edge reasoning, not by a rule that every cheapest edge is always useful.


Start at any vertex. Keep a group of vertices already included in the tree. Choose the cheapest edge that crosses from the included group to a new vertex. A min-heap stores candidate edges.

| Included before choice | Cheapest crossing edge | Included afterwards |
| --- | --- | --- |
| A | A–$B$, 1 | A,$B$ |
| A,$B$ | A–$C$, 2 | A,$B$,$C$ |
| A,$B$,$C$ | $B$–$D$, 3 | A,$B$,$C$,$D$ |

~~~pseudocode
pq ← MIN_HEAP containing (0,start)
seen ← V false values
total ← 0
WHILE pq not empty
    (weight,u) ← POP_MIN(pq)
    IF seen[u]
        CONTINUE
    seen[u] ← true
    total ← total+weight
    FOR EACH (v,w) IN adj[u]
        IF NOT seen[v]
            PUSH (w,v) INTO pq
IF some vertex is not seen
    RETURN NO_SPANNING_TREE
RETURN total
~~~

The artificial first edge of cost zero adds the start vertex. A heap entry stores the weight of a single edge, not a path distance; this is the difference from Dijkstra. We can also keep its source to reconstruct the actual selected edges. Time is $O((V+E) \log(E+2))$ with the lazy heap.

## D. Kruskal's algorithm

Kruskal's algorithm considers edges by increasing weight and skips cycles.

Sort every edge by weight. Initially each vertex is a separate group. For each edge in order, accept it only if its endpoints belong to different groups. A DSU tells us whether the connection would close a cycle.

~~~pseudocode
SORT edges by increasing weight
dsu ← DISJOINT_SETS(V)
total ← 0
FOR EACH (u,v,w) IN edges
    IF dsu.UNION(u,v)
        total ← total+w
IF dsu has more than one group
    RETURN NO_SPANNING_TREE
RETURN total
~~~

When an edge joins two different groups, it is the cheapest remaining way to cross the boundary of at least one of those groups. The safe edge argument applies. Edges inside a group add no connectivity and would create a cycle. With $E$ edges, sorting costs $O(E \log(E+1))$, with near-constant amortised DSU operations. Both algorithms accept negative weights and ties. Several MSTs may share the same total cost.

If the graph is disconnected, no single spanning tree exists. Kruskal naturally produces a minimum spanning forest; the teaching implementations report missing results instead.

Try [VisuAlgo minimum spanning trees](https://visualgo.net/en/mst).

## E. Implementations

Each edge appears once in the edge list and twice in the undirected adjacency list. Both functions return total cost (not the list of selected edges); add a source field to heap entries or record accepted DSU edges if the actual tree is needed. An empty graph has total cost zero by convention.

### C++17
~~~cpp
#include <bits/stdc++.h>
using namespace std;

struct Edge {
    int u;
    int v;
    int weight;
};

bool lighter(const Edge& a, const Edge& b) {
    return a.weight < b.weight;
}

// Build a spanning tree without creating cycles.
struct DSU {
    vector<int> p, s;

    DSU(int n) : p(n), s(n, 1) {
        for (int i = 0; i < n; i++) {
            p[i] = i;
        }
    }

    // Compress the path to the representative.
    int find(int x) {
        if (p[x] != x) {
            p[x] = find(p[x]);
        }
        return p[x];
    }

    // Join distinct components only.
    bool join(int a, int b) {
        a = find(a);
        b = find(b);
        if (a == b) {
            return false;
        }
        if (s[a] < s[b]) {
            swap(a, b);
        }
        p[b] = a;
        s[a] += s[b];
        return true;
    }
};

// Consider edges in increasing weight order.
optional<long long> kruskal(int n, vector<Edge> e) {
    sort(e.begin(), e.end(), lighter);
    DSU d(n);
    long long total = 0;
    int count = 0;
    for (const Edge& edge : e) {
        if (d.join(edge.u, edge.v)) {
            total += edge.weight;
            count++;
        }
    }
    if (n > 0 && count != n - 1) {
        return nullopt;
    }
    return total;
}

// Extend the tree using the cheapest crossing edge.
optional<long long> prim(int n, const vector<Edge>& e) {
    if (!n) {
        return 0;
    }
    vector<vector<pair<int, int>>> g(n);
    for (const Edge& edge : e) {
        g[edge.u].push_back({edge.v, edge.weight});
        g[edge.v].push_back({edge.u, edge.weight});
    }
    priority_queue<pair<int, int>, vector<pair<int, int>>, greater<pair<int, int>>> q;
    vector<bool> seen(n);
    q.push({0, 0});
    long long total = 0;
    int count = 0;
    while (!q.empty()) {
        pair<int, int> entry = q.top();
        q.pop();
        int weight = entry.first;
        int u = entry.second;
        if (seen[u]) {
            continue;
        }
        seen[u] = true;
        total += weight;
        count++;
        for (const pair<int, int>& edge : g[u]) {
            int v = edge.first;
            int cost = edge.second;
            if (!seen[v]) {
                q.push({cost, v});
            }
        }
    }
    if (count != n) {
        return nullopt;
    }
    return total;
}
~~~

~~~cpp-test
int main() {
    vector<Edge> e{{0, 1, 1}, {0, 2, 2}, {1, 3, 3}, {1, 2, 4}, {2, 3, 5}};
    assert(prim(4, e) == 6 && kruskal(4, e) == 6);
    assert(!prim(5, e) && !kruskal(5, e));
    assert(prim(0, {}) == 0 && kruskal(0, {}) == 0);
    assert(prim(2, {{0, 1, -3}}) == -3 && kruskal(2, {{0, 1, -3}}) == -3);
}
~~~

### Python
~~~python
import heapq


# Consider edges in increasing weight order.
def kruskal(n, edges):
    p = list(range(n))
    s = [1] * n

    # Compress the path to the representative.
    def find(x):
        if p[x] != x:
            p[x] = find(p[x])
        return p[x]

    def weight(edge):
        return edge[2]

    total = 0
    count = 0
    for u, v, w in sorted(edges, key=weight):
        a, b = find(u), find(v)
        if a == b:
            continue
        if s[a] < s[b]:
            a, b = b, a
        p[b] = a
        s[a] += s[b]
        total += w
        count += 1
    if n > 0 and count != n - 1:
        return None
    return total


# Extend the tree using the cheapest crossing edge.
def prim(n, edges):
    if n == 0:
        return 0
    g = []
    for i in range(n):
        g.append([])
    for u, v, w in edges:
        g[u].append((v, w))
        g[v].append((u, w))
    seen = [False] * n
    q = [(0, 0)]
    total = count = 0
    while q:
        w, u = heapq.heappop(q)
        if seen[u]:
            continue
        seen[u] = True
        total += w
        count += 1
        for v, c in g[u]:
            if not seen[v]:
                heapq.heappush(q, (c, v))
    if count != n:
        return None
    return total
~~~

~~~python-test
e = [(0, 1, 1), (0, 2, 2), (1, 3, 3), (1, 2, 4), (2, 3, 5)]
assert prim(4, e) == kruskal(4, e) == 6
assert prim(5, e) is None and kruskal(5, e) is None
assert prim(0, []) == kruskal(0, []) == 0
assert prim(2, [(0, 1, -3)]) == kruskal(2, [(0, 1, -3)]) == -3
~~~


