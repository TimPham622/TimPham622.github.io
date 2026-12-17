---
title: Graphs and graph searching
group: Algorithms
order: 23
---

Graph algorithms explore connections and dependencies between vertices.


In [Representing connections](/DSA-Guide/Representing-Connections/) we worked out how to store a network. Now we'll use that information. I'd like to be able to tell whether a message can reach another computer and how many direct connections it needs to cross at a minimum. We'll also use graphs to order tasks so their prerequisites are completed first.

## A. Graph terminology

A graph consists of vertices (nodes) and edges (connections). An undirected edge allows movement in either direction. A directed edge goes from its source to its destination. A weighted edge stores a number such as travel time or cost. We use adjacency lists unless stated otherwise.

~~~tikz Undirected graph with a cycle A B C A, an edge B D and isolated vertex E
\begin{tikzpicture}
\node[dsa node] (a) at (0,1.4) {A};
\node[dsa node] (b) at (2,1.4) {B};
\node[dsa node] (c) at (0,0) {C};
\node[dsa node] (d) at (2,0) {D};
\node[dsa node] (e) at (4,.7) {E};
\draw[dsa edge] (a)--(b)--(c)--(a) (b)--(d);
\end{tikzpicture}
~~~

A path is a sequence of vertices with an edge between consecutive vertices. A cycle returns to its starting vertex without repeating the other vertices. The graph above has a cycle A–$B$–$C$–A. $E$ is isolated. A connected component of an undirected graph is a maximal group in which every vertex can reach every other vertex. There are two components here.

There's a difference from our tree traversals that we need to account for here. A graph may give us several routes to the same vertex. If we just keep following edges, we could return to A over and over. So we'll keep track of the vertices we've already visited.

## B. Breadth-first search (BFS)

Breadth-first search explores vertices in increasing distance from a starting vertex.

Imagine drawing circles around a starting station according to the number of railway connections needed to reach each station. The first circle contains stations one connection away, the next circle stations two connections away, and so on. These are not geographical circles; they are layers in the network. Once the first layer has been explored, there cannot be an undiscovered station requiring only one connection. BFS creates these layers using a queue.

~~~tikz Breadth-first layers represent increasing numbers of connections, not physical distance
\begin{tikzpicture}
\draw[dsa edge,dashed] (0,0) circle (1.2cm);
\draw[dsa edge,dashed] (0,0) circle (2.4cm);
\node[dsa node,dsa highlight] (a) at (0,0) {A};
\node[dsa node] (b) at (30:1.2cm) {B};
\node[dsa node] (c) at (160:1.2cm) {C};
\node[dsa node] (d) at (45:2.4cm) {D};
\node[dsa node] (e) at (195:2.4cm) {E};
\draw[dsa edge] (a)--(b) (a)--(c) (b)--(d) (c)--(e);
\node[font=\small] at (0,-1.2){1 edge};
\node[font=\small] at (0,-2.4){2 edges};
\end{tikzpicture}
~~~

Start at A. Visit its neighbours before moving to vertices two edges away. A queue is exactly the storage rule we need: vertices discovered first wait at the front. Mark each vertex as discovered as soon as it is added, not when it is removed. Otherwise two neighbours might add the same vertex repeatedly.

| Removed from queue | New discoveries | Queue |
| --- | --- | --- |
| A | $B$,$C$ | $B$,$C$ |
| $B$ | $D$ | $C$,$D$ |
| $C$ | none | $D$ |
| $D$ | none | empty |

~~~pseudocode
FUNCTION bfs(adj,start)
    dist ← V entries of -1
    parent ← V entries of NONE
    q ← QUEUE()
    dist[start] ← 0
    q.ENQUEUE(start)
    WHILE NOT q.EMPTY()
        u ← q.DEQUEUE()
        FOR EACH v IN adj[u]
            IF dist[v] = -1
                dist[v] ← dist[u]+1
                parent[v] ← u
                q.ENQUEUE(v)
    RETURN (dist,parent)
~~~

The first discovered path to a vertex uses the fewest edges. Why? Every vertex at distance $d$ is processed before vertices at distance $d+1$. A path using fewer edges would have reached it in an earlier round. This is true for unweighted graphs or equal-cost edges, not arbitrary weights.

To reconstruct a path to $D$, follow parent references $D \to  B \to  A$ and reverse them. If its distance is -1 there is no path from the start.

## C. Depth-first search (DFS)

Depth-first search follows a branch before backtracking.

Imagine exploring a maze with junctions. Follow a passage until it ends or reaches a previously visited junction. Then return to the most recent junction with an unexplored passage. This is the depth-first rule. The stack of unfinished junctions is similar to the sequence of nested calls we saw in recursion. Marking visited junctions is essential in a maze with loops, because returning to an earlier junction otherwise looks like a new passage to explore.

DFS follows one branch as far as possible, then returns to try another branch. We already used recursive DFS in [Tree traversal](/DSA-Guide/Trees/Traversal/); now the visited set prevents repeated work.

~~~pseudocode
PROCEDURE dfs(u)
    visited[u] ← true
    VISIT u
    FOR EACH v IN adj[u]
        IF NOT visited[v]
            dfs(v)
~~~

For the example, visiting neighbours in alphabetical order gives A, $B$, $C$, $D$. $C$ cannot start the branch back to A because A is already marked. DFS does not promise a shortest path: the first branch may take a long detour.

An explicit stack can replace recursion. Push the start; pop a vertex, skip it if already visited, otherwise mark it and push its neighbours in reverse order. This gives the same visit order as recursive DFS for fixed neighbour ordering. It may hold multiple pending entries for a vertex; mark-on-push instead avoids duplicates but can change the order relative to recursion.

For BFS each vertex enters the queue once. For DFS each vertex is expanded once. Each adjacency entry is checked once. Time is $O(V+E)$ and BFS/recursive DFS use $O(V)$ working space. The explicit pop-mark DFS below can use $O(V+E)$ pending storage. With a matrix, scanning neighbours costs $O(V^2)$ in the worst case.

## D. Components and cycles

Traversal can identify connected components and cycles.

Run DFS from each as-yet-unvisited vertex. Every new start identifies another component in an undirected graph. For the example, start at A, discover A $B$ $C$ $D$, then start at $E$; the count is two.

For an undirected simple graph, during DFS ignore the edge back to the parent. If we encounter another visited neighbour, the graph contains a cycle. The parent edge merely represents the same connection in the opposite direction.

For a directed graph we need to know whether a visited node is still on the active call chain. Give each vertex one of three states: unvisited, active or finished. A directed edge to an active vertex closes a cycle. An edge to a finished vertex does not necessarily close one. Mark a vertex finished only after exploring every outgoing connection. This lets us distinguish a return to an unfinished ancestor from another route to a vertex whose descendants have already been checked.

~~~pseudocode
FUNCTION cycle(u)
    state[u] ← ACTIVE
    FOR v IN adj[u]
        IF state[v] = ACTIVE
            RETURN true
        IF state[v] = UNVISITED AND cycle(v)
            RETURN true
    state[u] ← FINISHED
    RETURN false
~~~

Run this function from every unvisited vertex. Each vertex becomes active and finished at most once, giving $O(V+E)$ time and $O(V)$ working space.

## E. Directed acyclic graphs (DAGs)

A directed acyclic graph has directed edges but no directed cycles.

A critical path network represents activities and their prerequisites. You cannot start painting a wall before the relevant preparation has finished. The direction of each arrow captures an ordering constraint, rather than a physical road. If the arrows form a directed cycle, each activity in the cycle would need another activity to be completed first. No valid starting order exists.

Topological sorting answers which activities can be completed before their dependents. It does not by itself calculate the time needed to finish a project. With durations, a further pass through the topological order can calculate earliest finishing times.

A DAG is a directed graph with no directed cycle. Suppose an app build needs to compile source code and process images before bundling the result. Edges point from prerequisite to dependent task.

~~~tikz Build dependency DAG: compile and images before bundle, bundle before publish
\begin{tikzpicture}
\node[dsa cell,minimum width=1.7cm] (a) at (-1.5,0) {Compile};
\node[dsa cell,minimum width=1.7cm] (b) at (1.5,0) {Images};
\node[dsa cell,minimum width=1.7cm] (c) at (0,-1.3) {Bundle};
\node[dsa cell,minimum width=1.7cm] (d) at (0,-2.6) {Publish};
\foreach \x/\y in {a/c,b/c,c/d}{\draw[dsa arrow] (\x)--(\y);}
\end{tikzpicture}
~~~

A topological order places every prerequisite before its dependent task. Count incoming edges (indegree) for each vertex. Start with all vertices having indegree zero, because none of their prerequisites remain. Remove one, reduce the indegree of its neighbours, and add any whose count becomes zero. If vertices remain but none have zero indegree, a cycle prevents completion.

~~~pseudocode
FUNCTION topological(adj)
    indegree ← V zeros
    FOR EACH edge u→v
        indegree[v] ← indegree[v]+1
    q ← all vertices with indegree zero
    out ← []
    WHILE q not empty
        u ← q.DEQUEUE()
        APPEND u TO out
        FOR EACH v IN adj[u]
            indegree[v] ← indegree[v]-1
            IF indegree[v] = 0
                q.ENQUEUE(v)
    IF LENGTH(out) ≠ V
        RETURN NONE
    RETURN out
~~~

Each vertex and edge is processed once, so time and auxiliary space are $O(V+E)$ and $O(V)$ respectively, excluding the adjacency list. A DAG may have multiple valid orders.

~~~context
{"title":"Build dependencies","paragraphs":["Python's graphlib.TopologicalSorter accepts tasks and their predecessors, allowing a program to find tasks ready to run. Tasks can run when their predecessors are complete. A dependency cycle prevents a valid complete ordering."],"reference":{"label":"Python graphlib documentation","url":"https://docs.python.org/3/library/graphlib.html"}}
~~~

Try [VisuAlgo graph traversal](https://visualgo.net/en/dfsbfs). Weighted shortest paths are developed in [Shortest paths](/DSA-Guide/Shortest-Paths/).

## F. Implementations

The following programs use integer vertices from zero through $V-1$. Topological sorting returns `NONE`/`nullopt` for cyclic graphs. Component counting and the undirected cycle check assume an undirected graph without self-loops or parallel edges.

### C++17
~~~cpp
#include <cassert>
#include <optional>
#include <queue>
#include <stack>
#include <vector>
using namespace std;
using Graph=vector<vector<int>>;
// Record distance and predecessor on first discovery.
pair<vector<int>,vector<int>> bfs(const Graph& g,int s){
    vector<int>d(g.size(),-1),p(g.size(),-1);queue<int>q;
    d[s]=0;q.push(s);
    while(!q.empty()){
        int u=q.front();q.pop();
        for(int v:g[u])if(d[v]<0){d[v]=d[u]+1;p[v]=u;q.push(v);}
    }
    return {d,p};
}
// Finish each reachable branch before returning.
void dfs(const Graph& g,int u,vector<bool>& seen,vector<int>& out){
    seen[u]=true;out.push_back(u);
    for(int v:g[u])if(!seen[v])dfs(g,v,seen,out);
}
// Use a stack to replace recursive calls.
vector<int> iterative(const Graph& g,int s){
    vector<bool> seen(g.size());vector<int> out;stack<int> st;st.push(s);
    while(!st.empty()){
        int u=st.top();st.pop();if(seen[u])continue;
        seen[u]=true;out.push_back(u);
        for (int i = int(g[u].size()) - 1; i >= 0; i--) {
            int v = g[u][i];
            if (!seen[v]) st.push(v);
        }
    }
    return out;
}
// Start a traversal from each unvisited component.
int components(const Graph& g){
    vector<bool> seen(g.size());vector<int> out;int count=0;
    for(int u=0;u<int(g.size());++u)if(!seen[u]){++count;dfs(g,u,seen,out);}
    return count;
}
// Ignore the edge back to the parent.
bool undirected_visit(const Graph& g, int u, int parent, vector<bool>& seen) {
    seen[u] = true;
    for (int v : g[u]) {
        if (v == parent) continue;
        if (seen[v]) return true;
        if (undirected_visit(g, v, u, seen)) return true;
    }
    return false;
}

bool undirected_cycle(const Graph& g) {
    vector<bool> seen(g.size(), false);
    for (int u = 0; u < g.size(); u++) {
        if (!seen[u] && undirected_visit(g, u, -1, seen)) return true;
    }
    return false;
}
// Detect edges into the active recursion path.
bool directed_visit(const Graph& g, int u, vector<int>& state) {
    state[u] = 1;
    for (int v : g[u]) {
        if (state[v] == 1) return true;
        if (state[v] == 0 && directed_visit(g, v, state)) return true;
    }
    state[u] = 2;
    return false;
}

bool directed_cycle(const Graph& g) {
    vector<int> state(g.size(), 0);
    for (int u = 0; u < g.size(); u++) {
        if (state[u] == 0 && directed_visit(g, u, state)) return true;
    }
    return false;
}
// Process vertices with no remaining incoming edges.
optional<vector<int>> topo(const Graph& g){
    vector<int> d(g.size()),out;queue<int> q;
    for (const vector<int>& row : g) {
        for (int v : row) {
            d[v]++;
        }
    }
    for(int u=0;u<int(g.size());++u)if(!d[u])q.push(u);
    while(!q.empty()){
        int u=q.front();q.pop();out.push_back(u);
        for(int v:g[u])if(--d[v]==0)q.push(v);
    }
    if(out.size()!=g.size())return nullopt;
    return out;
}
int main(){
    Graph g{{1,2},{0,2,3},{0,1},{1},{}};
    auto [d,p]=bfs(g,0);assert((d==vector<int>{0,1,1,2,-1}));assert(p[3]==1);
    vector<bool> seen(5);vector<int> out;dfs(g,0,seen,out);
    assert(out==iterative(g,0));assert(components(g)==2);assert(undirected_cycle(g));
    assert(!undirected_cycle(Graph{{1},{0,2},{1}}));
    assert((topo(Graph{{2},{2},{3},{}}).value()==vector<int>{0,1,2,3}));
    assert(!topo(Graph{{1},{0}}));assert(topo(Graph{})->empty());
    assert(directed_cycle(Graph{{1},{0}}));assert(!directed_cycle(Graph{{2},{2},{3},{}}));
}
~~~

### Python
~~~python
from collections import deque

# Record distance and predecessor on first discovery.
def bfs(g,s):
    d,p=[-1]*len(g),[-1]*len(g)
    q=deque([s]);d[s]=0
    while q:
        u=q.popleft()
        for v in g[u]:
            if d[v]<0:
                d[v],p[v]=d[u]+1,u
                q.append(v)
    return d,p

# Finish each reachable branch before returning.
def dfs(g,u,seen,out):
    seen[u]=True
    out.append(u)
    for v in g[u]:
        if not seen[v]:
            dfs(g,v,seen,out)

# Use a stack to replace recursive calls.
def iterative(g,s):
    seen=[False]*len(g)
    out,st=[],[s]
    while st:
        u=st.pop()
        if seen[u]:
            continue
        seen[u]=True
        out.append(u)
        for i in range(len(g[u]) - 1, -1, -1):
            v = g[u][i]
            if not seen[v]:
                st.append(v)
    return out

# Start a traversal from each unvisited component.
def components(g):
    seen=[False]*len(g)
    count=0
    for u in range(len(g)):
        if not seen[u]:
            count+=1
            dfs(g,u,seen,[])
    return count

# Ignore the edge back to the parent.
def undirected_cycle(g):
    seen=[False]*len(g)
    def walk(u,parent):
        seen[u]=True
        for v in g[u]:
            if v==parent:
                continue
            if seen[v] or walk(v,u):
                return True
        return False
    for u in range(len(g)):
        if not seen[u] and walk(u, -1):
            return True
    return False

# Detect edges into the active recursion path.
def directed_cycle(g):
    state=[0]*len(g)
    def walk(u):
        state[u]=1
        for v in g[u]:
            if state[v]==1 or (state[v]==0 and walk(v)):
                return True
        state[u]=2
        return False
    for u in range(len(g)):
        if state[u] == 0 and walk(u):
            return True
    return False

# Process vertices with no remaining incoming edges.
def topo(g):
    d=[0]*len(g)
    for row in g:
        for v in row:
            d[v]+=1
    q = deque()
    for u in range(len(g)):
        if d[u] == 0:
            q.append(u)
    out=[]
    while q:
        u=q.popleft()
        out.append(u)
        for v in g[u]:
            d[v]-=1
            if d[v]==0:
                q.append(v)
    if len(out) != len(g):
        return None
    return out

g=[[1,2],[0,2,3],[0,1],[1],[]]
d,p=bfs(g,0)
assert d==[0,1,1,2,-1] and p[3]==1
out=[]
dfs(g,0,[False]*5,out)
assert out==iterative(g,0)
assert components(g)==2 and undirected_cycle(g)
assert not undirected_cycle([[1],[0,2],[1]])
assert topo([[2],[2],[3],[]])==[0,1,2,3]
assert topo([[1],[0]]) is None and topo([])==[]
assert directed_cycle([[1],[0]]) and not directed_cycle([[2],[2],[3],[]])
~~~


