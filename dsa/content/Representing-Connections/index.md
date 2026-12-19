---
title: Representing connections
group: Algorithms
order: 17
description: Store relationships using edge lists, adjacency matrices and adjacency lists before studying graph algorithms.
---

We can represent connections using edge lists, matrices or adjacency lists.

A diagram of roads tells us which locations are joined; a matrix can record the same information as a table. For a computer, choosing how to store the connections is itself an algorithm-design decision. A table answers an individual connection question directly, while a list of neighbours makes it easier to inspect all roads leaving a location.

Imagine we have five computers, A, $B$, $C$, $D$ and $E$, on a network with direct connections between some of them. We might want to check whether A is connected directly to $C$, find the computers that can receive data directly from $B$, or work out how much memory we need to represent the network.

~~~tikz Five computers A through E, with connections AB, AC, BC and BD; E has no connections
\begin{tikzpicture}
\node[dsa node] (a) at (0,1.3) {A};
\node[dsa node] (b) at (2,1.3) {B};
\node[dsa node] (c) at (0,0) {C};
\node[dsa node] (d) at (2,0) {D};
\node[dsa node] (e) at (4,0.65) {E};
\draw[dsa edge] (a)--(b) (a)--(c) (b)--(c) (b)--(d);
\end{tikzpicture}
~~~

We've already seen arrays and maps, and we can use either in several ways to represent exactly the same connections. What I'd like to focus on is how that choice changes the work involved in answering each question.

## A. Storing connections

Each computer is a node, also called a vertex. Each direct connection is an edge. Two nodes connected by an edge are neighbours. A node with no neighbours, such as $E$, is isolated.

Let $V$ denote the number of nodes and $E$ the number of edges (here the mathematical symbol $E$ counts edges, rather than naming computer $E$). This example has five nodes and four edges.

For now, we'll use connections in both directions, with no connections from a node back to itself and at most one connection between any pair. Later we'll give connections a direction and attach values to them.

A tree is one particular arrangement of nodes and edges. As seen in [Tree structure](/DSA-Guide/Trees/Structure/), a tree is connected and has no cycles. A general network may have loops of connections and isolated nodes. We will study the algorithms that use these connections in the Graphs chapter.

## B. Edge lists

The most direct way to record the network is to write down each connected pair. This is called an edge list.

~~~tikz An edge list containing pairs AB, AC, BC and BD
\begin{tikzpicture}
\foreach \i/\u/\v in {0/A/B,1/A/C,2/B/C,3/B/D}{
  \node[dsa index] at (-.9,-.65*\i) {\i};
  \node[dsa cell,minimum width=1cm] at (0,-.65*\i) {\u};
  \node[dsa cell,minimum width=1cm] at (1,-.65*\i) {\v};
}
\node[dsa index] at (0,.6) {First};
\node[dsa index] at (1,.6) {Second};
\end{tikzpicture}
~~~

The order of pairs is unimportant. For two-way connections, (A,$B$) and ($B$,A) describe the same edge; store it once. We also keep a separate list of nodes, because $E$ never appears in an edge.

~~~pseudocode
nodes ← [A, B, C, D, E]
edges ← [(A,B), (A,C), (B,C), (B,D)]
~~~

::: example Neighbours of B
Read every pair. AB gives A, AC does not involve $B$, BC gives $C$, and BD gives $D$. Therefore $B$ has neighbours A, $C$ and $D$.

Even if $B$ has only one neighbour, we may need to read every pair to find it. This takes $O(E)$ time. If instead we want to process every connection, the edge list is already in the form we need.
:::

We store $E$ pairs and $V$ node records, using $O(V+E)$ space. When all node IDs are consecutive integers, we can store only the node count and the pairs.

## C. Adjacency matrices

An adjacency matrix records connections in a table indexed by two vertices.

Consider a connectivity matrix. In an unweighted network, use a 1 if a direct connection exists and a 0 if it does not. A row represents the starting vertex and a column represents the destination. Reading one row is like reading all the possible next moves from one location.

::: why Two-step connections

Matrix multiplication gives a useful mathematical connection. Let $A$ be a zero-one adjacency matrix. The entry in row $i$, column $j$ of $A^2$ is

$$
(A^2)_{ij}=\sum_{k=0}^{V-1} A_{ik}A_{kj}.
$$

Here $V$ is the number of vertices. Each product equals 1 precisely when the two edges through intermediate vertex $k$ both exist. Adding the products counts the two-edge walks from $i$ to $j$. A walk may repeat vertices; it need not be a simple path. Higher powers count longer walks in the same way. This is a direct connection between matrix algebra and graph traversal, although BFS is usually a more direct way to find an unweighted shortest path.

:::


Can we check a connection without searching the edge list? Give each node an index: A is 0, $B$ is 1, $C$ is 2, $D$ is 3 and $E$ is 4. Use a two-dimensional array $M$ with one row and one column per node.

::: definition Adjacency matrix
`M[u][v]` is 1 when a direct connection from $u$ to $v$ exists and 0 otherwise.
:::

~~~tikz Symmetric five by five adjacency matrix, with ones for AB, AC, BC and BD in both directions and a zero row for E
\begin{tikzpicture}
\foreach \i/\name in {0/A,1/B,2/C,3/D,4/E}{
  \node[dsa index] at (\i*.7,.65) {\name};
  \node[dsa index] at (-.65,-\i*.65) {\name};
}
\foreach \r/\vals in {0/{0,1,1,0,0},1/{1,0,1,1,0},2/{1,1,0,0,0},3/{0,1,0,0,0},4/{0,0,0,0,0}}{
  \foreach \v [count=\c from 0] in \vals {
    \ifnum\v=1
      \node[dsa cell,dsa highlight,minimum width=.7cm,minimum height=.65cm] at (\c*.7,-\r*.65) {\v};
    \else
      \node[dsa cell,minimum width=.7cm,minimum height=.65cm] at (\c*.7,-\r*.65) {\v};
    \fi
  }
}
\end{tikzpicture}
~~~

A is connected to $C$ because `M[0][2]` is 1. $C$ is not connected to $D$ because `M[2][3]` is 0. Every connection is two-way, so `M[u][v]` equals `M[v][u]`. The matrix is symmetric across its main diagonal. The diagonal contains zeros because no node connects to itself.

Build the matrix from the edge list:

~~~pseudocode
M ← V independent rows, each containing V zeros
FOR EACH (u, v) IN edges
    M[u][v] ← 1
    M[v][u] ← 1
~~~

Creating the matrix writes $V^2$ zeros, even if the network has no edges. Checking any particular connection takes $O(1)$ time because both indices are known. Finding all neighbours of $u$ requires reading row $u$, which takes $\Theta(V)$ time. The matrix occupies $\Theta(V^2)$ space.

The [Two-dimensional arrays lesson](/DSA-Guide/Arrays/Two-Dimensional/) explains why each row must be independent, especially in Python.

## D. Adjacency lists

An adjacency list stores the neighbours of each vertex.

The matrix reserves a position for every possible connection. Most positions may be zero. Instead, keep a separate collection of existing neighbours for each node.

~~~tikz Adjacency list with A connected to B and C, B to A C and D, C to A and B, D to B, and E empty
\begin{tikzpicture}
\foreach \i/\name in {0/A,1/B,2/C,3/D,4/E}{
  \node[dsa cell,minimum width=.7cm] (r\i) at (0,-.75*\i) {\name};
}
\foreach \i/\j/\name in {0/0/B,0/1/C,1/0/A,1/1/C,1/2/D,2/0/A,2/1/B,3/0/B}{
  \node[dsa cell,minimum width=.7cm] at (1.6+.7*\j,-.75*\i) {\name};
}
\foreach \i in {0,1,2,3}{\draw[dsa arrow] (r\i.east)--(1.22,-.75*\i);}
\node[dsa index] at (1.6,-3) {empty};
\draw[dsa arrow] (r4.east)--(1.1,-3);
\end{tikzpicture}
~~~

This representation is called an adjacency list. The word list describes the collection of neighbours; it does not require a linked list. A nested vector or Python `list` is usually sufficient.

~~~pseudocode
adj ← V independent empty lists
FOR EACH (u, v) IN edges
    APPEND v TO adj[u]
    APPEND u TO adj[v]
~~~

The degree of a node $u$, written $\deg(u)$, is the number of edges connected to it in our two-way network. Here $B$ has degree 3. Reading all its neighbours takes $\Theta(\deg(u))$ work for its entries, plus constant work to access the list. Every edge creates two neighbour entries, so the total number of entries is $2E$. The outer array has $V$ positions, giving $O(V+E)$ storage.

### Labels and indices

Real node labels may be strings, such as computer names. A map can associate each label with a unique integer index. Keep both the original list of labels and the map so that we can translate in either direction.

Alternatively, use a map from labels directly to neighbour lists. For example, `adj["B"]` can hold ["A","$C$","$D$"]. Create an empty entry for $E$ as well.

### Neighbour sets

If a program frequently asks whether two nodes are connected, it can use a hash set instead of an array for each node's neighbours. Membership then takes expected $O(1)$ time under the usual hashing assumptions, with extra storage overhead. Use a neighbour map when each connection also needs associated information.

~~~context
{"title":"NetworkX adjacency","paragraphs":["A Python program analysing a computer network can use NetworkX, a library for working with connected data. NetworkX stores adjacency information in dictionaries: a node identifies a dictionary of its neighbours, and each neighbour entry can hold connection information such as a cost.","This combines the map operations from the Hash Tables chapter with the idea of keeping a separate collection of neighbours for every node."],"reference":{"label":"NetworkX: graph representation","url":"https://networkx.org/documentation/stable/reference/introduction.html"}}
~~~

## E. Direction and cost

Edges can have a direction and a weight.

### Directed connections

A connection need not work in both directions. For example, a webpage may link to another webpage without a link back. This is called a directed edge.

~~~tikz Directed edges A to B and B to C, without reverse connections
\begin{tikzpicture}
\node[dsa node] (a) at (0,0) {A};
\node[dsa node] (b) at (2,0) {B};
\node[dsa node] (c) at (4,0) {C};
\draw[dsa arrow] (a)--(b);
\draw[dsa arrow] (b)--(c);
\end{tikzpicture}
~~~

For an edge ($u$,$v$), write only `M[u][v]` or append $v$ only to `adj[u]`. Do not automatically add the reverse edge. Row $u$ describes outgoing connections. A directed adjacency matrix need not be symmetric, and the total number of outgoing neighbour entries is $E$, not $2E$.

### Weighted connections

A connection can also store a number, called its weight. It might represent a travel time, network cost or distance. Store the weight alongside the endpoints.

| Representation | Example of an edge from A to $B$ with weight 5 |
| --- | --- |
| Edge list | (A,$B$,5) |
| Adjacency list | `adj[A]` contains ($B$,5) |
| Adjacency matrix | `M[A][B] = 5` |

For weighted matrices, use a separate missing-edge marker such as `NONE`, rather than zero, because a real connection may have weight zero. Negative weights can also be represented; whether an algorithm accepts them is a separate question.

~~~tikz Three weighted directed connections, A to B cost five, B to C cost zero, A to C cost eight
\begin{tikzpicture}
\node[dsa node] (a) at (0,0) {A};
\node[dsa node] (b) at (2,1.3) {B};
\node[dsa node] (c) at (4,0) {C};
\draw[dsa arrow] (a)--node[above left]{5}(b);
\draw[dsa arrow] (b)--node[above right]{0}(c);
\draw[dsa arrow] (a)--node[below]{8}(c);
\end{tikzpicture}
~~~

~~~context
{"title":"Internet routing","image":"router","caption":"The Ethernet ports of a home ADSL modem-router.","paragraphs":["When data travels across networks, routers decide where to send each packet next. In networks using the OSPF routing protocol, routers exchange information about links to build a shared description of network topology.","OSPF represents routers and networks as nodes connected by directed edges with costs. It calculates routes from this stored topology. The costs are part of the connection data, which is why weighted representations are useful."],"reference":{"label":"RFC 2328: OSPF version 2","url":"https://www.rfc-editor.org/rfc/rfc2328.html"}}
~~~

### Special connections

A self-loop connects a node to itself. If allowed, it uses a diagonal matrix position or a neighbour entry referring to the same node. Our undirected examples store such an entry once. Repeated edges between the same two nodes require a convention: an edge list can store several records, while a single matrix cell cannot distinguish them unless it stores a collection or count. The following conversion routines assume at most one edge per ordered pair, and no self-loops, so no information is lost.

## F. Comparing representations

The best representation depends on the number of edges and the operations needed.

For $V$ nodes with no self-loops, each node could connect to $V-1$ others. That gives $V(V-1)$ possible ordered pairs. In a two-way network each pair would be counted twice, so at most $V(V-1)/2$ distinct edges are possible.

A sparse network has relatively few edges compared with its possible connections. A dense network has many. A matrix can be convenient for a dense network or frequent direct connection checks. An adjacency list avoids reserving space for absent edges.

::: example Storage counts
A two-way network with 1000 nodes and 1500 edges needs 1500 pairs in an edge list, 3000 neighbour entries plus 1000 lists in an adjacency list, or 1 000 000 cells in an adjacency matrix. These are counts of entries, not exact byte measurements. The actual memory depends on how the language stores the records.
:::

| Operation | Edge list | Adjacency matrix | Adjacency list |
| --- | --- | --- | --- |
| Storage including node information | $O(V+E)$ | $\Theta(V^2)$ | $O(V+E)$ |
| Check $u$ to $v$ | $O(E)$ | $O(1)$ | $O(1+\deg(u))$ |
| Read neighbours of $u$ | $O(E)$ | $\Theta(V)$ | $O(1+\deg(u))$ |
| Read all edges | $O(E)$ | $\Theta(V^2)$ | $O(V+E)$ |
| Build from edge list | Already stored | $\Theta(V^2+E)$ | $O(V+E)$ amortised |

The table assumes valid integer indices, ordinary array lists and simple nonempty networks. For directed connections, degree in the table means the number of outgoing neighbours. The edge list alone uses $O(E)$ storage, plus node information if labels or isolated nodes need to be kept.

An edge list is useful when an algorithm processes edges as records, such as Bellman–Ford or Kruskal's algorithm. An adjacency list is useful when an algorithm repeatedly needs the neighbours of a particular node, as in BFS, DFS and many shortest-path algorithms. A matrix is useful when all possible pairs need to be examined, as in Floyd–Warshall.

### Converting back

To recover an edge list from a two-way adjacency matrix, scan only the cells above the diagonal; each connection is stored twice in the matrix. For a directed matrix scan every cell. From a two-way adjacency list, keep a pair only when $u$ is smaller than $v$. For a directed list keep every pair.

~~~pseudocode
FUNCTION list_to_edges(adj, directed)
    edges ← []
    FOR u FROM 0 TO LENGTH(adj)-1
        FOR EACH (v, weight) IN adj[u]
            IF directed OR u < v
                APPEND (u, v, weight) TO edges
    RETURN edges
~~~

The array of neighbour lists still records the node count, including isolated nodes. Converting from a matrix takes $\Theta(V^2)$ time; converting from an adjacency list takes $O(V+E)$ time.

## G. C++ and Python

The following functions convert a weighted edge list to a matrix or adjacency list, then recover the edge list from either. Unweighted connections use weight 1. The node count is passed separately. All inputs have valid indices, distinct pairs and no self-loops. For a two-way connection the reverse pair must not also appear in the input. The output order is not significant. C++ uses optional integers and Python uses `None` to distinguish missing edges from zero-weight edges.

### C++17

~~~cpp
#include <bits/stdc++.h>
using namespace std;

using Edge = tuple<int, int, int>;
using Matrix = vector<vector<optional<int>>>;
using Adj = vector<vector<pair<int, int>>>;

// Mark each edge at its endpoint indices.
Matrix to_matrix(int n, const vector<Edge>& edges, bool directed) {
    Matrix m(n, vector<optional<int>>(n));
    for (auto [u, v, w] : edges) {
        m[u][v] = w;
        if (!directed) {
            m[v][u] = w;
        }
    }
    return m;
}

// Store neighbours together for each vertex.
Adj to_adj(int n, const vector<Edge>& edges, bool directed) {
    Adj adjacency_list(n);
    for (auto [u, v, w] : edges) {
        adjacency_list[u].push_back({v, w});
        if (!directed) {
            adjacency_list[v].push_back({u, w});
        }
    }
    return adjacency_list;
}

// Read each represented edge once.
vector<Edge> from_matrix(const Matrix& m, bool directed) {
    vector<Edge> edges;
    int n = static_cast<int>(m.size());
    for (int u = 0; u < n; ++u) {
        for (int v = 0; v < n; ++v) {
            if ((directed || u < v) && m[u][v].has_value()) {
                edges.emplace_back(u, v, *m[u][v]);
            }
        }
    }
    return edges;
}

// Avoid emitting both directions of an undirected edge.
vector<Edge> from_adj(const Adj& adjacency_list, bool directed) {
    vector<Edge> edges;
    for (int u = 0; u < static_cast<int>(adjacency_list.size()); ++u) {
        for (auto [v, w] : adjacency_list[u]) {
            if (directed || u < v) {
                edges.emplace_back(u, v, w);
            }
        }
    }
    return edges;
}
~~~

~~~cpp-test
int main() {
    vector<Edge> edges{{0, 1, 5}, {0, 2, 1}, {1, 2, 0}, {1, 3, -2}};
    Matrix m = to_matrix(5, edges, false);
    Adj adjacency_list = to_adj(5, edges, false);
    assert(m[1][2] == 0 && m[2][1] == 0 && !m[0][4]);
    assert(adjacency_list[4].empty() && adjacency_list[1].size() == 3);
    vector<Edge> a = from_matrix(m, false);
    vector<Edge> b = from_adj(adjacency_list, false);
    sort(a.begin(), a.end());
    sort(b.begin(), b.end());
    assert(a == edges && b == edges);
    Matrix dm = to_matrix(5, edges, true);
    assert(!dm[1][0] && dm[0][1] == 5);
    assert(from_matrix(dm, true) == edges);
    assert(from_adj(to_adj(5, edges, true), true) == edges);
    assert(to_adj(3, {}, false).size() == 3);
    assert(to_matrix(0, {}, true).empty());
}
~~~

### Python

~~~python
# Mark each edge at its endpoint indices.
def to_matrix(n, edges, directed=False):
    m = []
    for i in range(n):
        m.append([None] * n)
    for u, v, w in edges:
        m[u][v] = w
        if not directed:
            m[v][u] = w
    return m


# Store neighbours together for each vertex.
def to_adj(n, edges, directed=False):
    adjacency_list = []
    for i in range(n):
        adjacency_list.append([])
    for u, v, w in edges:
        adjacency_list[u].append((v, w))
        if not directed:
            adjacency_list[v].append((u, w))
    return adjacency_list


# Read each represented edge once.
def from_matrix(m, directed=False):
    edges = []
    for u in range(len(m)):
        for v in range(len(m[u])):
            weight = m[u][v]
            if weight is not None and (directed or u < v):
                edges.append((u, v, weight))
    return edges


# Avoid emitting both directions of an undirected edge.
def from_adj(adjacency_list, directed=False):
    edges = []
    for u in range(len(adjacency_list)):
        for v, weight in adjacency_list[u]:
            if directed or u < v:
                edges.append((u, v, weight))
    return edges
~~~

~~~python-test
edges = [(0, 1, 5), (0, 2, 1), (1, 2, 0), (1, 3, -2)]
m = to_matrix(5, edges)
adjacency_list = to_adj(5, edges)
assert m[1][2] == m[2][1] == 0 and m[0][4] is None
assert adjacency_list[4] == [] and len(adjacency_list[1]) == 3
assert sorted(from_matrix(m)) == sorted(from_adj(adjacency_list)) == edges

dm = to_matrix(5, edges, True)
assert dm[1][0] is None and dm[0][1] == 5
assert from_matrix(dm, True) == edges
assert from_adj(to_adj(5, edges, True), True) == edges
assert to_adj(3, []) == [[], [], []]
assert to_matrix(0, []) == []
~~~

The three representations store the same relationships. The next step is to use those relationships to explore a network, find routes and answer questions about connectivity. Continue to [Graphs](/DSA-Guide/Graphs/), where we develop those algorithms.
