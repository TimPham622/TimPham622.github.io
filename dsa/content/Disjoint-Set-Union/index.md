---
title: Disjoint-set union
group: Algorithms
order: 220
description: Maintain connected groups using union by size and path compression.
---

BFS and DFS identify connected components, as shown in [Graphs and graph searching](/DSA-Guide/Graphs/).

Edges are added to a graph one at a time. After each addition, we want to know whether two vertices belong to the same connected component. Running another graph search after every addition would repeat much of our previous work. Disjoint-set union maintains connected groups as they merge, without needing to traverse the original graph again.

## A. Groups and representatives

Initially, six vertices have no edges between them.

~~~tikz Six vertices belonging to six separate components
\begin{tikzpicture}
  \foreach \i in {0,...,5}{
    \node[dsa node] at (\i*1.2,0) {\i};
  }
\end{tikzpicture}
~~~

Each vertex initially belongs to its own connected component. Adding edges between vertices merges their components.

~~~tikz Adding edges produces three connected components
\begin{tikzpicture}
  \node[dsa node] (a) at (0,0) {0};
  \node[dsa node] (b) at (1.2,0) {1};
  \node[dsa node] (c) at (2.4,0) {2};

  \node[dsa node] (d) at (4,0) {3};
  \node[dsa node] (e) at (5.2,0) {4};

  \node[dsa node] (f) at (6.8,0) {5};

  \draw[dsa edge] (a)--(b)--(c);
  \draw[dsa edge] (d)--(e);
\end{tikzpicture}
~~~

The vertices now form the groups

$$
\{0,1,2\},\quad \{3,4\},\quad \{5\}.
$$

Every vertex belongs to exactly one group.

::: definition Partition
A partition of a set divides its elements into nonempty, non-overlapping subsets, such that every element belongs to exactly one subset.
:::

A disjoint-set union structure (DSU), also called union-find, maintains a partition while allowing its groups to merge. It supports two main operations.

| Operation | Purpose |
| --- | --- |
| `find(x)` | Return the representative of the group containing $x$. |
| `union(a,b)` | Merge the groups containing $a$ and $b$. |

Two elements belong to the same group precisely when

$$
\operatorname{find}(a)=\operatorname{find}(b).
$$

<!-- dsa-anchor: representing-groups-using-trees -->

### Representing groups and performing operations

We could assign a group identifier to every element. However, merging two groups would then require updating the identifiers of every element in at least one group. Instead, we represent each group using a rooted tree. Each element stores a parent reference. The root acts as the representative of the entire group and points to itself.

~~~tikz Parent trees representing three disjoint sets
\begin{tikzpicture}
  \node[dsa node,dsa highlight] (a) at (0,0) {0};
  \node[dsa node] (b) at (-.8,-1.3) {1};
  \node[dsa node] (c) at (.8,-1.3) {2};

  \node[dsa node,dsa highlight] (d) at (3,0) {3};
  \node[dsa node] (e) at (3,-1.3) {4};

  \node[dsa node,dsa highlight] (f) at (5,0) {5};

  \draw[dsa arrow] (b)--(a);
  \draw[dsa arrow] (c)--(a);
  \draw[dsa arrow] (e)--(d);
\end{tikzpicture}
~~~

The corresponding parent array is

~~~array
{"values":[0,0,0,3,3,5]}
~~~

An element $x$ is a root when

$$
\operatorname{parent}[x]=x.
$$

Initially, every element is its own representative.

~~~pseudocode
FOR x ← 0 TO n-1
    parent[x] ← x
~~~

::: note
The parent trees are internal to the DSU structure. Their parent links do not necessarily correspond to edges in the original graph. They represent group membership rather than routes between vertices.
:::

<!-- dsa-anchor: finding-a-representative -->

To find the representative of an element, follow its parent references until reaching a root.

~~~pseudocode
FUNCTION find(x)
    WHILE parent[x] ≠ x
        x ← parent[x]

    RETURN x
~~~

In the previous example,

$$
\operatorname{find}(2)=0
$$

and

$$
\operatorname{find}(4)=3.
$$

The two elements belong to different groups.

<!-- dsa-anchor: merging-groups -->

We want to merge the groups containing 2 and 4. First find their representatives, 0 and 3. We can merge the entire groups by making one representative a child of the other.

~~~tikz Joining two groups by linking their representatives
\begin{tikzpicture}
  \node[dsa node,dsa highlight] (a) at (0,0) {0};
  \node[dsa node] (b) at (-1.5,-1.4) {1};
  \node[dsa node] (c) at (0,-1.4) {2};
  \node[dsa node] (d) at (1.5,-1.4) {3};
  \node[dsa node] (e) at (1.5,-2.8) {4};

  \draw[dsa arrow] (b)--(a);
  \draw[dsa arrow] (c)--(a);
  \draw[dsa arrow] (e)--(d);

  \draw[dsa arrow,dsablueedge,very thick] (d)--(a);
\end{tikzpicture}
~~~

The updated parent array is

~~~array
{"values":[0,0,0,0,3,5],"highlight":[3]}
~~~

Only one parent reference needed to change. Every element in the merged group now reaches representative 0.

~~~pseudocode
FUNCTION union(a,b)
    a ← find(a)
    b ← find(b)

    IF a = b
        RETURN false

    parent[b] ← a

    RETURN true
~~~

We must join the representatives rather than the original elements. Changing the parent of an arbitrary non-root element could move only part of its group. If both representatives are already equal, the elements belong to the same group and no merge is needed.

## B. Union by size

The cost of finding a representative depends on how many parent references we must follow. If we merge groups without considering their shapes, the parent trees can become long chains.

~~~tikz Two representative trees containing the same five elements
\begin{tikzpicture}
  \node[dsa node,dsa highlight] (a) at (0,0) {0};
  \node[dsa node] (b) at (-1.5,-1.3) {1};
  \node[dsa node] (c) at (-.5,-1.3) {2};
  \node[dsa node] (d) at (.5,-1.3) {3};
  \node[dsa node] (e) at (1.5,-1.3) {4};

  \draw[dsa arrow] (b)--(a);
  \draw[dsa arrow] (c)--(a);
  \draw[dsa arrow] (d)--(a);
  \draw[dsa arrow] (e)--(a);

  \node[dsa node,dsa highlight] (f) at (4,0) {0};
  \node[dsa node] (g) at (4,-.9) {1};
  \node[dsa node] (h) at (4,-1.8) {2};
  \node[dsa node] (i) at (4,-2.7) {3};
  \node[dsa node] (j) at (4,-3.6) {4};

  \draw[dsa arrow] (j)--(i)--(h)--(g)--(f);

  \node[font=\small] at (0,-2.1) {Height 1};
  \node[font=\small] at (4,-4.3) {Height 4};
\end{tikzpicture}
~~~

Both trees represent the same group. However, finding a representative in the second tree may require following every parent reference. With $n$ elements, an unbalanced representative tree can have height $n-1$, giving a worst-case search time of $O(n)$.

### Attaching the smaller group

When merging two groups, we can choose which representative becomes the parent. Union by size always attaches the root of the smaller group to the root of the larger group.

~~~tikz Attaching the smaller group to the larger group
\begin{tikzpicture}
  \node[dsa node,dsa highlight] (a) at (0,0) {0};
  \node[dsa node] (b) at (-1,-1.3) {1};
  \node[dsa node] (c) at (1,-1.3) {2};

  \node[dsa node,dsa highlight] (d) at (3,0) {3};
  \node[dsa node] (e) at (3,-1.3) {4};

  \draw[dsa arrow] (b)--(a);
  \draw[dsa arrow] (c)--(a);
  \draw[dsa arrow] (e)--(d);

  \draw[dsa arrow,dsablueedge,very thick]
    (d) to[bend right=30] (a);

  \node[font=\small] at (0,.7) {Size 3};
  \node[font=\small] at (3,.7) {Size 2};
\end{tikzpicture}
~~~

The merged group has size 5. We maintain a size array alongside the parent array. Initially, every group contains one element.

~~~pseudocode
FOR x ← 0 TO n-1
    parent[x] ← x
    size[x] ← 1
~~~

The union operation becomes

~~~pseudocode
FUNCTION union(a,b)
    a ← find(a)
    b ← find(b)

    IF a = b
        RETURN false

    IF size[a] < size[b]
        SWAP a,b

    parent[b] ← a
    size[a] ← size[a] + size[b]

    RETURN true
~~~

Only the sizes stored at representatives need to be correct.

To obtain the size of the group containing $x$, use

~~~pseudocode
RETURN size[find(x)]
~~~

### Why the depth stays logarithmic

Consider an arbitrary element $x$.

Its depth increases only when the root of its group is attached beneath another root.

Suppose its group contains $s$ elements immediately before such a merge.

Under union by size, the other group contains at least $s$ elements.

The combined group therefore contains at least

$$
s+s=2s
$$

elements.

Every time the depth of $x$ increases, the size of its group at least doubles.

~~~tikz Minimum group size after successive increases in depth
\begin{tikzpicture}
  \foreach \i/\s in {0/1,1/2,2/4,3/8,4/16}{
    \draw[fill=dsablue,draw=dsablueedge]
      (0,-\i*.75) rectangle ({\s*.35}, {-\i*.75+.45});

    \node[anchor=east,font=\small]
      at (-.2,{-\i*.75+.225}) {Depth \i};

    \node[anchor=west,font=\small]
      at ({\s*.35+.15},{-\i*.75+.225}) {\s};
  }
\end{tikzpicture}
~~~

After $k$ increases in depth, the group must contain at least

$$
2^k
$$

elements.

Since there are only $n$ elements in the entire collection,

$$
2^k\leq n.
$$

Taking logarithms gives

$$
k\leq\log_2 n.
$$

The maximum depth is therefore at most

$$
\lfloor\log_2 n\rfloor.
$$

Finding a representative now takes $O(\log n)$ time in the worst case. A union operation performs two searches followed by a constant number of updates, so it also takes $O(\log n)$ time.

::: note Union by rank
Union by rank is an alternative to union by size. It maintains a rank for each root, attaches the lower-ranked root to the higher-ranked root and increases the winning rank when both ranks are equal.

After path compression, rank remains an upper bound on height rather than the actual height.

We use union by size throughout this chapter.
:::

## C. Path compression

When finding a representative, we follow parent references until reaching a root. Every element encountered along that path belongs to the same group. We can use this information to shorten future searches.

Start with the following parent tree.

~~~tikz Finding the representative of element three
\begin{tikzpicture}
  \node[dsa node,dsa highlight] (a) at (0,0) {0};
  \node[dsa node] (b) at (-1.3,-1.3) {1};
  \node[dsa node] (c) at (1.3,-1.3) {2};
  \node[dsa node] (d) at (1.3,-2.6) {3};

  \draw[dsa arrow] (b)--(a);

  \draw[dsa arrow,dsablueedge,very thick]
    (d)--(c)--(a);
\end{tikzpicture}
~~~

The call `find(3)` follows the path

$$
3\to2\to0.
$$

Once we reach representative 0, there is no reason for element 3 to continue pointing to element 2. We can make it point directly to the root.

~~~tikz The same group after path compression
\begin{tikzpicture}
  \node[dsa node,dsa highlight] (a) at (0,0) {0};
  \node[dsa node] (b) at (-1.3,-1.3) {1};
  \node[dsa node] (c) at (0,-1.3) {2};
  \node[dsa node] (d) at (1.3,-1.3) {3};

  \draw[dsa arrow] (b)--(a);
  \draw[dsa arrow] (c)--(a);

  \draw[dsa arrow,dsablueedge,very thick]
    (d)--(a);
\end{tikzpicture}
~~~

The group membership has not changed. Only the internal representation has changed. This optimisation is called path compression.

<!-- dsa-anchor: compressing-paths-recursively -->

### Path compression and amortised complexity

Recursion provides a convenient way to perform path compression. The recursive call finds the representative of the parent. When that call returns, we update the current element's parent to point directly to the representative.

~~~pseudocode
FUNCTION find(x)
    IF parent[x] ≠ x
        parent[x] ← find(parent[x])

    RETURN parent[x]
~~~

For the previous example, the recursive calls are

~~~tikz Recursive calls descend to the root and return its representative
\begin{tikzpicture}
  \node[dsa cell,minimum width=1.8cm]
    (a) at (0,0) {find(3)};

  \node[dsa cell,minimum width=1.8cm]
    (b) at (0,-1.3) {find(2)};

  \node[dsa cell,dsa highlight,minimum width=1.8cm]
    (c) at (0,-2.6) {find(0)};

  \draw[dsa arrow] (a)--(b);
  \draw[dsa arrow] (b)--(c);

  \draw[dsa arrow,dsablueedge]
    (c.east) to[bend right=50]
    node[right,font=\small] {Return 0}
    (b.east);

  \draw[dsa arrow,dsablueedge]
    (b.east) to[bend right=50]
    node[right,font=\small] {Return 0}
    (a.east);
\end{tikzpicture}
~~~

As the recursive calls return, the parent references are updated.

| Returning call | Update |
| --- | --- |
| `find(0)` | No change; 0 is the root. |
| `find(2)` | `parent[2] = 0` |
| `find(3)` | `parent[3] = 0` |

The next search for element 3 reaches the representative directly.

<!-- dsa-anchor: combining-both-optimisations -->

Union by size limits how much the parent trees can grow. Path compression shortens existing paths whenever they are traversed. The two techniques work together without changing the meaning of the groups.

| Optimisation | Applied during | Effect |
| --- | --- | --- |
| Union by size | Union | Limits increases in depth. |
| Path compression | Find | Reduces existing depths. |

<!-- dsa-anchor: amortised-complexity -->

As explained in [Algorithm analysis](/DSA-Guide/Algorithm-Analysis/), amortised analysis considers the total cost of a sequence of operations. A particular search may still need to follow several parent references. However, that search compresses its path, reducing the work needed by later searches.

When union by size and path compression are combined, a sequence of $m$ operations on $n$ elements takes

$$
O(n+m\alpha(n))
$$

time, including initialisation.

Here $\alpha(n)$ is the inverse Ackermann function. It grows extremely slowly and remains a very small number for any practical input size. The proof of this bound requires more mathematics than we need here. We can therefore treat DSU operations as nearly constant time in practice, while remembering that this is an amortised bound rather than a guarantee for every individual operation.

| Implementation | Worst-case time per operation | Amortised time per operation |
| --- | --- | --- |
| Basic parent trees | $O(n)$ | $O(n)$ |
| Union by size | $O(\log n)$ | $O(\log n)$ |
| Size and path compression | $O(\log n)$ | $O(\alpha(n))$ |

The parent and size arrays require $\Theta(n)$ storage. The recursive find operation uses at most $O(\log n)$ additional stack space when union by size is also used.

Try [VisuAlgo union-find](https://visualgo.net/en/ufds).

~~~context
{
  "title": "An almost constant operation",
  "paragraphs": [
    "Robert Tarjan’s 1975 analysis of set union established bounds involving a function related to the inverse Ackermann function. It grows so slowly that the distinction from constant amortised time is rarely visible at practical input sizes, but the precise mathematical bound still matters."
  ],
  "reference": {
    "label": "Tarjan: Efficiency of a good but not linear set union algorithm (1975)",
    "url": "https://collaborate.princeton.edu/en/publications/efficiency-of-a-good-but-not-linear-set-union-algorithm/"
  }
}
~~~

## D. Maintaining connectivity

Start with an undirected graph containing six vertices and no edges. We add edges one at a time. Whenever an edge connects vertices in different components, those components merge. Whenever an edge connects vertices already in the same component, the component partition remains unchanged. We can represent each edge addition using a union operation.

~~~pseudocode
groups ← V

FOR EACH (u,v) IN edges
    IF union(u,v)
        groups ← groups - 1
~~~

Initially, every vertex belongs to its own component, so there are $V$ groups. Every successful union reduces the number of groups by exactly one.

| Edge added | Groups after addition | Number of groups |
| --- | --- | ---: |
| None | {0}, {1}, {2}, {3}, {4}, {5} | 6 |
| (0,1) | {0,1}, {2}, {3}, {4}, {5} | 5 |
| (1,2) | {0,1,2}, {3}, {4}, {5} | 4 |
| (3,4) | {0,1,2}, {3,4}, {5} | 3 |
| (2,4) | {0,1,2,3,4}, {5} | 2 |
| (0,3) | {0,1,2,3,4}, {5} | 2 |

The final edge does not merge any groups.

<!-- dsa-anchor: detecting-cycles -->

Consider the graph immediately before adding the final edge.

~~~tikz Adding an edge between already connected vertices creates a cycle
\begin{tikzpicture}
  \node[dsa node] (a) at (0,0) {0};
  \node[dsa node] (b) at (1.5,0) {1};
  \node[dsa node] (c) at (3,0) {2};
  \node[dsa node] (d) at (0,-1.7) {3};
  \node[dsa node] (e) at (3,-1.7) {4};
  \node[dsa node] (f) at (5,-.85) {5};

  \draw[dsa edge] (a)--(b)--(c)--(e)--(d);

  \draw[dsa edge,dsaamberedge,very thick,dashed]
    (a)--(d);
\end{tikzpicture}
~~~

Vertices 0 and 3 are already connected through the path

$$
0\to1\to2\to4\to3.
$$

Adding the edge between 0 and 3 creates a cycle. We do not need to search for the existing path. DSU tells us that the two vertices already belong to the same component.

For a new edge between distinct vertices in an undirected graph:

- Different representatives mean that adding the edge merges two components.
- Equal representatives mean that adding the edge creates a cycle containing the new edge.

This provides a simple algorithm for processing edges while maintaining an acyclic graph.

~~~pseudocode
FUNCTION build_forest(V,edges)
    INITIALISE DSU with V elements
    chosen ← []

    FOR EACH (u,v) IN edges
        IF union(u,v)
            APPEND (u,v) TO chosen

    RETURN chosen
~~~

Every accepted edge joins two previously disconnected components. The resulting graph cannot contain a cycle. This is the operation used in Kruskal's algorithm in the next chapter.

<!-- dsa-anchor: graph-searching-or-dsu -->

Both graph searching and DSU can determine connected components, but they are useful in different situations.

| Task | BFS or DFS | DSU |
| --- | --- | --- |
| Find all components of a fixed graph | Yes | Yes |
| Maintain components as edges are added | Requires further searching | Yes |
| Check whether two vertices are connected | Graph search or stored component labels | Compare representatives |
| Find an actual path | Yes | No |
| Find shortest unweighted distances | BFS | No |
| Maintain components after arbitrary edge deletions | Can search again | Not directly |

Finding the connected components of a fixed graph using BFS or DFS takes $\Theta(V+E)$ time. DSU is particularly useful when edge additions and connectivity queries are interleaved. It maintains the partition without needing to store the original graph's adjacency lists.

## E. Implementations

The DSU structure maintains three pieces of information.

| Member | Purpose |
| --- | --- |
| `parent` | Parent reference of each element. |
| `size` | Number of elements in each root's group. |
| `groups` | Current number of disjoint groups. |

The find operation uses path compression. The unite operation uses union by size and returns true only when two previously separate groups are merged.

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
~~~

~~~cpp-test
int main() {
    DSU d(6);

    assert(d.groups == 6);
    assert(d.component_size(0) == 1);
    assert(!d.connected(0, 1));

assert(d.unite(0, 1));
assert(d.unite(1, 2));
assert(d.unite(3, 4));

assert(d.groups == 3);
assert(d.connected(0, 2));
assert(!d.connected(0, 4));
assert(d.component_size(2) == 3);
assert(d.component_size(4) == 2);

assert(d.unite(2, 4));

assert(d.groups == 2);
assert(d.connected(0, 4));
assert(d.component_size(4) == 5);
assert(!d.connected(0, 5));

// Repeated unions do not change the partition.
assert(!d.unite(0, 3));
assert(!d.unite(2, 2));
assert(d.groups == 2);

DSU compression(4);

compression.unite(0, 1);
compression.unite(2, 3);
compression.unite(0, 2);

assert(compression.parent[3] == 2);
assert(compression.find(3) == 0);
assert(compression.parent[3] == 0);
assert(compression.groups == 1);
}
~~~

The constructor creates $n$ independent groups. The `unite` function first finds the representatives. If they differ, it attaches the smaller group to the larger group and decreases the group count. The name `unite` is used because `union` is a reserved keyword in C++.

### Python

~~~python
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
~~~

~~~python-test
d = DSU(6)

assert d.groups == 6
assert d.component_size(0) == 1
assert not d.connected(0, 1)

assert d.unite(0, 1)
assert d.unite(1, 2)
assert d.unite(3, 4)

assert d.groups == 3
assert d.connected(0, 2)
assert not d.connected(0, 4)
assert d.component_size(2) == 3
assert d.component_size(4) == 2

assert d.unite(2, 4)

assert d.groups == 2
assert d.connected(0, 4)
assert d.component_size(4) == 5
assert not d.connected(0, 5)

# Repeated unions do not change the partition.
assert not d.unite(0, 3)
assert not d.unite(2, 2)
assert d.groups == 2

compression = DSU(4)

compression.unite(0, 1)
compression.unite(2, 3)
compression.unite(0, 2)

assert compression.parent[3] == 2
assert compression.find(3) == 0
assert compression.parent[3] == 0
assert compression.groups == 1
~~~

Both implementations use integer identifiers from 0 to $n-1$. The representative of a group may change after a union operation. Its identity is an implementation detail; only the group membership matters.

<!-- dsa-anchor: complexity -->

| Operation | Time |
| --- | --- |
| Initialisation | $\Theta(n)$ |
| Find representative | $O(\alpha(n))$ amortised |
| Merge groups | $O(\alpha(n))$ amortised |
| Check connectivity | $O(\alpha(n))$ amortised |
| Obtain component size | $O(\alpha(n))$ amortised |
| Read group count | $\Theta(1)$ |

The structure requires $\Theta(n)$ storage.

---

Disjoint-set union maintains connected components as groups merge. Union by size prevents long parent chains, while path compression reduces the lengths of existing paths. We can now process graph edges and determine whether each edge connects two separate components or creates a cycle.

In [Minimum spanning trees](/DSA-Guide/Minimum-Spanning-Trees/), we combine this operation with the greedy reasoning developed earlier to connect vertices at minimum total cost.