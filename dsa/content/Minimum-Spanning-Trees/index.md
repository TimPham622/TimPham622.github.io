---
title: Minimum spanning trees
group: Algorithms
order: 230
description: Use the cut property to derive Kruskal’s and Prim’s algorithms.
---

The algorithms in [Shortest paths](/DSA-Guide/Shortest-Paths/) minimise the cost of reaching vertices from a starting vertex. The objective here is different: connect a collection of buildings using the smallest possible total length of cable. The cost of the entire network matters more than the distance between any particular pair of buildings. This is a minimum spanning tree problem. We develop two greedy algorithms for solving it: Kruskal's algorithm, which uses disjoint-set union, and Prim's algorithm, which uses a priority queue.

## A. Spanning trees

Consider a connected, weighted, undirected graph.

~~~tikz A weighted undirected graph with six possible connections
\begin{tikzpicture}
  \node[dsa node] (a) at (0,2) {A};
  \node[dsa node] (b) at (3,2) {B};
  \node[dsa node] (c) at (0,0) {C};
  \node[dsa node] (d) at (3,0) {D};

  \draw[dsa edge] (a)--node[above]{1}(b);
  \draw[dsa edge] (a)--node[left]{2}(c);
  \draw[dsa edge] (b)--node[above left]{3}(c);
  \draw[dsa edge] (b)--node[right]{4}(d);
  \draw[dsa edge] (c)--node[below]{5}(d);
  \draw[dsa edge]
    (a) to[bend right=65] node[below left]{10}(d);
\end{tikzpicture}
~~~

We do not need every edge to keep the graph connected. An edge belonging to a cycle can be removed without disconnecting the graph, because the remainder of the cycle still connects its endpoints. Repeatedly removing cycle edges eventually leaves a connected graph without cycles.

::: definition Spanning tree
A spanning tree of a connected undirected graph is a subgraph that contains every vertex, is connected and contains no cycles.
:::

As shown in [Tree structure](/DSA-Guide/Trees/Structure/), a tree containing $V$ vertices has exactly $V-1$ edges. Different spanning trees can have different total weights.

~~~tikz Two spanning trees of the same graph with different total costs
\begin{tikzpicture}
  \node[dsa node] (a) at (0,2) {A};
  \node[dsa node] (b) at (2.5,2) {B};
  \node[dsa node] (c) at (0,0) {C};
  \node[dsa node] (d) at (2.5,0) {D};

  \draw[dsa edge] (a)--node[above]{1}(b);
  \draw[dsa edge] (a)--node[left]{2}(c);
  \draw[dsa edge] (b)--node[right]{4}(d);

  \node[font=\small] at (1.25,-.8)
    {Total weight: 7};

  \begin{scope}[xshift=4.5cm]
    \node[dsa node] (e) at (0,2) {A};
    \node[dsa node] (f) at (2.5,2) {B};
    \node[dsa node] (g) at (0,0) {C};
    \node[dsa node] (h) at (2.5,0) {D};

    \draw[dsa edge] (e)--node[left]{2}(g);
    \draw[dsa edge] (g)--node[above left]{3}(f);
    \draw[dsa edge] (g)--node[below]{5}(h);

    \node[font=\small] at (1.25,-.8)
      {Total weight: 10};
  \end{scope}
\end{tikzpicture}
~~~

::: definition Minimum spanning tree
A minimum spanning tree (MST) is a spanning tree whose total edge weight is as small as possible.
:::

For a spanning tree $T$, its total weight is

$$
w(T)=\sum_{e\in T}w(e).
$$

Our objective is to minimise this sum over all possible spanning trees.

### Spanning trees and shortest-path trees

These are different optimisation problems.

| Shortest-path tree | Minimum spanning tree |
| --- | --- |
| Has a designated starting vertex. | Does not require a starting vertex. |
| Minimises distances from the starting vertex. | Minimises the total weight of selected edges. |
| Preserves shortest routes from the source. | May contain routes that are longer than the original shortest routes. |

A minimum spanning tree need not preserve the shortest path between any particular pair of vertices. If the graph is disconnected, no spanning tree exists. We can instead find a minimum spanning forest, containing a minimum spanning tree for each connected component.

~~~context
{
  "title": "An early spanning-tree problem",
  "image": "boruvka",
  "caption": "Otakar Borůvka (1899–1995), photographed in 1981.",
  "paragraphs": [
    "In 1926, Otakar Borůvka published an early solution to the minimum spanning tree problem, motivated in part by economical construction of electrical networks. His algorithm predates both Kruskal’s and Prim’s best-known spanning-tree algorithms."
  ],
  "reference": {
    "label": "Nešetřil, Milková and Nešetřilová: Otakar Borůvka on minimum spanning tree problem",
    "url": "https://www.cs.mun.ca/~kol/courses/6901-f16/boruvka-nmn.pdf"
  }
}
~~~

## B. The cut property

In [Greedy algorithms](/DSA-Guide/Greedy-Algorithms/), we established that a greedy choice is safe when it can be included in an optimal solution without undoing earlier choices. For minimum spanning trees, we use the boundaries between groups of vertices to identify safe edges.

### Cuts

::: definition Cut
A cut divides the vertices of a graph into two nonempty, disjoint sets $S$ and $V\setminus S$.

An edge crosses the cut if its endpoints belong to different sides.
:::

~~~tikz Two sides of a cut with three crossing edges
\begin{tikzpicture}
  \draw[dsa edge,dashed] (0,-1.5)--(0,2);

  \node[dsa node] (a) at (-2,1.3) {A};
  \node[dsa node] (b) at (-2,-.8) {B};
  \node[dsa node] (c) at (2,1.3) {C};
  \node[dsa node] (d) at (2,-.8) {D};

  \draw[dsa edge] (a)--(b);
  \draw[dsa edge] (c)--(d);

  \draw[dsa edge,dsablueedge,very thick]
    (a)--node[above]{2}(c);

  \draw[dsa edge] (b)--node[below]{5}(d);
  \draw[dsa edge] (b)--node[above left]{4}(c);

  \node[font=\small] at (-2,-1.7) {$S$};
  \node[font=\small] at (2,-1.7) {$V\setminus S$};
\end{tikzpicture}
~~~

Every spanning tree must contain at least one edge crossing this cut. Otherwise, vertices on opposite sides would remain disconnected. The cheapest crossing edge has weight 2.

### Why the cheapest crossing edge is safe

Suppose we have already selected some edges that belong to a minimum spanning tree.

Choose a cut that none of these selected edges crosses.

Let $e$ be a minimum-weight edge crossing that cut.

We want to show that $e$ can be added without excluding every optimal solution.

Take a minimum spanning tree $T$ containing all previously selected edges.

If $T$ already contains $e$, the choice is safe. Otherwise, adding $e$ to $T$ creates exactly one cycle.

~~~tikz Adding the cheaper crossing edge creates a cycle
\begin{tikzpicture}
  \draw[dsa edge,dashed] (0,-1.5)--(0,2);

  \node[dsa node] (a) at (-2,1.3) {A};
  \node[dsa node] (b) at (-2,-.8) {B};
  \node[dsa node] (c) at (2,1.3) {C};
  \node[dsa node] (d) at (2,-.8) {D};

  \draw[dsa edge,very thick] (a)--(b);
  \draw[dsa edge,very thick] (c)--(d);

  \draw[dsa edge,dsablueedge,very thick]
    (a)--node[above]{$e:2$}(c);

  \draw[dsa edge,dsaamberedge,very thick,dashed]
    (b)--node[below]{$f:5$}(d);
\end{tikzpicture}
~~~

Because $e$ crosses the cut, the cycle must contain another crossing edge $f$ that returns to the original side. Remove $f$.

The graph remains connected and no longer contains the cycle, so it is again a spanning tree.

Its total weight is

$$
w(T')=w(T)+w(e)-w(f).
$$

Since $e$ was a cheapest crossing edge,

$$
w(e)\leq w(f).
$$

Therefore,

$$
w(T')\leq w(T).
$$

The original tree was already optimal, so the replacement tree must also be optimal.

Furthermore, removing $f$ does not undo an earlier choice, because none of the previously selected edges crosses this cut.

::: definition Cut property
If a cut is not crossed by any previously selected edge, a minimum-weight edge crossing that cut is safe to add, provided the previously selected edges belong to some minimum spanning tree.
:::

This exchange argument provides the justification for both Kruskal's and Prim's algorithms.

The algorithms differ in how they choose the cut and locate its cheapest crossing edge.


## C. Kruskal's algorithm

In [Disjoint-set union](/DSA-Guide/Disjoint-Set-Union/), we constructed a spanning forest by accepting edges only when they joined different components. That procedure prevented cycles, but it did not consider edge weights. Kruskal's algorithm extends it by processing edges in increasing weight order.

<!-- dsa-anchor: choosing-edges -->

### Choosing edges and correctness

Initially, every vertex belongs to a separate component.

For each edge in increasing weight order:

- If its endpoints belong to different components, accept it and merge those components.
- If its endpoints already belong to the same component, skip it.

Return to the graph from Section A.

| Edge | Weight | Decision | Number of components |
| --- | ---: | --- | ---: |
| Initial state | — | — | 4 |
| $A\text{–}B$ | 1 | Accept | 3 |
| $A\text{–}C$ | 2 | Accept | 2 |
| $B\text{–}C$ | 3 | Reject | 2 |
| $B\text{–}D$ | 4 | Accept | 1 |

The edge $B\text{–}C$ is rejected because $A$, $B$ and $C$ already belong to the same component.

~~~tikz The third edge would create a cycle and is rejected
\begin{tikzpicture}
  \node[dsa node] (a) at (0,2) {A};
  \node[dsa node] (b) at (3,2) {B};
  \node[dsa node] (c) at (0,0) {C};
  \node[dsa node] (d) at (3,0) {D};

  \draw[dsa edge,dsablueedge,very thick]
    (a)--node[above]{1}(b);

  \draw[dsa edge,dsablueedge,very thick]
    (a)--node[left]{2}(c);

  \draw[dsa edge,dsaamberedge,very thick,dashed]
    (b)--node[above left]{3}(c);

  \draw[dsa edge] (b)--node[right]{4}(d);
  \draw[dsa edge] (c)--node[below]{5}(d);

  \node[font=\small] at (1.5,-.8)
    {Reject B--C};
\end{tikzpicture}
~~~

After accepting $B\text{–}D$, all vertices belong to one component. The selected edges form a minimum spanning tree.

~~~tikz The completed minimum spanning tree
\begin{tikzpicture}
  \node[dsa node] (a) at (0,2) {A};
  \node[dsa node] (b) at (3,2) {B};
  \node[dsa node] (c) at (0,0) {C};
  \node[dsa node] (d) at (3,0) {D};

  \draw[dsa edge,dsablueedge,very thick]
    (a)--node[above]{1}(b);

  \draw[dsa edge,dsablueedge,very thick]
    (a)--node[left]{2}(c);

  \draw[dsa edge,dsablueedge,very thick]
    (b)--node[right]{4}(d);

  \node[font=\small] at (1.5,-.8)
    {Total weight: 7};
\end{tikzpicture}
~~~

<!-- dsa-anchor: why-the-choice-is-safe -->

Suppose Kruskal is considering an edge $e$ joining two different components.

Let $S$ contain all vertices in the component of one endpoint.

No previously accepted edge crosses the boundary of $S$. Otherwise, that edge would already have merged $S$ with another component. The current edge $e$ crosses this cut.

There cannot be a strictly cheaper crossing edge that was skipped earlier. Any earlier edge crossing the current cut would also have joined different components when it was examined, because components only merge and never split.

It would therefore have been accepted. Consequently, $e$ is a minimum-weight edge crossing this cut.

The cut property establishes that accepting $e$ is safe.

<!-- dsa-anchor: the-algorithm -->

We can reuse the DSU structure from the previous chapter directly. Its `unite` operation returns true precisely when two different components are merged.

~~~pseudocode
FUNCTION kruskal(V,edges)
    SORT edges by increasing weight

    dsu ← DSU(V)
    chosen ← []
    total ← 0

    FOR EACH (u,v,weight) IN edges
        IF dsu.unite(u,v)
            APPEND (u,v,weight) TO chosen
            total ← total + weight

            IF dsu.groups = 1
                BREAK

    IF dsu.groups > 1
        RETURN NONE

    RETURN (total,chosen)
~~~

The algorithm stops when all vertices belong to one component. Every successful union reduces the component count by one, so a completed spanning tree contains exactly $V-1$ accepted edges.

<!-- dsa-anchor: time-and-space -->

### Complexity and disconnected graphs

Initialising DSU takes $\Theta(V)$ time. Sorting $E$ edges takes $O(E\log(E+1))$ time.

Processing the edges requires at most $E$ union operations, with a total amortised cost of

$$
O(E\alpha(V)).
$$

Sorting dominates this term, giving an overall running time of

$$
O(V+E\log(E+1)).
$$

For a connected simple graph, this is commonly written as

$$
O(E\log V).
$$

DSU and the selected edges require $O(V)$ storage. If we create a separate sorted copy of the edge list, that requires another $O(E)$ space.

<!-- dsa-anchor: disconnected-graphs -->

If the graph is disconnected, Kruskal cannot reduce the number of components to one. However, the accepted edges still form a minimum spanning forest. Our implementation reports that no spanning tree exists. Returning the forest instead would require removing the final connectivity check.

## D. Prim's algorithm

Kruskal considers edges throughout the entire graph, gradually merging separate components. Prim's algorithm instead maintains one growing tree. Start at any vertex. Repeatedly select the cheapest edge connecting a vertex already in the tree to a vertex outside it.

### Growing the tree

Let $S$ be the set of vertices already included. Every candidate edge crosses the cut between $S$ and the remaining vertices.

~~~tikz Prim selects the cheapest edge leaving the included vertices
\begin{tikzpicture}
  \draw[dsa edge,dashed,rounded corners=10pt]
    (-.65,1.35) rectangle (3.65,2.65);

  \node[dsa node,dsa highlight] (a) at (0,2) {A};
  \node[dsa node,dsa highlight] (b) at (3,2) {B};
  \node[dsa node] (c) at (0,0) {C};
  \node[dsa node] (d) at (3,0) {D};

  \draw[dsa edge,very thick] (a)--node[above]{1}(b);

  \draw[dsa edge,dsablueedge,very thick]
    (a)--node[left]{2}(c);

  \draw[dsa edge] (b)--node[above left]{3}(c);
  \draw[dsa edge] (b)--node[right]{4}(d);
  \draw[dsa edge] (c)--node[below]{5}(d);

  \node[font=\small] at (1.5,3) {Included vertices};
\end{tikzpicture}
~~~

Starting at $A$, the choices are:

| Included vertices | Selected edge | Weight |
| --- | --- | ---: |
| $A$ | $A\text{–}B$ | 1 |
| $A$, $B$ | $A\text{–}C$ | 2 |
| $A$, $B$, $C$ | $B\text{–}D$ | 4 |

Every selected edge introduces exactly one new vertex. It therefore cannot create a cycle. All previously selected edges lie entirely inside $S$. None crosses its boundary. The cheapest edge leaving $S$ is consequently safe by the cut property.

<!-- dsa-anchor: maintaining-candidate-edges -->

We could search every edge to find the cheapest crossing edge after each addition. Instead, we maintain candidates using a minimum-priority queue. Whenever a new vertex joins the tree, insert its edges leading to vertices outside the tree.

Each heap entry stores

$$
(\text{weight},\text{source},\text{destination}).
$$

An entry may become unnecessary while it waits in the heap.

For example, after accepting $A\text{–}C$, the previously inserted edge $B\text{–}C$ no longer leads to a new vertex. We can leave this entry in the heap and skip it when removed. This resembles the lazy-heap approach used in Dijkstra's algorithm.

<!-- dsa-anchor: the-algorithm-2 -->

~~~pseudocode
FUNCTION prim(adj,start)
    seen ← V false values
    pq ← MIN_HEAP containing (0,NONE,start)

    chosen ← []
    total ← 0
    count ← 0

    WHILE NOT pq.EMPTY()
        (weight,u,v) ← pq.POP_MIN()

        IF seen[v]
            CONTINUE

        seen[v] ← true
        count ← count + 1

        IF u ≠ NONE
            APPEND (u,v,weight) TO chosen
            total ← total + weight

        FOR EACH (next,cost) IN adj[v]
            IF NOT seen[next]
                pq.PUSH((cost,v,next))

    IF count ≠ V
        RETURN NONE

    RETURN (total,chosen)
~~~

The initial entry has no source because the starting vertex does not require an edge to join the tree. If the heap becomes empty before every vertex is included, the graph is disconnected.

<!-- dsa-anchor: prim-and-dijkstra -->

### Comparing Prim and Dijkstra and their costs

The two algorithms use similar data structures but different priorities.

~~~tikz Dijkstra compares accumulated path costs while Prim compares individual edge costs
\begin{tikzpicture}
  \node[dsa node,dsa highlight] (a) at (0,0) {A};
  \node[dsa node] (b) at (2,0) {B};
  \node[dsa node] (c) at (4,0) {C};

  \draw[dsa edge] (a)--node[above]{5}(b);
  \draw[dsa edge] (b)--node[above]{2}(c);

  \node[font=\small] at (2,-.8)
    {Dijkstra: $5+2=7$};

  \node[font=\small] at (2,-1.4)
    {Prim: $2$};
\end{tikzpicture}
~~~

| Dijkstra | Prim |
| --- | --- |
| Priority is total distance from the source. | Priority is the weight of a single edge. |
| Maintains tentative distances. | Maintains candidate crossing edges. |
| Discards outdated distance entries. | Discards edges leading to included vertices. |
| Requires nonnegative weights. | Permits negative weights. |

Prim does not need to accumulate a path cost when inserting a candidate. It is choosing the next connection, rather than finding the cheapest route from the starting vertex.

<!-- dsa-anchor: time-and-space-2 -->

Every vertex joins the tree at most once. Each adjacency list is examined when its vertex joins. Across the graph, this requires $O(V+E)$ work. There are at most $E+1$ heap insertions, including the initial entry.

The total running time is therefore

$$
O(V+(E+1)\log(E+2)).
$$

For a connected simple graph, this is commonly written as

$$
O(E\log V).
$$

The visited array and selected edges require $O(V)$ space. The lazy heap may contain $O(E+1)$ entries, giving total auxiliary space of $O(V+E)$.


## E. Implementations

Kruskal uses an edge list, because it processes edges in sorted order. Prim uses a weighted adjacency list, because it examines the neighbours of each newly included vertex. Both functions return the total weight and the selected edges. If no spanning tree exists, they return no result. For an empty graph, we return zero cost and an empty edge list by convention.

### C++17

~~~cpp
#include <bits/stdc++.h>
using namespace std;

struct DSU {
    vector<int> parent;
    vector<int> size;
    int groups;

    DSU(int n) : parent(n), size(n, 1), groups(n) {
        for (int i = 0; i < n; i++) {
            parent[i] = i;
        }
    }

    int find(int x) {
        if (parent[x] != x) {
            parent[x] = find(parent[x]);
        }

        return parent[x];
    }

    bool unite(int a, int b) {
        a = find(a);
        b = find(b);

        if (a == b) {
            return false;
        }

        if (size[a] < size[b]) {
            swap(a, b);
        }

        parent[b] = a;
        size[a] += size[b];
        groups--;

        return true;
    }

    bool connected(int a, int b) {
        return find(a) == find(b);
    }

    int component_size(int x) {
        return size[find(x)];
    }
};

struct Edge {
    int u;
    int v;
    int weight;
};

using Graph = vector<vector<pair<int, int>>>;
using Result = pair<long long, vector<Edge>>;

bool lighter(const Edge& a, const Edge& b) {
    return a.weight < b.weight;
}

optional<Result> kruskal(int n, vector<Edge> edges) {
    sort(edges.begin(), edges.end(), lighter);

    DSU dsu(n);
    vector<Edge> chosen;
    long long total = 0;

    for (const Edge& edge : edges) {
        if (dsu.unite(edge.u, edge.v)) {
            chosen.push_back(edge);
            total += edge.weight;

            if (dsu.groups == 1) {
                break;
            }
        }
    }

    if (dsu.groups > 1) {
        return nullopt;
    }

    return Result{total, chosen};
}

optional<Result> prim(const Graph& adj, int start = 0) {
    int n = adj.size();

    if (n == 0) {
        return Result{0, {}};
    }

    vector<bool> seen(n, false);
    vector<Edge> chosen;

    using Entry = tuple<int, int, int>;

    priority_queue<
        Entry,
        vector<Entry>,
        greater<Entry>
    > pq;

    pq.push({0, -1, start});

    long long total = 0;
    int count = 0;

    while (!pq.empty()) {
        auto [weight, u, v] = pq.top();
        pq.pop();

        if (seen[v]) {
            continue;
        }

        seen[v] = true;
        count++;

        if (u != -1) {
            chosen.push_back({u, v, weight});
            total += weight;
        }

        for (auto [next, cost] : adj[v]) {
            if (!seen[next]) {
                pq.push({cost, v, next});
            }
        }
    }

    if (count != n) {
        return nullopt;
    }

    return Result{total, chosen};
}

Graph make_adjacency_list(
    int n,
    const vector<Edge>& edges
) {
    Graph adj(n);

    for (const Edge& edge : edges) {
        adj[edge.u].push_back({edge.v, edge.weight});
        adj[edge.v].push_back({edge.u, edge.weight});
    }

    return adj;
}
~~~

~~~cpp-test
int main() {
    vector<Edge> edges{
        {0, 1, 1},
        {0, 2, 2},
        {1, 2, 3},
        {1, 3, 4},
        {2, 3, 5},
        {0, 3, 10}
    };

    Graph adj = make_adjacency_list(4, edges);

    auto k = kruskal(4, edges);
    auto p = prim(adj);

    assert(k.has_value());
    assert(p.has_value());

    assert(k->first == 7);
    assert(p->first == 7);

    assert(k->second.size() == 3);
    assert(p->second.size() == 3);

    // Prim can start at any vertex.
    assert(prim(adj, 3)->first == 7);

    // Disconnected graph.
    assert(!kruskal(5, edges));
    assert(!prim(make_adjacency_list(5, edges)));

    // Negative weights.
    vector<Edge> negative{
        {0, 1, -3},
        {1, 2, 2},
        {0, 2, 4}
    };

    assert(kruskal(3, negative)->first == -1);
    assert(prim(make_adjacency_list(3, negative))->first == -1);

    // Equal weights.
    vector<Edge> equal{
        {0, 1, 1},
        {1, 2, 1},
        {0, 2, 1}
    };

    assert(kruskal(3, equal)->first == 2);
    assert(prim(make_adjacency_list(3, equal))->first == 2);

    // Single vertex.
    assert(kruskal(1, {})->first == 0);
    assert(prim(Graph(1))->first == 0);

    // Empty graph.
    assert(kruskal(0, {})->first == 0);
    assert(prim(Graph(0))->first == 0);
}
~~~

The DSU class is unchanged from the previous chapter. Kruskal uses its `unite` operation to decide whether an edge can be accepted. Prim stores tuples containing the edge weight, source and destination. The weight is the first component, so it determines the priority. We use `long long` for the total weight because adding several integer edge weights may exceed the range of `int`.

### Python

~~~python
import heapq


class DSU:
    def __init__(self, n):
        self.parent = list(range(n))
        self.size = [1] * n
        self.groups = n

    def find(self, x):
        if self.parent[x] != x:
            self.parent[x] = self.find(self.parent[x])

        return self.parent[x]

    def unite(self, a, b):
        a = self.find(a)
        b = self.find(b)

        if a == b:
            return False

        if self.size[a] < self.size[b]:
            a, b = b, a

        self.parent[b] = a
        self.size[a] += self.size[b]
        self.groups -= 1

        return True

    def connected(self, a, b):
        return self.find(a) == self.find(b)

    def component_size(self, x):
        return self.size[self.find(x)]


def kruskal(n, edges):
    dsu = DSU(n)
    chosen = []
    total = 0

    for u, v, weight in sorted(edges, key=lambda e: e[2]):
        if dsu.unite(u, v):
            chosen.append((u, v, weight))
            total += weight

            if dsu.groups == 1:
                break

    if dsu.groups > 1:
        return None

    return total, chosen


def prim(adj, start=0):
    n = len(adj)

    if n == 0:
        return 0, []

    seen = [False] * n
    chosen = []

    pq = [(0, -1, start)]
    total = 0
    count = 0

    while pq:
        weight, u, v = heapq.heappop(pq)

        if seen[v]:
            continue

        seen[v] = True
        count += 1

        if u != -1:
            chosen.append((u, v, weight))
            total += weight

        for next_vertex, cost in adj[v]:
            if not seen[next_vertex]:
                heapq.heappush(
                    pq, (cost, v, next_vertex)
                )

    if count != n:
        return None

    return total, chosen


def make_adjacency_list(n, edges):
    adj = [[] for _ in range(n)]

    for u, v, weight in edges:
        adj[u].append((v, weight))
        adj[v].append((u, weight))

    return adj
~~~

~~~python-test
edges = [
    (0, 1, 1),
    (0, 2, 2),
    (1, 2, 3),
    (1, 3, 4),
    (2, 3, 5),
    (0, 3, 10)
]

adj = make_adjacency_list(4, edges)

k_total, k_edges = kruskal(4, edges)
p_total, p_edges = prim(adj)

assert k_total == p_total == 7
assert len(k_edges) == len(p_edges) == 3

# Prim can start at any vertex.
assert prim(adj, 3)[0] == 7

# Disconnected graph.
assert kruskal(5, edges) is None
assert prim(make_adjacency_list(5, edges)) is None

# Negative weights.
negative = [
    (0, 1, -3),
    (1, 2, 2),
    (0, 2, 4)
]

assert kruskal(3, negative)[0] == -1
assert prim(make_adjacency_list(3, negative))[0] == -1

# Equal weights.
equal = [
    (0, 1, 1),
    (1, 2, 1),
    (0, 2, 1)
]

assert kruskal(3, equal)[0] == 2
assert prim(make_adjacency_list(3, equal))[0] == 2

# Single vertex.
assert kruskal(1, []) == (0, [])
assert prim([[]]) == (0, [])

# Empty graph.
assert kruskal(0, []) == (0, [])
assert prim([]) == (0, [])
~~~

Python's `sorted` function creates a sorted copy of the edge list. The key function selects the weight of each edge. The `heapq` module compares tuples in lexicographic order, so the first component determines the priority. The adjacency list stores each undirected edge twice, while the edge list stores it once.

## F. Comparing the algorithms

Kruskal and Prim solve the same optimisation problem using different strategies. Kruskal begins with a forest of separate vertices and merges its components. Prim begins with one vertex and expands a single tree.

~~~tikz Kruskal merges components while Prim expands one connected tree
\begin{tikzpicture}
  \node[dsa node,dsa highlight] (a) at (0,1.5) {A};
  \node[dsa node,dsa highlight] (b) at (1.5,1.5) {B};
  \node[dsa node,dsa highlight] (c) at (0,0) {C};
  \node[dsa node,dsa highlight] (d) at (1.5,0) {D};

  \draw[dsa edge,very thick] (a)--(b);
  \draw[dsa edge,very thick] (c)--(d);

  \draw[dsa edge,dsablueedge,dashed,very thick]
    (a)--(c);

  \node[font=\small] at (.75,-.8)
    {Kruskal};

  \begin{scope}[xshift=4cm]
    \node[dsa node,dsa highlight] (e) at (0,1.5) {A};
    \node[dsa node,dsa highlight] (f) at (1.5,1.5) {B};
    \node[dsa node,dsa highlight] (g) at (0,0) {C};
    \node[dsa node] (h) at (1.5,0) {D};

    \draw[dsa edge,very thick] (e)--(f);
    \draw[dsa edge,very thick] (e)--(g);

    \draw[dsa edge,dsablueedge,dashed,very thick]
      (f)--(h);

    \node[font=\small] at (.75,-.8)
      {Prim};
  \end{scope}
\end{tikzpicture}
~~~

| Property | Kruskal | Prim |
| --- | --- | --- |
| Starting structure | Separate components | One vertex |
| Greedy choice | Cheapest edge joining different components | Cheapest edge leaving the current tree |
| Graph representation | Edge list | Weighted adjacency list |
| Main data structure | DSU | Minimum-priority queue |
| Time | $O(V+E\log(E+1))$ | $O(V+(E+1)\log(E+2))$ |
| Auxiliary space | $O(V+E)$ with copied edges | $O(V+E)$ |

For connected simple graphs, both time bounds can be written as $O(E\log V)$. Kruskal is convenient when the graph is already represented as an edge list. Prim is convenient when a weighted adjacency list is already available. Prim can also be implemented by scanning the vertices rather than using a heap. With an adjacency matrix, this gives an $O(V^2)$ algorithm that can be useful for dense graphs.

<!-- dsa-anchor: edge-weights-and-optimality -->

Both algorithms permit negative and zero edge weights. Their correctness depends on comparing individual edge weights across cuts, rather than assuming that accumulated path costs cannot decrease. Equal edge weights may lead to several different minimum spanning trees. The algorithms need not return the same edges, but their total weights must agree.

Try [VisuAlgo minimum spanning trees](https://visualgo.net/en/mst).

---

Minimum spanning tree algorithms combine several techniques developed in earlier chapters. Kruskal uses sorting and disjoint-set union to process connections in increasing cost order. Prim uses a priority queue to maintain the cheapest available connections. The cut property explains why their greedy choices preserve optimality.

In [Dynamic programming](/DSA-Guide/Dynamic-Programming/), we examine optimisation problems where a permanent local choice cannot always be justified. Instead, we compare alternatives and reuse the results of smaller problems.