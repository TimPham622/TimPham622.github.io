---
title: Disjoint-set union
group: Algorithms
order: 26
---

Disjoint-set union tracks groups that can be merged.


Say we're connecting computers with cables, one at a time. After each cable is added we'd like to know whether two computers belong to the same connected group. We could run BFS again for every addition, but we'd keep doing work we've already done. I'd rather keep track of the groups as they change.

## A. Groups and representatives

Each disjoint set has a representative identifying its group.

Picture a class where every student starts out working alone. When two study groups merge, everyone in either group now belongs to the combined group. Instead of updating every student's record, we'll give each group a representative and link one old representative to the other. We can then follow those links to find a student's group. In mathematical terms the groups form a partition of a set: each element belongs to exactly one group.


A disjoint-set union structure (DSU), also called union-find, maintains groups that do not overlap. Initially every element is alone. A representative identifies a group. FIND returns the representative of an element; UNION joins two groups.

We'll store parent links, with each representative pointing to itself. To find the group containing $x$, keep following those links until we reach a root. We don't care which label the root has; we only need to know whether two elements have the same root.

~~~tikz Disjoint groups with root zero and root three, before union
\begin{tikzpicture}
\node[dsa node,dsa highlight] (a) at (0,0) {0};
\node[dsa node] (b) at (-1,-1.2) {1};
\node[dsa node] (c) at (1,-1.2) {2};
\node[dsa node,dsa highlight] (d) at (3,0) {3};
\node[dsa node] (e) at (3,-1.2) {4};
\draw[dsa arrow] (b)--(a) (c)--(a) (e)--(d);
\end{tikzpicture}
~~~

`Union(2,4)` must join the roots of both groups, not simply point node 2 at node 4. Otherwise part of the old group might be disconnected. If the roots already match, do nothing.

## B. Union by size and rank

Union by size or rank keeps the representative trees shallow.

Think of a geometric sequence. When a small group is attached to a group at least as large, its members become part of a group at least twice their previous size. For any one member to gain another level in the representative tree, another doubling must occur. After $k$ such increases its group must contain at least $2^k$ members. Since the entire collection contains only $n$ elements, $2^k\le n$ and hence $k\le\log_2 n$. That is the reason attaching the smaller group to the larger one prevents a long chain.

::: why Doubling and depth

For a collection of 16 members, a member starting in a group of size 1 can experience at most four such doublings: $1,2,4,8,16$. The member's depth can therefore increase at most four times under union by size, even before applying path compression. The group sizes are lower bounds after each depth increase, not a requirement that every union doubles every group.

:::


Attaching a large tree below a small tree could make many paths longer. Store the size of each root's group and attach the smaller root to the larger root. Whenever a node's depth grows by one, its group size at least doubles. A group cannot exceed $n$ elements. Therefore without any further optimisation, the depth is at most $\operatorname{floor}(\log_2 n)$.

Union by rank is an alternative: maintain an upper estimate of tree height, attach lower rank to higher rank, and increase the winning rank only when ranks tie. Do not confuse rank with the actual height after path compression.

## C. Path compression

Path compression shortens the links traversed during future searches.

When `find(x)` follows a chain to the root, we have learned that every node on that chain belongs to the same group. Make each of those nodes point straight to the root. Future searches are shorter.

~~~tikz Path compression turns a chain into direct parent links to the root
\begin{tikzpicture}
\node[dsa node] (a) at (0,0) {0};
\node[dsa node] (b) at (0,-1) {1};
\node[dsa node] (c) at (0,-2) {2};
\node[dsa node] (d) at (0,-3) {3};
\draw[dsa arrow] (d)--(c)--(b)--(a);
\draw[dsa arrow] (1,-1.4)--(2,-1.4);
\node[dsa node,dsa highlight] (r) at (4,0) {0};
\node[dsa node] (s) at (2.8,-1.5) {1};
\node[dsa node] (t) at (4,-1.5) {2};
\node[dsa node] (u) at (5.2,-1.5) {3};
\draw[dsa arrow] (s)--(r) (t)--(r) (u)--(r);
\end{tikzpicture}
~~~

~~~pseudocode
FUNCTION find(x)
    IF parent[x] ≠ x
        parent[x] ← find(parent[x])
    RETURN parent[x]

FUNCTION union(a,b)
    a ← find(a); b ← find(b)
    IF a = b
        RETURN false
    IF size[a] < size[b]
        SWAP a,b
    parent[b] ← a
    size[a] ← size[a]+size[b]
    RETURN true
~~~

With union by size and compression, the amortised cost of operations is $O(\alpha (n))$, where α is the inverse Ackermann function. It grows so slowly that for realistic collections the cost is effectively constant on average over operations. The proof requires more mathematics than we need here. A single operation is not guaranteed constant time; the logarithmic depth bound still applies. The parent and size arrays take $O(n)$ storage.

Try [VisuAlgo union-find](https://visualgo.net/en/ufds). The next chapter uses DSU to detect whether adding an edge would create a cycle in a growing spanning forest.

## D. Implementations

We return true only when union changes the group partition. This makes it easy to maintain the number of groups.

### C++17
~~~cpp
#include <bits/stdc++.h>
using namespace std;

// Track component representatives and sizes.
struct DSU {
    vector<int> parent, size;
    int groups;

    DSU(int n) : parent(n), size(n, 1), groups(n) {
        for (int i = 0; i < n; i++) {
            parent[i] = i;
        }
    }

    // Compress the path to the representative.
    int find(int x) {
        if (parent[x] != x) {
            parent[x] = find(parent[x]);
        }
        return parent[x];
    }

    // Attach the smaller component to the larger one.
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
        --groups;
        return true;
    }
};
~~~

~~~cpp-test
int main() {
    DSU d(5);
    assert(d.groups == 5);
    assert(d.unite(0, 1) && d.unite(1, 2) && d.unite(3, 4));
    assert(d.find(0) == d.find(2) && d.find(0) != d.find(4));
    assert(d.unite(2, 4) && !d.unite(0, 3) && d.groups == 1);
}
~~~

### Python
~~~python
# Track component representatives and sizes.
class DSU:
    def __init__(self, n):
        self.parent = list(range(n))
        self.size = [1] * n
        self.groups = n

    # Compress the path to the representative.
    def find(self, x):
        if self.parent[x] != x:
            self.parent[x] = self.find(self.parent[x])
        return self.parent[x]

    # Attach the smaller component to the larger one.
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
~~~

~~~python-test
d = DSU(5)
assert d.groups == 5
assert d.unite(0, 1) and d.unite(1, 2) and d.unite(3, 4)
assert d.find(0) == d.find(2) and d.find(0) != d.find(4)
assert d.unite(2, 4) and not d.unite(0, 3) and d.groups == 1
~~~


