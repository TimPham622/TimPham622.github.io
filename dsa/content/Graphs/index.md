---
title: Graphs and graph searching
group: Algorithms
order: 23
---

In [Representing connections](/DSA-Guide/Representing-Connections/), we looked at how graphs represent relationships between objects. Now that we know how to store these relationships, we can begin to explore them.

Given a starting vertex, which other vertices can we reach? What is the shortest route to a particular vertex? Can we complete a set of tasks in an order that respects their dependencies?

We will begin with two familiar techniques from [Tree traversal](/DSA-Guide/Trees/Traversal/): breadth-first search (BFS) and depth-first search (DFS). We will then adapt them to solve problems that arise when a graph contains cycles or disconnected vertices.

## A. Moving through a graph

Unlike trees, graphs may contain several routes to the same vertex. A graph consists of vertices (nodes) and edges (connections). An edge may be undirected or directed, and it may have an associated weight. We will use adjacency lists throughout this chapter.

~~~tikz An undirected graph containing a cycle and an isolated vertex
\begin{tikzpicture}
\node[dsa node] (a) at (0,1.4) {A};
\node[dsa node] (b) at (2,1.4) {B};
\node[dsa node] (c) at (0,0) {C};
\node[dsa node] (d) at (2,0) {D};
\node[dsa node] (e) at (4,.7) {E};
\draw[dsa edge] (a)--(b)--(c)--(a) (b)--(d);
\end{tikzpicture}
~~~

A walk is a sequence of vertices connected by edges. A path is a walk that does not repeat vertices. A cycle returns to its starting vertex without repeating other vertices or edges. For example, $A \to B \to D$ is a path, and $A \to B \to C \to A$ is a cycle. A vertex is reachable from another vertex if a path connects them in the permitted direction. Starting at $A$, we can reach $B$, $C$ and $D$, but not $E$.

In a tree, we could follow the child references without worrying about returning to an earlier node. In a graph, following the edges without keeping track of where we have been could take us around the same cycle indefinitely.

We therefore need to remember which vertices we have already discovered. This is the main change we will make to our earlier traversal algorithms. For the pseudocode and implementations, let $V$ be the number of vertices and $E$ the number of edges. We number vertices from $0$ to $V-1$ and use `adj[u]` to refer to the neighbours of vertex `u`. We assume simple graphs, with no self-loops or parallel edges.

## B. Breadth-first search (BFS)

Breadth-first traversal of a tree visits nodes one level at a time. In a graph, we can think of these levels as distances from a starting vertex, measured by the minimum number of edges needed to reach each vertex.

~~~tikz BFS layers from A in the same graph
\begin{tikzpicture}
\node[dsa node,dsa highlight] (a) at (0,0) {A};
\node[dsa node] (b) at (2,.7) {B};
\node[dsa node] (c) at (2,-.7) {C};
\node[dsa node] (d) at (4,.7) {D};
\node[dsa node] (e) at (6,0) {E};
\draw[dsa edge] (a)--(b) (a)--(c) (b)--(c) (b)--(d);
\node[dsa index] at (0,-1.5) {Distance 0};
\node[dsa index] at (2,-1.5) {Distance 1};
\node[dsa index] at (4,-1.5) {Distance 2};
\node[dsa index] at (6,-1.5) {Unreachable};
\end{tikzpicture}
~~~

Starting at $A$, we first discover $B$ and $C$, then discover $D$ through $B$. As with tree traversal, a queue gives us the FIFO ordering needed to process vertices in the order they were discovered.

We will use an array called `dist` to store the distance to each vertex. Initially, every distance is $-1$, meaning that the vertex has not been discovered. As soon as we add a vertex to the queue, we assign its distance. This prevents another vertex from adding it to the queue again.

| Removed from queue | New discoveries | Queue after processing |
| --- | --- | --- |
| — | $A$ | $A$ |
| $A$ | $B$, $C$ | $B$, $C$ |
| $B$ | $D$ | $C$, $D$ |
| $C$ | None | $D$ |
| $D$ | None | empty |

~~~pseudocode
FUNCTION bfs(adj, start)
    V ← LENGTH(adj)
    dist ← V entries of -1
    parent ← V entries of -1
    q ← CREATE_QUEUE()
    dist[start] ← 0
    q.ENQUEUE(start)
    WHILE NOT q.EMPTY()
        u ← q.DEQUEUE()
        FOR EACH v IN adj[u]
            IF dist[v] = -1
                dist[v] ← dist[u] + 1
                parent[v] ← u
                q.ENQUEUE(v)
    RETURN (dist, parent)
~~~

The `dist` array also acts as our visited array, so we do not need a separate boolean array here.

<!-- dsa-anchor: why-bfs-finds-shortest-paths -->

### Shortest paths and path reconstruction

Every vertex discovered at distance $d$ can discover neighbours at distance $d+1$. Because BFS processes vertices in FIFO order, it processes all vertices at distance $d$ before processing vertices at distance $d+1$. If a shorter path to a newly discovered vertex existed, BFS would have encountered it through an earlier layer. The first distance assigned to a vertex is therefore the minimum number of edges from the start. This works for unweighted graphs and graphs in which every edge has the same positive cost. When edges have different weights, the path with the fewest edges might not have the lowest total cost.

<!-- dsa-anchor: reconstructing-the-path -->

Knowing the distance to a vertex is useful, but sometimes we also want the path itself. When we first discover a vertex `v` from `u`, we store `parent[v] = u`.

| Vertex | Distance from $A$ | Parent |
| --- | --- | --- |
| $A$ | 0 | — |
| $B$ | 1 | $A$ |
| $C$ | 1 | $A$ |
| $D$ | 2 | $B$ |
| $E$ | `-1` | — |

To reconstruct the path from $A$ to $D$, follow the parent references backwards, $D \to B \to A$, then reverse the sequence.

~~~pseudocode
FUNCTION reconstruct_path(dist, parent, target)
    IF dist[target] = -1
        RETURN []
    path ← []
    u ← target
    WHILE u ≠ -1
        APPEND u TO path
        u ← parent[u]
    REVERSE path
    RETURN path
~~~

An empty result indicates that the target is unreachable. If the target is the starting vertex, the path contains just that vertex.

## C. Depth-first search (DFS)

While BFS explores vertices by distance, depth-first search follows a branch before returning to explore other branches. In recursive DFS on a tree, we visited a node, recursively explored its children, and returned when that work was complete. For a graph, we follow the same idea, but we only recurse into neighbours that have not already been visited.

~~~pseudocode
PROCEDURE dfs(adj, u, visited, order)
    visited[u] ← true
    APPEND u TO order
    FOR EACH v IN adj[u]
        IF NOT visited[v]
            dfs(adj, v, visited, order)
~~~

Before the first call, initialise `visited` with $V$ false entries and `order` as an empty array. Starting at $A$ and considering neighbours in alphabetical order, DFS first follows $A \to B \to C$. All of $C$'s neighbours have already been visited, so its call returns to $B$. We then visit $D$ before returning to $A$.

~~~tikz One possible DFS traversal from A
\begin{tikzpicture}
\node[dsa node] (a) at (0,1.4) {A};
\node[dsa node] (b) at (2,1.4) {B};
\node[dsa node] (c) at (0,0) {C};
\node[dsa node] (d) at (2,0) {D};
\node[dsa node] (e) at (4,.7) {E};
\draw[dsa edge,dashed] (a)--(c);
\draw[dsa arrow] (a)--(b);
\draw[dsa arrow] (b)--(c);
\draw[dsa arrow] (b)--(d);
\node[dsa index,above=3mm of a] {1};
\node[dsa index,above=3mm of b] {2};
\node[dsa index,below=3mm of c] {3};
\node[dsa index,below=3mm of d] {4};
\end{tikzpicture}
~~~

The arrows show the edges used to discover new vertices. The dashed edge is present in the graph but does not lead to a new discovery. DFS finds reachable vertices, but it does not necessarily find shortest paths. In this example, it discovers $C$ through $B$ even though we could have reached $C$ directly from $A$.

<!-- dsa-anchor: using-an-explicit-stack -->

As shown in the call stack lesson, we can replace recursive calls with an explicit stack. We can use that idea here to explore the reachable vertices without recursive function calls.

~~~pseudocode
FUNCTION dfs_iterative(adj, start)
    visited ← LENGTH(adj) false entries
    order ← []
    s ← CREATE_STACK()
    visited[start] ← true
    s.PUSH(start)
    WHILE NOT s.EMPTY()
        u ← s.POP()
        APPEND u TO order
        FOR EACH v IN adj[u]
            IF NOT visited[v]
                visited[v] ← true
                s.PUSH(v)
    RETURN order
~~~

We mark vertices when pushing them onto the stack, just as we marked them when enqueuing them in BFS. This ensures that each vertex is pushed at most once. The explicit stack version may visit vertices in a different order to recursive DFS, but it reaches the same set of vertices. It does not reproduce the recursive call and return structure exactly.

The recursive version will be particularly useful when we need to distinguish a vertex whose call is still active from one whose call has finished.

## D. Connected components

A traversal from a single vertex only explores vertices reachable from that starting point. In our example, starting at $A$ visits four vertices, but $E$ remains unvisited. If we want to explore the entire undirected graph, we need to start another traversal at $E$.

A connected component is a maximal group of vertices in an undirected graph in which every vertex can reach every other vertex. The graph in Section A has two connected components: $\{A,B,C,D\}$ and $\{E\}$. An isolated vertex forms a component of its own. We can count these components using the DFS function from the previous section. Each time we encounter an unvisited vertex, we have found a new component.

~~~pseudocode
FUNCTION components(adj)
    V ← LENGTH(adj)
    visited ← V false entries
    order ← []
    count ← 0
    FOR u FROM 0 TO V-1
        IF NOT visited[u]
            count ← count + 1
            dfs(adj, u, visited, order)
    RETURN count
~~~

The important detail is that we keep the same `visited` array between traversals. Once we have explored a component, there is no need to traverse it again. We could also use BFS instead of DFS. This method counts components in an undirected graph. Directed graphs have different notions of connectivity, which we will not cover here.

## E. Detecting cycles

We have already used a visited array to avoid following cycles indefinitely. Can we also use DFS to determine whether a graph actually contains a cycle?

### Undirected graphs

In an undirected adjacency list, every edge is stored in both directions. If we discover $B$ from $A$, then $A$ will appear in $B$'s adjacency list. Seeing that $A$ has already been visited does not imply that there is a cycle; we are simply looking back along the edge we used to reach $B$.

We therefore keep track of the vertex from which each recursive call was made. We call it the parent.

~~~tikz In the triangle, C can ignore its parent B but the edge back to A closes a cycle
\begin{tikzpicture}
\node[dsa node,dsa highlight] (a) at (0,1.4) {A};
\node[dsa node] (b) at (2,1.4) {B};
\node[dsa node] (c) at (2,0) {C};
\draw[dsa arrow] (a)--(b);
\draw[dsa arrow] (b)--(c);
\draw[dsa arrow,dashed] (c)--(a);
\node[dsa index,right=3mm of c] {Current};
\node[dsa index,above=3mm of b] {Parent};
\end{tikzpicture}
~~~

After following $A \to B \to C$, we ignore the edge from $C$ back to $B$. However, $C$ also has an edge to the already visited vertex $A$. This gives us another route to $A$ and completes a cycle.

~~~pseudocode
FUNCTION undirected_visit(adj, u, parent, visited)
    visited[u] ← true
    FOR EACH v IN adj[u]
        IF v = parent
            CONTINUE
        IF visited[v]
            RETURN true
        IF undirected_visit(adj, v, u, visited)
            RETURN true
    RETURN false

FUNCTION undirected_cycle(adj)
    visited ← LENGTH(adj) false entries
    FOR u FROM 0 TO LENGTH(adj)-1
        IF NOT visited[u]
            IF undirected_visit(adj, u, -1, visited)
                RETURN true
    RETURN false
~~~

As with connected components, we start a search from each unvisited vertex so we can detect a cycle anywhere in the graph. The parent check assumes a simple undirected graph.

### Directed graphs

For directed graphs, an edge to a previously visited vertex does not necessarily indicate a cycle.

~~~tikz Two directed paths reach D without forming a cycle
\begin{tikzpicture}
\node[dsa node] (a) at (0,0) {A};
\node[dsa node] (b) at (-1.3,-1.2) {B};
\node[dsa node] (c) at (1.3,-1.2) {C};
\node[dsa node,dsa highlight] (d) at (0,-2.4) {D};
\draw[dsa arrow] (a)--(b) (a)--(c) (b)--(d) (c)--(d);
\end{tikzpicture}
~~~

DFS might first explore $A \to B \to D$. When it later explores $C$, it encounters the already visited vertex $D$. However, there is no path back to $C$ from $D$, so this does not form a cycle. We need to distinguish between vertices that are still part of the current recursive path and vertices whose exploration has already finished.

| State | Meaning |
| --- | --- |
| 0 | Not yet visited |
| 1 | Active: the recursive call has not returned |
| 2 | Finished: all outgoing neighbours have been explored |

When we first enter a vertex, we set its state to 1. Just before returning, we set it to 2. If we encounter an edge to a vertex with state 1, that vertex is already on the current recursive path. The new edge leads back to an earlier vertex in that path, which forms a directed cycle. An edge to a finished vertex does not by itself indicate a cycle.

~~~pseudocode
FUNCTION directed_visit(adj, u, state)
    state[u] ← 1
    FOR EACH v IN adj[u]
        IF state[v] = 1
            RETURN true
        IF state[v] = 0
            IF directed_visit(adj, v, state)
                RETURN true
    state[u] ← 2
    RETURN false

FUNCTION directed_cycle(adj)
    state ← LENGTH(adj) entries of 0
    FOR u FROM 0 TO LENGTH(adj)-1
        IF state[u] = 0
            IF directed_visit(adj, u, state)
                RETURN true
    RETURN false
~~~

Every directed cycle eventually leads back to an active vertex during DFS. To see why, consider the first vertex on that cycle that DFS discovers. It cannot finish before its reachable neighbours are explored, including the other vertices of the cycle. A search around the cycle must encounter an edge back to an active vertex. This distinction becomes useful when a directed graph represents dependencies: a cycle can make it impossible to complete all tasks.

## F. Directed acyclic graphs (DAGs)

A directed acyclic graph (DAG) is a directed graph with no directed cycles. We can use one to represent tasks that depend on other tasks.

Suppose building an app requires compiling its source code and processing its images before bundling the result. The bundled app must then be published. An edge points from a prerequisite to the task that depends on it.

~~~tikz Compile and Images must finish before Bundle, which must finish before Publish
\begin{tikzpicture}
\node[dsa cell,minimum width=1.7cm] (a) at (-1.5,0) {Compile};
\node[dsa cell,minimum width=1.7cm] (b) at (1.5,0) {Images};
\node[dsa cell,minimum width=1.7cm] (c) at (0,-1.3) {Bundle};
\node[dsa cell,minimum width=1.7cm] (d) at (0,-2.6) {Publish};
\draw[dsa arrow] (a)--(c) (b)--(c) (c)--(d);
\end{tikzpicture}
~~~

We want an ordering in which every prerequisite appears before the tasks that depend on it. This is called a topological ordering.

### Topological sorting

How do we know which tasks can be completed first? We can count the number of incoming edges to each vertex, known as its indegree. Compile and Images both have an indegree of zero, so neither needs to wait for another task. Bundle has an indegree of two and must wait for both of them.

Once we complete a task, we decrease the indegree of every task that depends on it. The updated indegree represents how many prerequisites remain. Whenever it reaches zero, that task is ready to be processed. We can use a queue to store these ready tasks, as we did in BFS. This technique is known as Kahn's algorithm.

| Task completed | Remaining prerequisites for Bundle | Remaining prerequisites for Publish | Queue |
| --- | --- | --- | --- |
| — | 2 | 1 | Compile, Images |
| Compile | 1 | 1 | Images |
| Images | 0 | 1 | Bundle |
| Bundle | — | 0 | Publish |
| Publish | — | — | empty |

One valid order is Compile, Images, Bundle, Publish. Switching the first two tasks also produces a valid order.

~~~pseudocode
FUNCTION topo(adj)
    V ← LENGTH(adj)
    indegree ← V entries of 0
    FOR u FROM 0 TO V-1
        FOR EACH v IN adj[u]
            indegree[v] ← indegree[v] + 1

    q ← CREATE_QUEUE()
    FOR u FROM 0 TO V-1
        IF indegree[u] = 0
            q.ENQUEUE(u)

    order ← []
    WHILE NOT q.EMPTY()
        u ← q.DEQUEUE()
        APPEND u TO order
        FOR EACH v IN adj[u]
            indegree[v] ← indegree[v] - 1
            IF indegree[v] = 0
                q.ENQUEUE(v)

    IF LENGTH(order) ≠ V
        RETURN NONE
    RETURN order
~~~

If a directed cycle exists, the tasks within the cycle depend on one another. None of them can become ready, so the queue eventually becomes empty before all vertices have been processed.

Conversely, if unprocessed vertices remain but none has indegree zero, every remaining vertex has an incoming edge from another remaining vertex. Following these edges backwards must eventually revisit a vertex, which means a cycle exists. Every DAG therefore has a valid topological ordering. Topological sorting tells us an order in which tasks can be completed, rather than their completion times. Calculating completion times would also require information such as task durations.

~~~context
{"title":"Build dependencies","paragraphs":["Python's graphlib.TopologicalSorter accepts tasks and their predecessors, allowing a program to find tasks ready to run. Tasks can run when their predecessors are complete. A dependency cycle prevents a valid complete ordering."],"reference":{"label":"Python graphlib documentation","url":"https://docs.python.org/3/library/graphlib.html"}}
~~~

## G. Analysing graph searches

When traversing a tree, we measured the work in terms of the number of nodes. For a graph, we also need to account for its edges. Using an adjacency list, BFS and DFS process each reachable vertex once and examine every entry in its neighbour list once. In a directed graph, the adjacency lists contain $E$ entries. In an undirected graph, each edge appears twice, giving $2E$ entries.

Initialising the visited or distance array takes $O(V)$ time, and examining the adjacency lists takes at most $O(E)$ time. The worst-case time complexity is therefore $O(V+E)$. The same reasoning applies when we start new searches for disconnected components or detect cycles. Kahn's algorithm also takes $O(V+E)$ time: it counts the incoming edges first, then processes each vertex and its outgoing edges at most once.

| Algorithm | Time (worst case) | Auxiliary space (worst case) |
| --- | --- | --- |
| BFS | $O(V+E)$ | $O(V)$ |
| Recursive DFS | $O(V+E)$ | $O(V)$ |
| Iterative DFS (mark on push) | $O(V+E)$ | $O(V)$ |
| Connected components | $O(V+E)$ | $O(V)$ |
| Cycle detection | $O(V+E)$ | $O(V)$ |
| Topological sorting | $O(V+E)$ | $O(V)$ |

The space bounds exclude the graph itself. Each algorithm uses arrays of length $V$ and, where applicable, a queue, an explicit stack or the recursive call stack. The returned traversal, distance and parent arrays also occupy at most $O(V)$ space in total, so including output storage does not change these bounds. Reconstructing a path of $k$ vertices takes $O(k)$ time and $O(k)$ output space.

An adjacency matrix requires us to scan an entire row to find a vertex's neighbours. If we visit every vertex, this takes $O(V^2)$ time rather than $O(V+E)$.

Try [VisuAlgo graph traversal](https://visualgo.net/en/dfsbfs) to compare BFS and DFS on different graphs. In [Shortest paths](/DSA-Guide/Shortest-Paths/), we will consider graphs with different edge weights, where BFS is no longer sufficient.

## H. Implementations

The following programs use adjacency lists of integer vertices. Each implementation follows the corresponding pseudocode above. Both languages use `-1` for an undiscovered distance or missing parent. Topological sorting returns `nullopt` in C++ and `None` in Python when the graph contains a directed cycle. An empty topological order is valid for an empty graph.

The traversal functions require a valid starting vertex. The component and cycle functions consider the entire graph. As before, deep recursive searches may exceed the available call stack; the iterative traversal avoids this limitation when only reachability is needed.

### C++17

~~~cpp
#include <bits/stdc++.h>
using namespace std;

using Graph = vector<vector<int>>;

// Record distance and parent on first discovery.
pair<vector<int>, vector<int>> bfs(const Graph& adj, int start) {
    vector<int> dist(adj.size(), -1);
    vector<int> parent(adj.size(), -1);
    queue<int> q;
    dist[start] = 0;
    q.push(start);
    while (!q.empty()) {
        int u = q.front();
        q.pop();
        for (int v : adj[u]) {
            if (dist[v] == -1) {
                dist[v] = dist[u] + 1;
                parent[v] = u;
                q.push(v);
            }
        }
    }
    return {dist, parent};
}

// Follow the parent array backwards and reverse the path.
vector<int> reconstruct_path(const vector<int>& dist,
                             const vector<int>& parent, int target) {
    if (dist[target] == -1) {
        return {};
    }
    vector<int> path;
    for (int u = target; u != -1; u = parent[u]) {
        path.push_back(u);
    }
    reverse(path.begin(), path.end());
    return path;
}

// Finish each reachable branch before returning.
void dfs(const Graph& adj, int u, vector<bool>& visited, vector<int>& order) {
    visited[u] = true;
    order.push_back(u);
    for (int v : adj[u]) {
        if (!visited[v]) {
            dfs(adj, v, visited, order);
        }
    }
}

// Mark each vertex before pushing it onto the stack.
vector<int> dfs_iterative(const Graph& adj, int start) {
    vector<bool> visited(adj.size(), false);
    vector<int> order;
    stack<int> s;
    visited[start] = true;
    s.push(start);
    while (!s.empty()) {
        int u = s.top();
        s.pop();
        order.push_back(u);
        for (int v : adj[u]) {
            if (!visited[v]) {
                visited[v] = true;
                s.push(v);
            }
        }
    }
    return order;
}

// Start a traversal from each unvisited component.
int components(const Graph& adj) {
    vector<bool> visited(adj.size());
    vector<int> order;
    int count = 0;
    for (int u = 0; u < int(adj.size()); ++u) {
        if (!visited[u]) {
            ++count;
            dfs(adj, u, visited, order);
        }
    }
    return count;
}

// Ignore the edge back to the parent.
bool undirected_visit(const Graph& adj, int u, int parent, vector<bool>& visited) {
    visited[u] = true;
    for (int v : adj[u]) {
        if (v == parent) {
            continue;
        }
        if (visited[v]) {
            return true;
        }
        if (undirected_visit(adj, v, u, visited)) {
            return true;
        }
    }
    return false;
}

bool undirected_cycle(const Graph& adj) {
    vector<bool> visited(adj.size(), false);
    for (int u = 0; u < int(adj.size()); ++u) {
        if (!visited[u]) {
            if (undirected_visit(adj, u, -1, visited)) {
                return true;
            }
        }
    }
    return false;
}

// Detect edges into the active recursion path.
bool directed_visit(const Graph& adj, int u, vector<int>& state) {
    state[u] = 1;
    for (int v : adj[u]) {
        if (state[v] == 1) {
            return true;
        }
        if (state[v] == 0) {
            if (directed_visit(adj, v, state)) {
                return true;
            }
        }
    }
    state[u] = 2;
    return false;
}

bool directed_cycle(const Graph& adj) {
    vector<int> state(adj.size(), 0);
    for (int u = 0; u < int(adj.size()); ++u) {
        if (state[u] == 0) {
            if (directed_visit(adj, u, state)) {
                return true;
            }
        }
    }
    return false;
}

// Process vertices with no remaining incoming edges.
optional<vector<int>> topo(const Graph& adj) {
    vector<int> indegree(adj.size());
    vector<int> order;
    queue<int> q;
    for (const vector<int>& row : adj) {
        for (int v : row) {
            indegree[v]++;
        }
    }
    for (int u = 0; u < int(adj.size()); ++u) {
        if (!indegree[u]) {
            q.push(u);
        }
    }
    while (!q.empty()) {
        int u = q.front();
        q.pop();
        order.push_back(u);
        for (int v : adj[u]) {
            indegree[v]--;
            if (indegree[v] == 0) {
                q.push(v);
            }
        }
    }
    if (order.size() != adj.size()) {
        return nullopt;
    }
    return order;
}
~~~

~~~cpp-test
int main() {
    Graph adj{{1, 2}, {0, 2, 3}, {0, 1}, {1}, {}};
    auto [dist, parent] = bfs(adj, 0);
    assert((dist == vector<int>{0, 1, 1, 2, -1}));
    assert((reconstruct_path(dist, parent, 3) == vector<int>{0, 1, 3}));
    assert(reconstruct_path(dist, parent, 4).empty());
    assert((reconstruct_path(dist, parent, 0) == vector<int>{0}));

    vector<bool> visited(adj.size(), false);
    vector<int> order;
    dfs(adj, 0, visited, order);
    assert((order == vector<int>{0, 1, 2, 3}));
    vector<int> iterative_order = dfs_iterative(adj, 0);
    sort(iterative_order.begin(), iterative_order.end());
    assert((iterative_order == vector<int>{0, 1, 2, 3}));
    assert(components(adj) == 2);
    assert(components(Graph{}) == 0);

    assert(undirected_cycle(adj));
    assert(!undirected_cycle(Graph{{1}, {0, 2}, {1}}));
    assert(undirected_cycle(Graph{{}, {2, 3}, {1, 3}, {1, 2}}));

    Graph diamond{{1, 2}, {3}, {3}, {}};
    assert(!directed_cycle(diamond));
    diamond[3].push_back(0);
    assert(directed_cycle(diamond));
    assert(directed_cycle(Graph{{}, {2}, {1}}));
    assert(!directed_cycle(Graph{}));

    Graph dag{{2}, {2}, {3}, {}};
    auto result = topo(dag);
    assert(result.has_value());
    assert(result->size() == dag.size());
    vector<int> position(dag.size());
    for (int i = 0; i < int(result->size()); ++i) {
        position[(*result)[i]] = i;
    }
    for (int u = 0; u < int(dag.size()); ++u) {
        for (int v : dag[u]) {
            assert(position[u] < position[v]);
        }
    }
    assert(!topo(diamond));
    assert(!topo(Graph{{}, {2}, {1}}));
    assert(topo(Graph{})->empty());
}
~~~

### Python

~~~python
from collections import deque


# Record distance and parent on first discovery.
def bfs(adj, start):
    dist = [-1] * len(adj)
    parent = [-1] * len(adj)
    q = deque([start])
    dist[start] = 0
    while q:
        u = q.popleft()
        for v in adj[u]:
            if dist[v] == -1:
                dist[v] = dist[u] + 1
                parent[v] = u
                q.append(v)
    return dist, parent


# Follow the parent array backwards and reverse the path.
def reconstruct_path(dist, parent, target):
    if dist[target] == -1:
        return []
    path = []
    u = target
    while u != -1:
        path.append(u)
        u = parent[u]
    path.reverse()
    return path


# Finish each reachable branch before returning.
def dfs(adj, u, visited, order):
    visited[u] = True
    order.append(u)
    for v in adj[u]:
        if not visited[v]:
            dfs(adj, v, visited, order)


# Mark each vertex before pushing it onto the stack.
def dfs_iterative(adj, start):
    visited = [False] * len(adj)
    order = []
    s = [start]
    visited[start] = True
    while s:
        u = s.pop()
        order.append(u)
        for v in adj[u]:
            if not visited[v]:
                visited[v] = True
                s.append(v)
    return order


# Start a traversal from each unvisited component.
def components(adj):
    visited = [False] * len(adj)
    count = 0
    order = []
    for u in range(len(adj)):
        if not visited[u]:
            count += 1
            dfs(adj, u, visited, order)
    return count


# Ignore the edge back to the parent.
def undirected_visit(adj, u, parent, visited):
    visited[u] = True
    for v in adj[u]:
        if v == parent:
            continue
        if visited[v]:
            return True
        if undirected_visit(adj, v, u, visited):
            return True
    return False


def undirected_cycle(adj):
    visited = [False] * len(adj)
    for u in range(len(adj)):
        if not visited[u]:
            if undirected_visit(adj, u, -1, visited):
                return True
    return False


# Detect edges into the active recursion path.
def directed_visit(adj, u, state):
    state[u] = 1
    for v in adj[u]:
        if state[v] == 1:
            return True
        if state[v] == 0:
            if directed_visit(adj, v, state):
                return True
    state[u] = 2
    return False


def directed_cycle(adj):
    state = [0] * len(adj)
    for u in range(len(adj)):
        if state[u] == 0:
            if directed_visit(adj, u, state):
                return True
    return False


# Process vertices with no remaining incoming edges.
def topo(adj):
    indegree = [0] * len(adj)
    for row in adj:
        for v in row:
            indegree[v] += 1
    q = deque()
    for u in range(len(adj)):
        if indegree[u] == 0:
            q.append(u)
    order = []
    while q:
        u = q.popleft()
        order.append(u)
        for v in adj[u]:
            indegree[v] -= 1
            if indegree[v] == 0:
                q.append(v)
    if len(order) != len(adj):
        return None
    return order
~~~

~~~python-test
adj = [[1, 2], [0, 2, 3], [0, 1], [1], []]
dist, parent = bfs(adj, 0)
assert dist == [0, 1, 1, 2, -1]
assert reconstruct_path(dist, parent, 3) == [0, 1, 3]
assert reconstruct_path(dist, parent, 4) == []
assert reconstruct_path(dist, parent, 0) == [0]

order = []
dfs(adj, 0, [False] * len(adj), order)
assert order == [0, 1, 2, 3]
assert sorted(dfs_iterative(adj, 0)) == [0, 1, 2, 3]
assert components(adj) == 2
assert components([]) == 0

assert undirected_cycle(adj)
assert not undirected_cycle([[1], [0, 2], [1]])
assert undirected_cycle([[], [2, 3], [1, 3], [1, 2]])

diamond = [[1, 2], [3], [3], []]
assert not directed_cycle(diamond)
diamond[3].append(0)
assert directed_cycle(diamond)
assert directed_cycle([[], [2], [1]])
assert not directed_cycle([])

dag = [[2], [2], [3], []]
result = topo(dag)
assert result is not None
assert sorted(result) == list(range(len(dag)))
position = [0] * len(dag)
for i, u in enumerate(result):
    position[u] = i
for u in range(len(dag)):
    for v in dag[u]:
        assert position[u] < position[v]

assert topo(diamond) is None
assert topo([[], [2], [1]]) is None
assert topo([]) == []
~~~
