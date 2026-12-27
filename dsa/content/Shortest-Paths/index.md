---
title: Shortest paths
group: Algorithms
order: 210
description: Find weighted shortest paths with relaxation, Dijkstra’s algorithm and Bellman–Ford.
---

Breadth-first search finds paths containing the fewest edges, as shown in [Graphs and graph searching](/DSA-Guide/Graphs/). When edges have different weights, the path containing the fewest edges may no longer be the cheapest. We must instead compare the total weights of different routes. In this chapter, we develop two algorithms for finding shortest paths from a starting vertex: Dijkstra's algorithm and Bellman–Ford. Dijkstra's algorithm applies the permanent-choice reasoning introduced in [Greedy algorithms](/DSA-Guide/Greedy-Algorithms/). Bellman–Ford allows distance estimates to improve repeatedly.

## A. Weighted distances and relaxation

The following directed graph has weighted edges.

~~~tikz A weighted directed graph with several routes from A to D
\begin{tikzpicture}
  \node[dsa node,dsa highlight] (a) at (0,0) {A};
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

There are several possible routes from $A$ to $D$.

| Path | Number of edges | Total weight |
| --- | ---: | ---: |
| $A \to B \to D$ | 2 | 8 |
| $A \to C \to D$ | 2 | 10 |
| $A \to C \to B \to D$ | 3 | 6 |

The cheapest path contains more edges than either of the other paths. Breadth-first search cannot distinguish between these routes using edge counts alone.

<!-- dsa-anchor: path-costs -->

<!-- dsa-anchor: path-costs-and-tentative-distances -->


For a path

$$
P=(v_0,v_1,\ldots,v_k),
$$

its total weight is

$$
w(P)=\sum_{i=0}^{k-1}w(v_i,v_{i+1}).
$$

A shortest path is a path with the minimum possible total weight. The term shortest refers to cost rather than necessarily physical distance.

<!-- dsa-anchor: tentative-distances -->

As in breadth-first search, we maintain a distance array. However, discovering a vertex for the first time does not necessarily establish its shortest distance. We use `dist[v]` to store the cheapest route to vertex $v$ found so far.

Initially,

$$
\operatorname{dist}[start]=0
$$

and every other distance is infinity.

| Vertex | Initial distance |
| --- | ---: |
| $A$ | 0 |
| $B$ | $\infty$ |
| $C$ | $\infty$ |
| $D$ | $\infty$ |

Infinity indicates that no route to the vertex has been discovered. As the search progresses, these estimates may decrease.

### Relaxation

Consider a known route to vertex $u$ and an outgoing edge from $u$ to $v$.

Travelling through $u$ gives us a candidate distance

$$
\operatorname{dist}[u]+w(u,v).
$$

If this is smaller than the current estimate for $v$, we replace that estimate.

~~~tikz Improving the distance to B through C
\begin{tikzpicture}
  \node[dsa node] (a) at (0,0) {A};
  \node[dsa node,dsa highlight] (c) at (2,-1.3) {C};
  \node[dsa node,dsa highlight] (b) at (4,0) {B};

  \draw[dsa arrow,dashed] (a)--node[above]{5}(b);

  \draw[dsa arrow,dsablueedge,very thick]
    (a)--node[below left]{2}(c);

  \draw[dsa arrow,dsablueedge,very thick]
    (c)--node[below right]{1}(b);

  \node[font=\small] at (2,-2)
    {$2+1<5$};

  \node[font=\small] at (4,.65)
    {$d[B]:5\to3$};
\end{tikzpicture}
~~~

The direct route from $A$ to $B$ costs 5.

After discovering a route to $C$ with cost 2, we can improve the distance to $B$:

$$
\operatorname{dist}[B]
=
\min(5,2+1)
=
3.
$$

::: definition Relaxation
Relaxing an edge means checking whether travelling through that edge improves the tentative distance to its destination.
:::

~~~pseudocode
FUNCTION relax(u,v,weight,dist,parent)
    IF dist[u] = INFINITY
        RETURN false

    candidate ← dist[u] + weight

    IF candidate < dist[v]
        dist[v] ← candidate
        parent[v] ← u
        RETURN true

    RETURN false
~~~

As in BFS, the parent array records the preceding vertex on the best route found so far. Unlike BFS, a vertex's parent may change when a cheaper route is discovered.

<!-- dsa-anchor: choosing-an-order -->

Relaxation tells us how to improve a distance estimate. It does not tell us which edges should be relaxed first, or when a distance can be considered final. These are the questions that distinguish shortest-path algorithms.

| Algorithm | Approach |
| --- | --- |
| BFS | Explore vertices in increasing numbers of edges. |
| Dijkstra | Explore vertices in increasing tentative distance. |
| Bellman–Ford | Repeatedly relax every edge. |

~~~context
{
  "title": "Planning journeys with several transport modes",
  "image": "route-planner",
  "caption": "OpenTripPlanner displaying a proposed journey on a map.",
  "paragraphs": [
    "OpenTripPlanner builds a transport network from street data and public-transport timetables. A journey may involve walking to a stop, boarding a scheduled vehicle and changing routes. The choice of route therefore depends on departure times and transfers as well as the distance between locations."
  ],
  "reference": {
    "label": "OpenTripPlanner documentation",
    "url": "https://docs.opentripplanner.org/en/latest/"
  }
}
~~~

## B. Dijkstra's algorithm

BFS uses a queue to process vertices in increasing distance from the starting vertex. This works because traversing any edge increases the distance by exactly one. When edges have different weights, vertices discovered earlier may have greater distances than vertices discovered later. We therefore need a different rule for selecting the next vertex. Dijkstra's algorithm repeatedly selects the vertex with the smallest tentative distance.

<!-- dsa-anchor: from-a-queue-to-a-priority-queue -->

<!-- dsa-anchor: how-dijkstra-works -->


A queue processes vertices in their order of discovery. A minimum-priority queue processes entries according to their priorities. For Dijkstra's algorithm, the priority of a vertex is its tentative distance.

| Algorithm | Storage structure | Next vertex |
| --- | --- | --- |
| BFS | Queue | Earliest discovered |
| Dijkstra | Minimum-priority queue | Smallest tentative distance |

We can implement the priority queue using the binary heap developed in [Heaps](/DSA-Guide/Heaps/).

<!-- dsa-anchor: settling-a-vertex -->

When every edge has a nonnegative weight, Dijkstra can permanently finalise a vertex when it is selected with the smallest tentative distance. We say that the vertex has been settled. Its distance will not improve during the remainder of the algorithm. This is the greedy choice. After settling a vertex, relax every outgoing edge to improve the distances of its neighbours.

<!-- dsa-anchor: following-the-algorithm -->

Return to the weighted graph from Section A. Initially, $A$ has distance 0 and every other vertex has distance infinity. After settling $A$, we discover $B$ with distance 5 and $C$ with distance 2.

~~~tikz Tentative distances after processing A
\begin{tikzpicture}
  \node[dsa node,dsa highlight] (a) at (0,0) {A};
  \node[dsa node] (b) at (2,1.3) {B};
  \node[dsa node] (c) at (2,-1.3) {C};
  \node[dsa node] (d) at (4,0) {D};

  \draw[dsa arrow] (a)--node[above left]{5}(b);
  \draw[dsa arrow] (a)--node[below left]{2}(c);
  \draw[dsa arrow] (c)--node[right]{1}(b);
  \draw[dsa arrow] (b)--node[above right]{3}(d);
  \draw[dsa arrow] (c)--node[below right]{8}(d);

  \node[font=\small] at (0,.65) {$d=0$};
  \node[font=\small] at (2,1.95) {$d=5$};
  \node[font=\small] at (2,-1.95) {$d=2$};
  \node[font=\small] at (4,.65) {$d=\infty$};
\end{tikzpicture}
~~~

Although $B$ was discovered before $C$, $C$ has the smaller tentative distance. We settle $C$ next. Relaxing its outgoing edges improves $B$'s distance to 3 and discovers $D$ with distance 10.

| Vertex settled | $A$ | $B$ | $C$ | $D$ |
| --- | ---: | ---: | ---: | ---: |
| Initial state | 0 | $\infty$ | $\infty$ | $\infty$ |
| $A$ | 0 | 5 | 2 | $\infty$ |
| $C$ | 0 | 3 | 2 | 10 |
| $B$ | 0 | 3 | 2 | 6 |
| $D$ | 0 | 3 | 2 | 6 |

The vertices are settled in increasing order of their shortest distances. The final parent references describe a shortest-path tree.

~~~tikz Shortest-path tree rooted at A
\begin{tikzpicture}
  \node[dsa node,dsa highlight] (a) at (0,0) {A};
  \node[dsa node] (c) at (2,0) {C};
  \node[dsa node] (b) at (4,0) {B};
  \node[dsa node] (d) at (6,0) {D};

  \draw[dsa arrow] (a)--node[above]{2}(c);
  \draw[dsa arrow] (c)--node[above]{1}(b);
  \draw[dsa arrow] (b)--node[above]{3}(d);

  \node[font=\small] at (0,-.65) {$d=0$};
  \node[font=\small] at (2,-.65) {$d=2$};
  \node[font=\small] at (4,-.65) {$d=3$};
  \node[font=\small] at (6,-.65) {$d=6$};
\end{tikzpicture}
~~~

As in BFS, we can reconstruct a path by following parent references backwards and reversing the resulting sequence.

### Why the greedy choice is safe

Let $S$ be the set of settled vertices.

Assume that every vertex in $S$ already has its correct shortest distance.

Let $u$ be the unsettled vertex with the smallest tentative distance.

We want to show that settling $u$ is safe.

Suppose there is a path to $u$ whose total weight is smaller than its current tentative distance.

Follow this path from the starting vertex until it first leaves $S$.

Let $x$ be the last settled vertex before leaving $S$, and let $y$ be the first unsettled vertex.

~~~tikz A hypothetical cheaper path must leave the settled set
\begin{tikzpicture}
  \draw[dsa edge,dashed,rounded corners=12pt]
    (-.65,-.8) rectangle (3.1,1.1);

  \node[font=\small] at (1.2,1.45)
    {Settled set $S$};

  \node[dsa node,dsa highlight] (s) at (0,0) {$s$};
  \node[dsa node,dsa highlight] (x) at (2.4,0) {$x$};
  \node[dsa node] (y) at (4.3,0) {$y$};
  \node[dsa node] (u) at (6.5,0) {$u$};

  \draw[dsa arrow,dashed] (s)--(x);
  \draw[dsa arrow] (x)--node[above]{$w(x,y)$}(y);
  \draw[dsa arrow,dashed] (y)--(u);

  \node[font=\small] at (4.3,-.7)
    {First unsettled vertex};
\end{tikzpicture}
~~~

Since $x$ is settled, its shortest distance is already known.

The edge from $x$ to $y$ was relaxed when $x$ was processed. Consequently, the tentative distance to $y$ cannot exceed the cost of the hypothetical path's prefix ending at $y$.

Every remaining edge has a nonnegative weight.

The cost of that prefix therefore cannot exceed the cost of the complete path to $u$.

If the complete path were cheaper than the current distance to $u$, we would have

$$
\operatorname{dist}[y]
<
\operatorname{dist}[u].
$$

But $u$ was chosen because it had the smallest tentative distance among all unsettled vertices. This is a contradiction.

Therefore, no cheaper path to $u$ exists, and its distance can be finalised.

The starting vertex has shortest distance zero. Repeating this argument establishes the correctness of every subsequent settlement.

::: note
The proof relies on nonnegative edge weights. It does not require every edge weight to be strictly positive. Edges with weight zero are allowed.
:::

<!-- dsa-anchor: updating-priorities -->

### Priority updates and the algorithm

A vertex's tentative distance may improve while it is waiting in the priority queue.

For example, $B$ is initially inserted with distance 5 and later improves to distance 3. A binary heap can support changing priorities, but standard library priority queues do not usually provide a direct decrease-key operation. A simpler approach is to insert the improved entry and leave the old entry in the heap.

~~~tikz Inserting an improved distance leaves an outdated entry
\begin{tikzpicture}
  \node[font=\small,anchor=east] at (-.5,1)
    {Before};

  \node[dsa cell,minimum width=1.6cm]
    at (0,1) {$(5,B)$};

  \node[font=\small,anchor=east] at (-.5,-.3)
    {After};

  \node[dsa cell,dsa highlight,minimum width=1.6cm]
    at (0,-.3) {$(3,B)$};

  \node[dsa cell,minimum width=1.6cm]
    at (1.8,-.3) {$(5,B)$};

  \node[font=\small] at (0,-1)
    {Current};

  \node[font=\small] at (1.8,-1)
    {Outdated};
\end{tikzpicture}
~~~

When an entry is removed, compare its stored distance with the current distance array. If they differ, the entry is outdated and can be ignored. This is often called lazy deletion.

<!-- dsa-anchor: the-algorithm -->

~~~pseudocode
FUNCTION dijkstra(adj,start)
    dist ← V entries of INFINITY
    parent ← V entries of NONE

    dist[start] ← 0
    pq ← MIN_HEAP containing (0,start)

    WHILE NOT pq.EMPTY()
        (cost,u) ← pq.POP_MIN()

        IF cost ≠ dist[u]
            CONTINUE

        FOR EACH (v,weight) IN adj[u]
            candidate ← cost + weight

            IF candidate < dist[v]
                dist[v] ← candidate
                parent[v] ← u
                pq.PUSH((candidate,v))

    RETURN (dist,parent)
~~~

The distance comparison removes outdated heap entries. A current entry settles its vertex, after which its outgoing edges are examined. A separate settled array is unnecessary in this implementation.

<!-- dsa-anchor: why-negative-weights-cause-problems -->

### Limitations and complexity

Consider the following graph.

~~~tikz A negative edge invalidates Dijkstra's permanent choice
\begin{tikzpicture}
  \node[dsa node,dsa highlight] (a) at (0,0) {A};
  \node[dsa node] (b) at (4,0) {B};
  \node[dsa node] (c) at (2,-1.7) {C};

  \draw[dsa arrow] (a)--node[above]{2}(b);
  \draw[dsa arrow] (a)--node[below left]{5}(c);

  \draw[dsa arrow,dsaamberedge,very thick]
    (c)--node[below right]{$-10$}(b);
\end{tikzpicture}
~~~

Dijkstra's greedy rule would settle $B$ with distance 2 before processing $C$.

However, travelling through $C$ gives a cheaper route:

$$
5-10=-5.
$$

The cost decreases after passing through $C$. The nonnegative-weight assumption used in our proof no longer holds. The lazy-heap implementation may reopen previously processed vertices on some graphs with negative edges, but its settlement guarantee and running-time analysis no longer apply. We therefore need a different algorithm when negative edge weights are permitted.

<!-- dsa-anchor: time-and-space -->

Initialising the distance and parent arrays takes $\Theta(V)$ time. Each settled vertex examines its outgoing adjacency list once.

Across the entire graph, at most $E$ directed edges are examined. Each successful relaxation inserts one heap entry. Including the initial entry, there are at most $E+1$ insertions. The heap can therefore contain $O(E+1)$ entries, and each heap operation takes $O(\log(E+2))$ time.

The total running time is

$$
O(V+(E+1)\log(E+2)).
$$

For a simple graph, this is commonly written as

$$
O((V+E)\log(V+1)).
$$

The distance and parent arrays require $O(V)$ space, while the lazy priority queue may require $O(E+1)$ space. The total auxiliary space is $O(V+E)$.

::: note
Dijkstra can also be implemented without a heap by scanning all unsettled vertices to find the next minimum. This takes $O(V^2)$ time for a simple graph and can be useful for dense graphs.
:::

## C. Bellman–Ford

Dijkstra's algorithm relies on being able to finalise a vertex's distance permanently. Negative edge weights remove that guarantee. Bellman–Ford instead allows every distance estimate to improve repeatedly. Rather than selecting the next vertex using a priority queue, it repeatedly examines the entire edge list.

<!-- dsa-anchor: repeated-relaxation -->

### Relaxation and negative cycles

Relaxing an edge from $u$ to $v$ attempts the update

$$
\operatorname{dist}[v]
\leftarrow
\min(\operatorname{dist}[v],
\operatorname{dist}[u]+w(u,v)).
$$

A single relaxation can extend a known route by one edge.

Use the following graph.

~~~tikz A path containing a negative edge
\begin{tikzpicture}
  \node[dsa node,dsa highlight] (a) at (0,0) {A};
  \node[dsa node] (b) at (2,0) {B};
  \node[dsa node] (c) at (4,0) {C};
  \node[dsa node] (d) at (6,0) {D};

  \draw[dsa arrow] (a)--node[above]{4}(b);
  \draw[dsa arrow] (b)--node[above]{$-2$}(c);
  \draw[dsa arrow] (c)--node[above]{3}(d);
\end{tikzpicture}
~~~

Suppose the edges are examined in reverse order:

- $C \to D$
- $B \to C$
- $A \to B$

During the first pass, only $A \to B$ can improve a distance. During the second pass, $B \to C$ can improve another distance. During the third pass, $C \to D$ can complete the route.

| Pass | $A$ | $B$ | $C$ | $D$ |
| --- | ---: | ---: | ---: | ---: |
| Initial state | 0 | $\infty$ | $\infty$ | $\infty$ |
| 1 | 0 | 4 | $\infty$ | $\infty$ |
| 2 | 0 | 4 | 2 | $\infty$ |
| 3 | 0 | 4 | 2 | 5 |

Each pass extends the distance information further through the graph. If the edges were examined in the opposite order, all three improvements could occur during the first pass. The order affects how quickly improvements propagate, but not the final result.

<!-- dsa-anchor: how-many-passes-are-needed -->

After one complete pass, every route containing at most one edge has had an opportunity to improve the distance array. After two passes, every route containing at most two edges has had that opportunity. More generally, after $k$ passes, the distance estimate for each vertex is no greater than the cost of any route to it containing at most $k$ edges.

In-place updates may also discover longer routes during the same pass. If no reachable negative cycle exists, a shortest route can always be chosen without repeated vertices. Any repeated vertex would identify a closed part of the route. Removing that part cannot increase the cost if its total weight is nonnegative. A path containing no repeated vertices can contain at most $V$ vertices.

~~~tikz A simple path through V vertices contains V minus one edges
\begin{tikzpicture}
  \node[dsa node] (a) at (0,0) {$v_1$};
  \node[dsa node] (b) at (1.7,0) {$v_2$};
  \node[dsa node] (c) at (3.4,0) {$v_3$};
  \node at (4.7,0) {$\cdots$};
  \node[dsa node] (d) at (6,0) {$v_V$};

  \draw[dsa arrow] (a)--(b);
  \draw[dsa arrow] (b)--(c);
  \draw[dsa arrow,dashed] (c)--(d);

  \node[font=\small] at (3,-.8)
    {$V$ vertices, $V-1$ edges};
\end{tikzpicture}
~~~

Therefore, a shortest path requires at most

$$
V-1
$$

edges.

After $V-1$ complete passes, every finite shortest distance must have been discovered, provided no reachable negative cycle exists.

<!-- dsa-anchor: stopping-early -->

Suppose an entire pass finishes without improving any distance.

Every edge already satisfies

$$
\operatorname{dist}[v]
\leq
\operatorname{dist}[u]+w(u,v)
$$

whenever $u$ is reachable.

Repeating the same relaxations cannot produce a different result. The algorithm can therefore stop early.

<!-- dsa-anchor: negative-cycles -->

<!-- dsa-anchor: negative-cycles-and-the-algorithm -->


::: definition Negative cycle
A negative cycle is a directed cycle whose total edge weight is negative.
:::

~~~tikz A reachable negative cycle
\begin{tikzpicture}
  \node[dsa node,dsa highlight] (a) at (0,0) {A};
  \node[dsa node] (b) at (2,0) {B};
  \node[dsa node] (c) at (4,0) {C};
  \node[dsa node] (d) at (6,0) {D};

  \draw[dsa arrow] (a)--node[above]{2}(b);

  \draw[dsa arrow,dsaamberedge,very thick]
    (b) to[bend left=30] node[above]{1}(c);

  \draw[dsa arrow,dsaamberedge,very thick]
    (c) to[bend left=30] node[below]{$-3$}(b);

  \draw[dsa arrow] (c)--node[above]{4}(d);

  \node[font=\small] at (3,-1.3)
    {Cycle weight: $1-3=-2$};
\end{tikzpicture}
~~~

Each traversal of the cycle reduces the accumulated cost by 2. Starting from $A$, we can reach $B$ with cost 2. After traversing the cycle once, we return to $B$ with cost 0. After traversing it again, the cost becomes $-2$.

After $k$ traversals, the cost is

$$
2-2k.
$$

There is no smallest finite cost. We can make the route arbitrarily cheap by repeating the cycle. The same problem affects any vertex reachable from the cycle, including $D$.

<!-- dsa-anchor: detecting-a-negative-cycle -->

Without a reachable negative cycle, $V-1$ passes are sufficient. We can therefore perform one additional check. If any edge from a reachable vertex can still improve a distance, a reachable negative cycle must exist. The reachability condition matters. A negative cycle in a disconnected part of the graph cannot affect distances from our starting vertex.

<!-- dsa-anchor: the-algorithm-2 -->

~~~pseudocode
FUNCTION bellman_ford(V,edges,start)
    dist ← V entries of INFINITY
    parent ← V entries of NONE

    dist[start] ← 0

    REPEAT V-1 TIMES
        changed ← false

        FOR EACH (u,v,weight) IN edges
            IF dist[u] ≠ INFINITY
                candidate ← dist[u] + weight

                IF candidate < dist[v]
                    dist[v] ← candidate
                    parent[v] ← u
                    changed ← true

        IF NOT changed
            BREAK

    FOR EACH (u,v,weight) IN edges
        IF dist[u] ≠ INFINITY
            IF dist[u] + weight < dist[v]
                RETURN NONE

    RETURN (dist,parent)
~~~

This implementation reports whether a reachable negative cycle exists. It does not identify every vertex affected by that cycle. Vertices that cannot be reached from the cycle may still have finite shortest distances.

### Time and space

Initialising the distance and parent arrays takes $\Theta(V)$ time. Each pass examines $E$ edges. There are at most $V-1$ relaxation passes, followed by one final check.

The total running time is

$$
O(V+VE).
$$

This is commonly written as $O(VE)$ when the graph contains at least one edge. The distance and parent arrays require $O(V)$ auxiliary space.

The algorithm uses an edge list because each pass examines every edge rather than the neighbours of one particular vertex.
## D. Choosing a shortest-path algorithm

The most appropriate shortest-path algorithm depends on the properties of the graph. Different assumptions allow us to process vertices and edges in different orders.

<!-- dsa-anchor: shortest-paths-in-a-dag -->


A directed acyclic graph has a topological ordering. Every edge points from an earlier vertex in the ordering to a later vertex.

~~~tikz A weighted DAG in topological order
\begin{tikzpicture}
  \node[dsa node] (a) at (0,0) {A};
  \node[dsa node] (b) at (2,0) {B};
  \node[dsa node] (c) at (4,0) {C};
  \node[dsa node] (d) at (6,0) {D};

  \draw[dsa arrow] (a)--node[below]{4}(b);
  \draw[dsa arrow] (b)--node[below]{$-2$}(c);
  \draw[dsa arrow] (c)--node[below]{3}(d);

  \draw[dsa arrow]
    (a) to[bend left=35] node[above]{5}(c);
\end{tikzpicture}
~~~

If we process vertices in topological order, every possible predecessor of a vertex is processed before the vertex itself. By the time we reach a vertex, all incoming edges from reachable predecessors have already been relaxed. Its shortest distance is therefore known.

~~~pseudocode
FUNCTION dag_shortest_paths(adj,start)
    order ← TOPOLOGICAL_SORT(adj)

    dist ← V entries of INFINITY
    parent ← V entries of NONE
    dist[start] ← 0

    FOR EACH u IN order
        IF dist[u] = INFINITY
            CONTINUE

        FOR EACH (v,weight) IN adj[u]
            RELAX(u,v,weight,dist,parent)

    RETURN (dist,parent)
~~~

Unlike Dijkstra's algorithm, this approach permits negative edge weights. A DAG cannot contain a negative cycle because it cannot contain any directed cycle. Topological sorting takes $O(V+E)$ time. Processing the vertices and relaxing every edge takes another $O(V+E)$ time.

The complete algorithm therefore takes

$$
\Theta(V+E)
$$

time and $O(V)$ auxiliary space.

<!-- dsa-anchor: comparing-the-algorithms -->

| Algorithm | Graph requirement | Time |
| --- | --- | --- |
| BFS | Unweighted or equal positive edge weights | $O(V+E)$ |
| DAG shortest paths | Directed acyclic graph | $\Theta(V+E)$ |
| Dijkstra | Nonnegative edge weights | $O((V+E)\log(V+1))$ |
| Bellman–Ford | Negative edges permitted | $O(V+VE)$ |

The Dijkstra bound assumes a simple graph and a binary heap. Bellman–Ford can also detect negative cycles reachable from the starting vertex.

All four algorithms maintain distance information. Their main difference is the order in which they examine vertices and edges.

~~~context
{"title":"Network routes","paragraphs":["Routing software represents links and their costs before selecting a route. OSPF calculates a shortest-path tree from a network's link-state information using Dijkstra's algorithm.","A network cost is a value used to compare candidate routes. It need not be physical distance."],"reference":{"label":"RFC 2328: OSPF","url":"https://www.rfc-editor.org/rfc/rfc2328.html"},"image":"router","caption":"Ethernet connection ports on a home ADSL modem-router."}
~~~

Try [VisuAlgo single-source shortest paths](https://visualgo.net/en/sssp). NetworkX also provides [shortest-path functions](https://networkx.org/documentation/stable/reference/algorithms/shortest_paths.html).

## E. Implementations

We use the graph representations introduced in [Representing connections](/DSA-Guide/Representing-Connections/). Dijkstra uses a weighted adjacency list containing pairs of the form `(neighbour, weight)`. Bellman–Ford uses an edge list containing triples of the form `(source, destination, weight)`. Both algorithms return a distance array and a parent array. Bellman–Ford returns no result if a reachable negative cycle exists.

### C++17

~~~cpp
#include <bits/stdc++.h>
using namespace std;

using ll = long long;

const ll INF = 1LL << 60;

using Graph = vector<vector<pair<int, ll>>>;
using Result = pair<vector<ll>, vector<int>>;

struct Edge {
    int from;
    int to;
    ll weight;
};

Result dijkstra(const Graph& adj, int start) {
    int n = adj.size();

    vector<ll> dist(n, INF);
    vector<int> parent(n, -1);

    using Entry = pair<ll, int>;

    priority_queue<
        Entry,
        vector<Entry>,
        greater<Entry>
    > pq;

    dist[start] = 0;
    pq.push({0, start});

    while (!pq.empty()) {
        auto [cost, u] = pq.top();
        pq.pop();

        if (cost != dist[u]) {
            continue;
        }

        for (auto [v, weight] : adj[u]) {
            ll candidate = cost + weight;

            if (candidate < dist[v]) {
                dist[v] = candidate;
                parent[v] = u;
                pq.push({candidate, v});
            }
        }
    }

    return {dist, parent};
}

optional<Result> bellman_ford(
    int n,
    const vector<Edge>& edges,
    int start
) {
    vector<ll> dist(n, INF);
    vector<int> parent(n, -1);

    dist[start] = 0;

    for (int pass = 0; pass < n - 1; pass++) {
        bool changed = false;

        for (auto [u, v, weight] : edges) {
            if (dist[u] == INF) {
                continue;
            }

            ll candidate = dist[u] + weight;

            if (candidate < dist[v]) {
                dist[v] = candidate;
                parent[v] = u;
                changed = true;
            }
        }

        if (!changed) {
            break;
        }
    }

    for (auto [u, v, weight] : edges) {
        if (dist[u] != INF &&
            dist[u] + weight < dist[v]) {
            return nullopt;
        }
    }

    return Result{dist, parent};
}

vector<int> reconstruct_path(
    const vector<ll>& dist,
    const vector<int>& parent,
    int target
) {
    if (dist[target] == INF) {
        return {};
    }

    vector<int> path;

    for (int u = target; u != -1; u = parent[u]) {
        path.push_back(u);
    }

    reverse(path.begin(), path.end());

    return path;
}
~~~

~~~cpp-test
int main() {
    vector<Edge> edges{
        {0, 1, 5},
        {0, 2, 2},
        {2, 1, 1},
        {1, 3, 3},
        {2, 3, 8}
    };

    Graph adj(5);

    for (auto [u, v, weight] : edges) {
        adj[u].push_back({v, weight});
    }

    auto [dist, parent] = dijkstra(adj, 0);

    vector<ll> expected{0, 3, 2, 6, INF};

    assert(dist == expected);

    // Reconstruct a shortest path.
    assert((reconstruct_path(dist, parent, 3)
            == vector<int>{0, 2, 1, 3}));

    // Unreachable vertex.
    assert(reconstruct_path(dist, parent, 4).empty());

    // Path from the starting vertex to itself.
    assert((reconstruct_path(dist, parent, 0)
            == vector<int>{0}));

    // Bellman-Ford agrees with Dijkstra.
    auto result = bellman_ford(5, edges, 0);

    assert(result.has_value());
    assert(result->first == expected);

    assert((reconstruct_path(
        result->first, result->second, 3
    ) == vector<int>{0, 2, 1, 3}));

    // Negative edge without a negative cycle.
    auto negative = bellman_ford(3, {
        {0, 1, 2},
        {0, 2, 5},
        {2, 1, -10}
    }, 0);

    assert(negative.has_value());
    assert(negative->first[1] == -5);

    // Reachable negative cycle.
    assert(!bellman_ford(3, {
        {0, 1, 1},
        {1, 2, -2},
        {2, 1, 0}
    }, 0));

    // Unreachable negative cycle.
    auto unreachable = bellman_ford(3, {
        {1, 2, -2},
        {2, 1, 0}
    }, 0);

    assert(unreachable.has_value());
    assert((unreachable->first
            == vector<ll>{0, INF, INF}));

    // Zero-weight edges.
    Graph zero(3);
    zero[0].push_back({1, 0});
    zero[1].push_back({2, 0});

    assert((dijkstra(zero, 0).first
            == vector<ll>{0, 0, 0}));

    // Single vertex.
    Graph single(1);

    assert((dijkstra(single, 0).first
            == vector<ll>{0}));

    assert((bellman_ford(1, {}, 0)->first
            == vector<ll>{0}));
}
~~~

The C++ priority queue stores pairs containing a distance and a vertex. Using `greater<Entry>` makes it a minimum-priority queue. Pairs are compared by their first component, with the second component breaking ties. The `optional<Result>` return type allows Bellman–Ford to distinguish between a successful search and a reachable negative cycle.

We use `long long` for edge weights and accumulated distances. The infinity sentinel assumes that every finite distance is smaller than `INF`, and that all intermediate distance calculations fit within the range of `long long`.

### Python

~~~python
import heapq

INF = float("inf")


def dijkstra(adj, start):
    n = len(adj)

    dist = [INF] * n
    parent = [-1] * n

    dist[start] = 0
    pq = [(0, start)]

    while pq:
        cost, u = heapq.heappop(pq)

        if cost != dist[u]:
            continue

        for v, weight in adj[u]:
            candidate = cost + weight

            if candidate < dist[v]:
                dist[v] = candidate
                parent[v] = u

                heapq.heappush(pq, (candidate, v))

    return dist, parent


def bellman_ford(n, edges, start):
    dist = [INF] * n
    parent = [-1] * n

    dist[start] = 0

    for _ in range(n - 1):
        changed = False

        for u, v, weight in edges:
            if dist[u] == INF:
                continue

            candidate = dist[u] + weight

            if candidate < dist[v]:
                dist[v] = candidate
                parent[v] = u
                changed = True

        if not changed:
            break

    for u, v, weight in edges:
        if dist[u] != INF:
            if dist[u] + weight < dist[v]:
                return None

    return dist, parent


def reconstruct_path(dist, parent, target):
    if dist[target] == INF:
        return []

    path = []
    u = target

    while u != -1:
        path.append(u)
        u = parent[u]

    path.reverse()

    return path
~~~

~~~python-test
edges = [
    (0, 1, 5),
    (0, 2, 2),
    (2, 1, 1),
    (1, 3, 3),
    (2, 3, 8)
]

adj = [[] for _ in range(5)]

for u, v, weight in edges:
    adj[u].append((v, weight))

dist, parent = dijkstra(adj, 0)

expected = [0, 3, 2, 6, INF]

assert dist == expected

# Reconstruct a shortest path.
assert reconstruct_path(dist, parent, 3) == [0, 2, 1, 3]

# Unreachable vertex.
assert reconstruct_path(dist, parent, 4) == []

# Path to the starting vertex.
assert reconstruct_path(dist, parent, 0) == [0]

# Bellman-Ford agrees with Dijkstra.
bf_dist, bf_parent = bellman_ford(5, edges, 0)

assert bf_dist == expected
assert reconstruct_path(
    bf_dist, bf_parent, 3
) == [0, 2, 1, 3]

# Negative edge without a negative cycle.
negative = bellman_ford(3, [
    (0, 1, 2),
    (0, 2, 5),
    (2, 1, -10)
], 0)

assert negative[0][1] == -5

# Reachable negative cycle.
assert bellman_ford(3, [
    (0, 1, 1),
    (1, 2, -2),
    (2, 1, 0)
], 0) is None

# Unreachable negative cycle.
unreachable = bellman_ford(3, [
    (1, 2, -2),
    (2, 1, 0)
], 0)

assert unreachable[0] == [0, INF, INF]

# Zero-weight edges.
zero = [
    [(1, 0)],
    [(2, 0)],
    []
]

assert dijkstra(zero, 0)[0] == [0, 0, 0]

# Single vertex.
assert dijkstra([[]], 0)[0] == [0]
assert bellman_ford(1, [], 0)[0] == [0]
~~~

Python's `heapq` module implements a minimum heap. Tuples are compared in lexicographic order, so the distance determines which entry is removed first. Python integers can grow beyond fixed machine-word sizes, and `float("inf")` provides a convenient representation for an undiscovered distance. Both implementations assume valid vertex indices and a valid starting vertex. Dijkstra requires nonnegative edge weights.

<!-- dsa-anchor: complexity -->

| Algorithm | Time | Auxiliary space |
| --- | --- | --- |
| Dijkstra | $O(V+(E+1)\log(E+2))$ | $O(V+E)$ |
| Bellman–Ford | $O(V+VE)$ | $O(V)$ |
| Path reconstruction | $\Theta(k)$ | $O(k)$ |

Here $k$ is the number of vertices in the reconstructed path. These bounds exclude storage occupied by the graph itself.

---

Shortest-path algorithms improve distance estimates through relaxation. Dijkstra uses a greedy choice to determine when a distance can be finalised. Bellman–Ford repeatedly relaxes edges when such a permanent choice cannot be justified. So far, our graph algorithms have mainly considered how vertices can be reached and the cost of reaching them.

In the next chapter, [Disjoint-set union](/DSA-Guide/Disjoint-Set-Union/), we will develop a data structure that maintains connected groups as new connections are added. This will later help us construct minimum spanning trees efficiently.