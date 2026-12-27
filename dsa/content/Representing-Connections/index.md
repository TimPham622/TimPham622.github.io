---
title: Representing connections
group: Algorithms
order: 180
description: Represent graphs using edge lists, adjacency matrices and adjacency lists, and compare their time and storage requirements.
---

In the preceding chapters, we studied algorithms that search, rearrange and process collections of values. However, many problems also involve relationships between those values. Computers communicate through networks, locations are connected by roads, and tasks may depend on other tasks being completed first. Before developing algorithms that explore these relationships, we need a way to represent them.

## A. Storing connections

Five computers form a network. Some pairs are directly connected.

~~~tikz A network of five computers
\begin{tikzpicture}
  \node[dsa node] (a) at (0,1.3) {A};
  \node[dsa node] (b) at (2,1.3) {B};
  \node[dsa node] (c) at (0,0) {C};
  \node[dsa node] (d) at (2,0) {D};
  \node[dsa node] (e) at (4,.65) {E};

  \draw[dsa edge] (a)--(b);
  \draw[dsa edge] (a)--(c);
  \draw[dsa edge] (b)--(c);
  \draw[dsa edge] (b)--(d);
\end{tikzpicture}
~~~

This arrangement is an example of a graph.

::: definition Graph
A graph consists of a set of vertices and a set of edges connecting pairs of vertices.
:::

We can write a graph mathematically as

$$
G=(\mathcal{V},\mathcal{E}),
$$

where $\mathcal{V}$ is the vertex set and $\mathcal{E}$ is the edge set.

For the network above,

$$
\mathcal{V}=\{A,B,C,D,E\}
$$

and

$$
\mathcal{E}=\{AB,AC,BC,BD\}.
$$

Throughout the following chapters, we use

$$
V=|\mathcal{V}|,
\qquad
E=|\mathcal{E}|
$$

to denote the number of vertices and edges.

<!-- dsa-anchor: graph-terminology -->

| Term | Meaning | Example |
| --- | --- | --- |
| Vertex (node) | An individual object in the graph. | $B$ |
| Edge | A connection between two vertices. | AB |
| Neighbours | Vertices joined directly by an edge. | $A$ and $B$ |
| Degree | The number of edges incident to a vertex. | $B$ has degree 3. |
| Isolated vertex | A vertex with no incident edges. | $E$ |

For now, assume that every connection works in both directions, no vertex connects to itself, and there is at most one edge between each pair of vertices. This is called a simple undirected graph.

<!-- dsa-anchor: from-trees-to-graphs -->

We have already studied one particular type of graph in [Tree structure](/DSA-Guide/Trees/Structure/). A tree is a connected, undirected graph with no cycles. General graphs do not have these restrictions.

~~~tikz A tree and a more general graph
\begin{tikzpicture}
  \node[font=\small] at (0,1) {Tree};

  \node[dsa node] (t1) at (0,0) {A};
  \node[dsa node] (t2) at (-1,-1.3) {B};
  \node[dsa node] (t3) at (1,-1.3) {C};
  \node[dsa node] (t4) at (-1,-2.6) {D};

  \draw[dsa edge] (t1)--(t2);
  \draw[dsa edge] (t1)--(t3);
  \draw[dsa edge] (t2)--(t4);

  \begin{scope}[xshift=5cm]
    \node[font=\small] at (0,1) {General graph};

    \node[dsa node] (a) at (0,0) {A};
    \node[dsa node] (b) at (-1,-1.3) {B};
    \node[dsa node] (c) at (1,-1.3) {C};
    \node[dsa node] (d) at (0,-2.6) {D};

    \draw[dsa edge] (a)--(b);
    \draw[dsa edge] (a)--(c);
    \draw[dsa edge] (b)--(c);
  \end{scope}
\end{tikzpicture}
~~~

Unlike a tree, a general graph may contain cycles, disconnected groups of vertices and isolated vertices. There is also no inherent root or parent-child relationship.

<!-- dsa-anchor: choosing-a-representation -->

A graph diagram is useful for understanding connections visually. A program, however, needs a data structure that stores those connections.

Three representations are common:

| Representation | Information stored |
| --- | --- |
| Edge list | A collection of connected pairs. |
| Adjacency matrix | A table indicating which pairs are connected. |
| Adjacency list | A collection of neighbours for each vertex. |

Each representation stores the same graph, but supports different operations efficiently.

## B. Edge lists

The simplest way to represent a graph is to record the endpoints of every edge.

::: definition Edge list
An edge list stores each edge as a pair of vertices.
:::

~~~tikz Edge list for the computer network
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

For an undirected graph, the pairs $(A,B)$ and $(B,A)$ represent the same edge. We only need to store one of them.

<!-- dsa-anchor: representing-vertices -->

An edge list alone does not necessarily identify every vertex. In our example, $E$ does not appear in any edge. We must therefore store the vertex information separately. When vertices have consecutive integer indices, the vertex count is sufficient.

| Label | Index |
| --- | ---: |
| $A$ | 0 |
| $B$ | 1 |
| $C$ | 2 |
| $D$ | 3 |
| $E$ | 4 |

The graph can then be represented as

~~~pseudocode
V ← 5
edges ← [(0,1), (0,2), (1,2), (1,3)]
~~~

Even though index 4 does not appear in the edge list, the vertex count tells us that it exists.

<!-- dsa-anchor: finding-neighbours -->

We want to find every neighbour of $B$. We must examine each edge and determine whether $B$ is one of its endpoints.

| Edge examined | Neighbour found |
| --- | --- |
| $AB$ | $A$ |
| $AC$ | None |
| $BC$ | $C$ |
| $BD$ | $D$ |

~~~pseudocode
FUNCTION neighbours(edges,u)
    out ← []

    FOR EACH (a,b) IN edges
        IF a = u
            APPEND b TO out
        ELSE IF b = u
            APPEND a TO out

    RETURN out
~~~

Even when a vertex has very few neighbours, the entire edge list must be examined.

<!-- dsa-anchor: time-and-space -->

| Operation | Complexity |
| --- | --- |
| Check whether an edge exists | $O(E)$ |
| Find all neighbours | $O(E)$ |
| Read every edge | $\Theta(E)$ |
| Store the edge list | $\Theta(E)$ |

If vertex labels must also be stored, the total storage becomes $\Theta(V+E)$. An edge list is particularly useful when an algorithm needs to process edges individually. However, it is less convenient when an algorithm repeatedly asks which vertices are connected.

## C. Adjacency matrices

An adjacency matrix can determine whether two vertices are connected without searching through an edge list.

Since each vertex has an integer index, we can use those indices to access a two-dimensional array directly.

::: definition Adjacency matrix
An adjacency matrix is a $V\times V$ table in which entry $M[u][v]$ indicates whether an edge exists from vertex $u$ to vertex $v$.
:::

For an unweighted graph, we use 1 to represent an existing edge and 0 to represent its absence.

~~~tikz Adjacency matrix for the computer network
\begin{tikzpicture}
  \foreach \i/\name in {0/A,1/B,2/C,3/D,4/E}{
    \node[dsa index] at (\i*.7,.65) {\name};
    \node[dsa index] at (-.65,-\i*.65) {\name};
  }

  \foreach \r/\vals in {
    0/{0,1,1,0,0},
    1/{1,0,1,1,0},
    2/{1,1,0,0,0},
    3/{0,1,0,0,0},
    4/{0,0,0,0,0}%
  }{
    \foreach \v [count=\c from 0] in \vals {
      \ifnum\v=1
        \node[dsa cell,dsa highlight,
          minimum width=.7cm,minimum height=.65cm]
          at (\c*.7,-\r*.65) {\v};
      \else
        \node[dsa cell,
          minimum width=.7cm,minimum height=.65cm]
          at (\c*.7,-\r*.65) {\v};
      \fi
    }
  }
\end{tikzpicture}
~~~

A row represents a starting vertex. A column represents a destination vertex.

For example:

- `M[0][2] = 1` means $A$ is connected to $C$.
- `M[2][3] = 0` means $C$ is not connected to $D$.
- Every entry in row 4 is zero because $E$ is isolated.

<!-- dsa-anchor: properties-of-the-matrix -->

<!-- dsa-anchor: representation-operations-and-complexity -->


Since the graph is undirected, every connection appears in both directions.

Consequently,

$$
M[u][v]=M[v][u].
$$

The matrix is symmetric across its main diagonal.

Since our graph does not contain self-loops,

$$
M[u][u]=0.
$$

The degree of a vertex is the number of ones in its row.

$$
\deg(u)=\sum_{v=0}^{V-1}M[u][v].
$$

For example, row $B$ contains three ones, so $B$ has degree 3.

<!-- dsa-anchor: constructing-the-matrix -->

Begin with a matrix containing only zeros. For each undirected edge, set both corresponding entries to 1.

~~~pseudocode
FUNCTION to_matrix(V,edges)
    M ← V independent rows of V zeros

    FOR EACH (u,v) IN edges
        M[u][v] ← 1
        M[v][u] ← 1

    RETURN M
~~~

The rows must be independent arrays.

See [Two-dimensional arrays](/DSA-Guide/Arrays/Two-Dimensional/) for the distinction between independent rows and repeated references to the same row.

<!-- dsa-anchor: finding-neighbours-2 -->

To find every neighbour of a vertex, examine its row.

~~~pseudocode
FUNCTION neighbours(M,u)
    out ← []

    FOR v FROM 0 TO LENGTH(M)-1
        IF M[u][v] = 1
            APPEND v TO out

    RETURN out
~~~

Even if the vertex has no neighbours, we must still examine every column.

<!-- dsa-anchor: time-and-space-2 -->

| Operation | Complexity |
| --- | --- |
| Check whether an edge exists | $\Theta(1)$ |
| Find all neighbours | $\Theta(V)$ |
| Read every edge | $\Theta(V^2)$ |
| Construct from an edge list | $\Theta(V^2+E)$ |
| Storage | $\Theta(V^2)$ |

An adjacency matrix gives direct access to any possible connection. However, it reserves space for connections that do not exist.

### A connection to matrix multiplication

::: why Counting walks with matrix powers

An adjacency matrix can also be interpreted as a mathematical matrix. Examine the entry in row $u$, column $v$ of its square.

$$
(M^2)_{uv}
=
\sum_{k=0}^{V-1}M_{uk}M_{kv}.
$$

Each product equals 1 precisely when both edges $u\to k$ and $k\to v$ exist. The sum therefore counts the number of two-edge walks from $u$ to $v$.

~~~tikz Two-edge walks from A to D
\begin{tikzpicture}
  \node[dsa node,dsa highlight] (a) at (0,1.3) {A};
  \node[dsa node,dsa highlight] (b) at (2,1.3) {B};
  \node[dsa node] (c) at (0,0) {C};
  \node[dsa node,dsa highlight] (d) at (2,0) {D};

  \draw[dsa edge,dsablueedge,very thick] (a)--(b);
  \draw[dsa edge,dsablueedge,very thick] (b)--(d);
  \draw[dsa edge] (a)--(c);
  \draw[dsa edge] (b)--(c);
\end{tikzpicture}
~~~

There is exactly one two-edge walk from $A$ to $D$:

$$
A\to B\to D.
$$

Consequently,

$$
(M^2)_{AD}=1.
$$

More generally, the entries of $M^k$ count walks containing exactly $k$ edges. A walk may revisit vertices or edges. The following chapter covers more direct methods of exploring graphs.
:::

## D. Adjacency lists

An adjacency matrix reserves a position for every possible connection. However, many graphs contain relatively few edges. Instead of recording every possible connection, we can store only the neighbours that actually exist.

::: definition Adjacency list
An adjacency list stores a separate collection of neighbours for each vertex.
:::

~~~tikz Adjacency list for the computer network
\begin{tikzpicture}
  \foreach \i/\name in {0/A,1/B,2/C,3/D,4/E}{
    \node[dsa cell,minimum width=.7cm]
      (r\i) at (0,-.75*\i) {\name};
  }

  \foreach \i/\j/\name in {
    0/0/B,0/1/C,
    1/0/A,1/1/C,1/2/D,
    2/0/A,2/1/B,
    3/0/B
  }{
    \node[dsa cell,minimum width=.7cm]
      at (1.6+.7*\j,-.75*\i) {\name};
  }

  \foreach \i in {0,1,2,3}{
    \draw[dsa arrow] (r\i.east)--(1.22,-.75*\i);
  }

  \node[dsa index] at (1.6,-3) {empty};
  \draw[dsa arrow] (r4.east)--(1.1,-3);
\end{tikzpicture}
~~~

Using integer vertex indices, the same representation is

~~~pseudocode
adj ← [
    [1,2],
    [0,2,3],
    [0,1],
    [1],
    []
]
~~~

The outer array contains one position for each vertex. Each inner array contains the indices of its neighbours. An adjacency list does not need to use linked lists. Resizable arrays, such as C++ vectors and Python lists, are usually sufficient.

<!-- dsa-anchor: constructing-the-adjacency-list -->

<!-- dsa-anchor: adjacency-list-operations-and-storage -->


Begin with an independent empty list for each vertex. For every undirected edge $(u,v)$, append $v$ to the neighbours of $u$ and append $u$ to the neighbours of $v$.

~~~pseudocode
FUNCTION to_adj(V,edges)
    adj ← V independent empty lists

    FOR EACH (u,v) IN edges
        APPEND v TO adj[u]
        APPEND u TO adj[v]

    RETURN adj
~~~

Every edge appears in two neighbour lists.

<!-- dsa-anchor: finding-neighbours-3 -->

Unlike an adjacency matrix, an adjacency list already contains exactly the neighbours we want to examine.

~~~pseudocode
FOR EACH v IN adj[u]
    PROCESS v
~~~

If vertex $u$ has degree $\deg(u)$, its neighbour list contains exactly $\deg(u)$ entries.

Examining those entries takes

$$
\Theta(1+\deg(u))
$$

time, including the initial access to the list.

There is no need to examine vertices that are not neighbours of $u$.

<!-- dsa-anchor: counting-the-stored-entries -->

For our example graph,

| Vertex | Degree |
| --- | ---: |
| $A$ | 2 |
| $B$ | 3 |
| $C$ | 2 |
| $D$ | 1 |
| $E$ | 0 |
| Total | 8 |

The graph contains four edges but eight neighbour entries.

Why?

Every undirected edge contributes one to the degree of each of its endpoints.

~~~tikz One edge contributes to two vertex degrees
\begin{tikzpicture}
  \node[dsa node] (u) at (0,0) {$u$};
  \node[dsa node] (v) at (3,0) {$v$};

  \draw[dsa edge,very thick] (u)--(v);

  \node[below,font=\small] at (0,-.6)
    {$+1$ to $\deg(u)$};

  \node[below,font=\small] at (3,-.6)
    {$+1$ to $\deg(v)$};
\end{tikzpicture}
~~~

Summing the degrees over all vertices therefore counts every edge twice.

$$
\sum_{u\in\mathcal{V}}\deg(u)=2E.
$$

This identity is known as the handshaking lemma.

The adjacency list stores:

- $V$ neighbour lists.
- $2E$ neighbour entries.

Its total storage is therefore

$$
\Theta(V+E).
$$

The same reasoning tells us that examining every neighbour list requires

$$
\Theta\left(
V+\sum_{u\in\mathcal{V}}\deg(u)
\right).
$$

Substituting the degree sum gives

$$
\Theta(V+2E)=\Theta(V+E).
$$

This result will be important when analysing graph traversal algorithms.

<!-- dsa-anchor: time-and-space-3 -->

| Operation | Complexity |
| --- | --- |
| Check whether $u$ is connected to $v$ | $O(1+\deg(u))$ |
| Find all neighbours of $u$ | $\Theta(1+\deg(u))$ |
| Examine every neighbour list | $\Theta(V+E)$ |
| Construct from an edge list | $\Theta(V+E)$ amortised |
| Storage | $\Theta(V+E)$ |

<!-- dsa-anchor: labels-and-indices -->

### Labels, indices and neighbour sets

Vertices do not always have consecutive integer labels. They may represent names, addresses or other identifiers. A map can associate each original label with an integer index.

Alternatively, we can use a map directly from labels to neighbour lists.

~~~pseudocode
adj[A] ← [B,C]
adj[B] ← [A,C,D]
adj[C] ← [A,B]
adj[D] ← [B]
adj[E] ← []
~~~

Remember to create entries for isolated vertices.

<!-- dsa-anchor: neighbour-sets -->

If a program frequently checks whether two vertices are connected, we can replace each neighbour list with a hash set.

| Neighbour collection | Check membership | Examine neighbours |
| --- | --- | --- |
| Array | $O(1+\deg(u))$ | $\Theta(1+\deg(u))$ |
| Hash set | Expected $O(1)$ | Typically $O(1+\deg(u))$ |

Hash sets require additional storage and depend on the usual hashing assumptions. A neighbour map can also associate information with each connection.

~~~context
{
  "title": "NetworkX adjacency",
  "paragraphs": [
    "NetworkX is a Python library for working with graphs. It stores adjacency information using dictionaries, where each vertex identifies a collection of its neighbours.",
    "Neighbour entries can also store information associated with edges. This combines the map operations from the Hash Tables chapter with the adjacency representation developed here."
  ],
  "reference": {
    "label": "NetworkX: graph representation",
    "url": "https://networkx.org/documentation/stable/reference/introduction.html"
  }
}
~~~

## E. Direction and cost

An undirected edge represents a connection that works in both directions. Graphs can also represent connections with a direction, a numerical weight, or both.

<!-- dsa-anchor: directed-graphs -->

### Directed graphs and degree

In a directed graph, each edge has a starting vertex and a destination vertex. An edge from $u$ to $v$ does not imply that an edge from $v$ to $u$ exists.

~~~tikz Directed and undirected edges
\begin{tikzpicture}
  \node[font=\small] at (1,.9) {Undirected};

  \node[dsa node] (a) at (0,0) {A};
  \node[dsa node] (b) at (2,0) {B};
  \draw[dsa edge] (a)--(b);

  \begin{scope}[xshift=4cm]
    \node[font=\small] at (1,.9) {Directed};

    \node[dsa node] (c) at (0,0) {A};
    \node[dsa node] (d) at (2,0) {B};
    \draw[dsa arrow] (c)--(d);
  \end{scope}
\end{tikzpicture}
~~~

A webpage linking to another webpage is an example of a directed connection. The destination webpage does not necessarily contain a link back.

Consider the following directed graph.

~~~tikz A directed graph with three edges
\begin{tikzpicture}
  \node[dsa node] (a) at (0,0) {A};
  \node[dsa node] (b) at (2,1.3) {B};
  \node[dsa node] (c) at (4,0) {C};

  \draw[dsa arrow] (a)--(b);
  \draw[dsa arrow] (b)--(c);
  \draw[dsa arrow] (a)--(c);
\end{tikzpicture}
~~~

Its edge list contains ordered pairs.

~~~pseudocode
edges ← [(A,B), (A,C), (B,C)]
~~~

Its adjacency list contains only outgoing neighbours.

~~~pseudocode
adj[A] ← [B,C]
adj[B] ← [C]
adj[C] ← []
~~~

Its adjacency matrix is no longer necessarily symmetric.

~~~tikz Adjacency matrix of the directed graph
\begin{tikzpicture}
  \foreach \i/\name in {0/A,1/B,2/C}{
    \node[dsa index] at (\i*.8,.65) {\name};
    \node[dsa index] at (-.65,-\i*.7) {\name};
  }

  \foreach \r/\vals in {
    0/{0,1,1},
    1/{0,0,1},
    2/{0,0,0}%
  }{
    \foreach \v [count=\c from 0] in \vals {
      \ifnum\v=1
        \node[dsa cell,dsa highlight] at (\c*.8,-\r*.7) {\v};
      \else
        \node[dsa cell] at (\c*.8,-\r*.7) {\v};
      \fi
    }
  }
\end{tikzpicture}
~~~

When constructing a directed representation, store only the specified direction.

~~~pseudocode
FOR EACH (u,v) IN edges
    M[u][v] ← 1
    APPEND v TO adj[u]
~~~

Do not automatically create the reverse connection.

<!-- dsa-anchor: incoming-and-outgoing-degree -->

For directed graphs, distinguish between two kinds of degree.

::: definition Indegree and outdegree
The indegree of a vertex is the number of edges entering it.

The outdegree is the number of edges leaving it.
:::

| Vertex | Indegree | Outdegree |
| --- | ---: | ---: |
| $A$ | 0 | 2 |
| $B$ | 1 | 1 |
| $C$ | 2 | 0 |

Every directed edge contributes one to an outdegree and one to an indegree.

Therefore,

$$
\sum_{u\in\mathcal{V}}\deg^+(u)=E
$$

and

$$
\sum_{u\in\mathcal{V}}\deg^-(u)=E.
$$

An outgoing adjacency list stores exactly $E$ neighbour entries.

### Weighted graphs

Sometimes knowing that a connection exists is insufficient. We may also need to know its distance, travel time or cost.

::: definition Weighted graph
A weighted graph associates a numerical value, called a weight, with each edge.
:::

~~~tikz A weighted directed graph
\begin{tikzpicture}
  \node[dsa node] (a) at (0,0) {A};
  \node[dsa node] (b) at (2,1.3) {B};
  \node[dsa node] (c) at (4,0) {C};

  \draw[dsa arrow] (a)--node[above left]{5}(b);
  \draw[dsa arrow] (b)--node[above right]{0}(c);
  \draw[dsa arrow] (a)--node[below]{8}(c);
\end{tikzpicture}
~~~

The weight becomes part of the stored edge information.

| Representation | Edge from $A$ to $B$ with weight 5 |
| --- | --- |
| Edge list | `(A,B,5)` |
| Adjacency list | `adj[A]` contains `(B,5)` |
| Adjacency matrix | `M[A][B] = 5` |

For example, the weighted adjacency list is

~~~pseudocode
adj[A] ← [(B,5), (C,8)]
adj[B] ← [(C,0)]
adj[C] ← []
~~~

Each neighbour entry contains both a destination and a weight.

<!-- dsa-anchor: missing-edges-and-zero-weights -->

In an unweighted adjacency matrix, zero represents a missing edge. This convention is insufficient for weighted graphs because an existing edge may have weight zero. Use a separate missing-edge marker such as `NONE`.

~~~tikz Weighted adjacency matrix
\begin{tikzpicture}
  \foreach \i/\name in {0/A,1/B,2/C}{
    \node[dsa index] at (\i*.9,.65) {\name};
    \node[dsa index] at (-.65,-\i*.75) {\name};
  }

  \foreach \r/\vals in {
    0/{--,5,8},
    1/{--,--,0},
    2/{--,--,--}
  }{
    \foreach \v [count=\c from 0] in \vals {
      \node[dsa cell,minimum width=.9cm]
        at (\c*.9,-\r*.75) {\v};
    }
  }
\end{tikzpicture}
~~~

Here a dash represents a missing edge. The zero in row $B$, column $C$ represents an existing edge with weight zero. Negative weights can also be represented. Whether a particular algorithm supports them is a separate question.

<!-- dsa-anchor: direction-and-weight-are-independent -->

A graph may be directed or undirected, regardless of whether its edges have weights.

| Graph type | Example |
| --- | --- |
| Undirected, unweighted | Mutual friendships |
| Directed, unweighted | Webpage links |
| Undirected, weighted | Two-way roads with distances |
| Directed, weighted | One-way roads with travel times |

The choice depends on which relationships the problem requires us to represent.

~~~context
{
  "title": "Internet routing",
  "image": "router",
  "caption": "The Ethernet ports of a home ADSL modem-router.",
  "paragraphs": [
    "Routers decide where to send packets as they travel through networks. Routing protocols such as OSPF allow routers to exchange information about network connections.",
    "OSPF represents network topology using directed connections with associated costs. Routing algorithms use this information to calculate routes."
  ],
  "reference": {
    "label": "RFC 2328: OSPF version 2",
    "url": "https://www.rfc-editor.org/rfc/rfc2328.html"
  }
}
~~~

### Special connections

A self-loop is an edge from a vertex to itself. Parallel edges are multiple edges connecting the same pair of vertices.

~~~tikz Self-loop and parallel edges
\begin{tikzpicture}
  \node[dsa node] (a) at (0,0) {A};
  \draw[dsa edge] (a) edge[loop above] (a);

  \node[below,font=\small] at (0,-.65) {Self-loop};

  \node[dsa node] (b) at (3,0) {B};
  \node[dsa node] (c) at (5,0) {C};

  \draw[dsa edge] (b) to[bend left=25] (c);
  \draw[dsa edge] (b) to[bend right=25] (c);

  \node[below,font=\small] at (4,-.65) {Parallel edges};
\end{tikzpicture}
~~~

An edge list or adjacency list can store repeated edges directly. A single adjacency matrix entry cannot distinguish multiple edges unless it stores a count or a collection of edge records. Unless otherwise stated, the representations and algorithms in the following chapters assume no self-loops or parallel edges.

## F. Comparing representations

All three representations describe the same graph. Their differences arise from which information they store directly.

<!-- dsa-anchor: sparse-and-dense-graphs -->

<!-- dsa-anchor: graph-density-and-storage -->

### Comparing storage and operation costs

How many edges can a graph contain?

For a simple undirected graph, each vertex can connect to at most $V-1$ other vertices.

This gives

$$
V(V-1)
$$

possible ordered pairs.

However, every undirected edge would be counted twice.

The maximum number of edges is therefore

$$
E_{\max}=\frac{V(V-1)}{2}.
$$

Equivalently, an edge corresponds to choosing two distinct vertices.

$$
E_{\max}=\binom{V}{2}.
$$

A graph containing every possible edge is called a complete graph.

~~~tikz Sparse and complete graphs with the same vertices
\begin{tikzpicture}
  \node[font=\small] at (1,1) {Sparse graph};

  \node[dsa node] (a) at (0,0) {A};
  \node[dsa node] (b) at (2,0) {B};
  \node[dsa node] (c) at (0,-2) {C};
  \node[dsa node] (d) at (2,-2) {D};

  \draw[dsa edge] (a)--(b);
  \draw[dsa edge] (a)--(c);
  \draw[dsa edge] (b)--(d);

  \begin{scope}[xshift=5cm]
    \node[font=\small] at (1,1) {Complete graph};

    \node[dsa node] (a) at (0,0) {A};
    \node[dsa node] (b) at (2,0) {B};
    \node[dsa node] (c) at (0,-2) {C};
    \node[dsa node] (d) at (2,-2) {D};

    \draw[dsa edge] (a)--(b);
    \draw[dsa edge] (a)--(c);
    \draw[dsa edge] (a)--(d);
    \draw[dsa edge] (b)--(c);
    \draw[dsa edge] (b)--(d);
    \draw[dsa edge] (c)--(d);
  \end{scope}
\end{tikzpicture}
~~~

A sparse graph contains relatively few edges compared with the maximum possible number. A dense graph contains many edges. In algorithm analysis, we often encounter sparse graphs where $E=O(V)$ and dense graphs where $E=\Theta(V^2)$.

<!-- dsa-anchor: how-storage-grows -->

An adjacency matrix always stores $V^2$ entries. An undirected adjacency list stores $V$ lists and $2E$ neighbour entries. Consequently, the relative storage requirements depend on how $E$ grows with $V$.

| Graph | Adjacency matrix | Adjacency list |
| --- | --- | --- |
| Sparse, $E=O(V)$ | $\Theta(V^2)$ | $\Theta(V)$ |
| Dense, $E=\Theta(V^2)$ | $\Theta(V^2)$ | $\Theta(V^2)$ |

For sparse graphs, adjacency lists can require substantially less storage. For dense graphs, both representations have quadratic storage complexity, although their actual memory requirements may differ.

::: example Storage counts

An undirected graph contains 1000 vertices and 1500 edges.

| Representation | Stored entries |
| --- | --- |
| Edge list | 1500 edge records |
| Adjacency list | 1000 lists and 3000 neighbour entries |
| Adjacency matrix | 1,000,000 cells |

These are counts of stored entries rather than exact byte measurements. The actual memory requirements depend on the language and data types used.
:::

<!-- dsa-anchor: comparing-operations -->

<!-- dsa-anchor: operation-costs-and-choosing-a-representation -->


| Operation | Edge list | Adjacency matrix | Adjacency list |
| --- | --- | --- | --- |
| Storage including vertex information | $\Theta(V+E)$ | $\Theta(V^2)$ | $\Theta(V+E)$ |
| Check edge $(u,v)$ | $O(E)$ | $\Theta(1)$ | $O(1+\deg(u))$ |
| Examine neighbours of $u$ | $O(E)$ | $\Theta(V)$ | $\Theta(1+\deg(u))$ |
| Examine all edges | $\Theta(E)$ | $\Theta(V^2)$ | $\Theta(V+E)$ |
| Construct from edge list | Already stored | $\Theta(V^2+E)$ | $\Theta(V+E)$ amortised |

The table assumes ordinary array-based neighbour lists and valid integer vertex indices. For directed graphs, $\deg(u)$ in the table refers to the outdegree of $u$.

<!-- dsa-anchor: choosing-a-representation-2 -->

The representation should match the operations performed by the algorithm.

| Algorithm or task | Suitable representation | Reason |
| --- | --- | --- |
| Breadth-first search | Adjacency list | Repeatedly examines neighbours. |
| Depth-first search | Adjacency list | Repeatedly examines neighbours. |
| Dijkstra's algorithm | Adjacency list | Examines outgoing weighted edges. |
| Bellman–Ford algorithm | Edge list | Repeatedly processes every edge. |
| Kruskal's algorithm | Edge list | Sorts and processes weighted edges. |
| Floyd–Warshall algorithm | Matrix | Maintains information for every vertex pair. |
| Frequent direct connection checks | Adjacency matrix | Direct indexing gives constant-time access. |

We will develop these algorithms in the following chapters. The important distinction for now is whether an algorithm needs to process individual edges, inspect a vertex's neighbours or access arbitrary pairs of vertices.

## G. Implementations

The following implementations construct adjacency matrices and adjacency lists from edge lists. Vertices are represented by consecutive integer indices in the range $[0,V)$. We assume that the input contains valid indices, no self-loops and no repeated edges.

### C++17

| Representation | C++ type |
| --- | --- |
| Edge list | `vector<pair<int,int>>` |
| Adjacency matrix | `vector<vector<int>>` |
| Adjacency list | `vector<vector<int>>` |

Both adjacency representations use nested vectors. The difference is that every matrix row has length $V$, while each adjacency list contains only the neighbours of its vertex.

~~~cpp
#include <bits/stdc++.h>
using namespace std;

vector<vector<int>> to_matrix(
    int n,
    const vector<pair<int, int>>& edges,
    bool directed = false
) {
    vector<vector<int>> m(n, vector<int>(n, 0));

    for (auto [u, v] : edges) {
        m[u][v] = 1;

        if (!directed) {
            m[v][u] = 1;
        }
    }

    return m;
}

vector<vector<int>> to_adj(
    int n,
    const vector<pair<int, int>>& edges,
    bool directed = false
) {
    vector<vector<int>> adj(n);

    for (auto [u, v] : edges) {
        adj[u].push_back(v);

        if (!directed) {
            adj[v].push_back(u);
        }
    }

    return adj;
}
~~~

~~~cpp-test
int main() {
    vector<pair<int, int>> edges{
        {0, 1},
        {0, 2},
        {1, 2},
        {1, 3}
    };

    auto m = to_matrix(5, edges);
    auto adj = to_adj(5, edges);

    vector<vector<int>> expected_matrix{
        {0, 1, 1, 0, 0},
        {1, 0, 1, 1, 0},
        {1, 1, 0, 0, 0},
        {0, 1, 0, 0, 0},
        {0, 0, 0, 0, 0}
    };

    vector<vector<int>> expected_adj{
        {1, 2},
        {0, 2, 3},
        {0, 1},
        {1},
        {}
    };

    assert(m == expected_matrix);
    assert(adj == expected_adj);

    // Direct connection checks.
    assert(m[0][2] == 1);
    assert(m[2][3] == 0);

    // Isolated vertex.
    assert(adj[4].empty());

    // Directed connections.
    auto dm = to_matrix(5, edges, true);
    auto da = to_adj(5, edges, true);

    assert(dm[0][1] == 1);
    assert(dm[1][0] == 0);

    assert(da[0] == vector<int>({1, 2}));
    assert(da[1] == vector<int>({2, 3}));
    assert(da[2].empty());

    // Empty and disconnected graphs.
    assert(to_adj(0, {}).empty());
    assert(to_matrix(0, {}).empty());

    assert(to_adj(3, {}) ==
           vector<vector<int>>(3));

    assert(to_matrix(3, {}) ==
           vector<vector<int>>(3, vector<int>(3, 0)));
}
~~~

The `directed` parameter determines whether the reverse connection is also stored. The number of vertices is supplied separately so that isolated vertices are preserved. The order of neighbours depends on the order of edges in the input. An adjacency list does not require its neighbours to be sorted.

### Python

| Representation | Python structure |
| --- | --- |
| Edge list | List of pairs |
| Adjacency matrix | List of lists of integers |
| Adjacency list | List of neighbour lists |

~~~python
def to_matrix(n, edges, directed=False):
    m = [[0] * n for _ in range(n)]

    for u, v in edges:
        m[u][v] = 1

        if not directed:
            m[v][u] = 1

    return m


def to_adj(n, edges, directed=False):
    adj = [[] for _ in range(n)]

    for u, v in edges:
        adj[u].append(v)

        if not directed:
            adj[v].append(u)

    return adj
~~~

~~~python-test
edges = [
    (0, 1),
    (0, 2),
    (1, 2),
    (1, 3)
]

m = to_matrix(5, edges)
adj = to_adj(5, edges)

assert m == [
    [0, 1, 1, 0, 0],
    [1, 0, 1, 1, 0],
    [1, 1, 0, 0, 0],
    [0, 1, 0, 0, 0],
    [0, 0, 0, 0, 0]
]

assert adj == [
    [1, 2],
    [0, 2, 3],
    [0, 1],
    [1],
    []
]

# Direct connection checks.
assert m[0][2] == 1
assert m[2][3] == 0

# Isolated vertex.
assert adj[4] == []

# Directed connections.
dm = to_matrix(5, edges, directed=True)
da = to_adj(5, edges, directed=True)

assert dm[0][1] == 1
assert dm[1][0] == 0

assert da == [
    [1, 2],
    [2, 3],
    [],
    [],
    []
]

# Empty and disconnected graphs.
assert to_adj(0, []) == []
assert to_matrix(0, []) == []
assert to_adj(3, []) == [[], [], []]

assert to_matrix(3, []) == [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0]
]
~~~

The list comprehensions create independent inner lists. Using `[[]] * n` for an adjacency list would instead create repeated references to the same list.

### Extending the representations to weighted graphs

For a weighted graph, each edge contains an additional value.

| Representation | Unweighted entry | Weighted entry |
| --- | --- | --- |
| Edge list | `(u,v)` | `(u,v,w)` |
| Adjacency list | `v` | `(v,w)` |
| Adjacency matrix | `0` or `1` | Weight or missing-edge marker |

The construction algorithms remain almost identical. Only the stored entries change.

#### C++17

~~~cpp
#include <bits/stdc++.h>
using namespace std;

using Edge = tuple<int, int, int>;

vector<vector<pair<int, int>>> to_weighted_adj(
    int n,
    const vector<Edge>& edges,
    bool directed = false
) {
    vector<vector<pair<int, int>>> adj(n);

    for (auto [u, v, w] : edges) {
        adj[u].push_back({v, w});

        if (!directed) {
            adj[v].push_back({u, w});
        }
    }

    return adj;
}

vector<vector<optional<int>>> to_weighted_matrix(
    int n,
    const vector<Edge>& edges,
    bool directed = false
) {
    vector<vector<optional<int>>> m(
        n, vector<optional<int>>(n)
    );

    for (auto [u, v, w] : edges) {
        m[u][v] = w;

        if (!directed) {
            m[v][u] = w;
        }
    }

    return m;
}
~~~

~~~cpp-test
int main() {
    vector<Edge> edges{
        {0, 1, 5},
        {1, 2, 0},
        {0, 2, 8}
    };

    auto adj = to_weighted_adj(3, edges, true);
    auto m = to_weighted_matrix(3, edges, true);

    assert(adj[0] ==
           (vector<pair<int, int>>{{1, 5}, {2, 8}}));

    assert(adj[1] ==
           (vector<pair<int, int>>{{2, 0}}));

    assert(adj[2].empty());

    assert(m[0][1] == 5);
    assert(m[1][2] == 0);
    assert(!m[2][1].has_value());

    auto undirected = to_weighted_matrix(3, edges);

    assert(undirected[2][1] == 0);
}
~~~

An adjacency list entry is now a pair containing the neighbour index and edge weight. The matrix uses `optional<int>` so that an absent edge is distinguishable from an existing edge with weight zero.

#### Python

~~~python
def to_weighted_adj(n, edges, directed=False):
    adj = [[] for _ in range(n)]

    for u, v, w in edges:
        adj[u].append((v, w))

        if not directed:
            adj[v].append((u, w))

    return adj


def to_weighted_matrix(n, edges, directed=False):
    m = [[None] * n for _ in range(n)]

    for u, v, w in edges:
        m[u][v] = w

        if not directed:
            m[v][u] = w

    return m
~~~

~~~python-test
edges = [
    (0, 1, 5),
    (1, 2, 0),
    (0, 2, 8)
]

adj = to_weighted_adj(3, edges, directed=True)
m = to_weighted_matrix(3, edges, directed=True)

assert adj == [
    [(1, 5), (2, 8)],
    [(2, 0)],
    []
]

assert m == [
    [None, 5, 8],
    [None, None, 0],
    [None, None, None]
]

assert m[1][2] == 0
assert m[2][1] is None

undirected = to_weighted_matrix(3, edges)

assert undirected[2][1] == 0
~~~

Python uses `None` to represent missing edges. When examining a weighted adjacency list, we can unpack each neighbour entry into its destination and weight.

```python
for v, weight in adj[u]:
    ...
```

We will use this representation when studying weighted graph algorithms.

---

A graph describes relationships between vertices. An edge list stores those relationships as individual records. An adjacency matrix provides direct access to possible connections. An adjacency list groups existing connections by their starting vertex.

Now that we can represent these relationships, we can develop algorithms that follow edges to discover other vertices.

Continue to [Graphs](/DSA-Guide/Graphs/), where we examine graph traversal, reachability and connectivity.