---
title: Backtracking and heuristic search
group: Algorithms
order: 29
---

Backtracking and informed search explore possible solutions selectively.


Sometimes there are so many possible answers that I'd rather not construct every complete one. We can build an answer piece by piece and check whether the choices we've made still allow us to finish it. If they don't, there's no reason to keep exploring that branch.

## A. Backtracking

Backtracking builds a solution incrementally and abandons invalid branches.

When solving simultaneous equations, we do not normally test every possible pair of values. We use constraints to eliminate choices that cannot work. Backtracking applies a related idea to problems whose unknowns have discrete possible values. Imagine choosing subjects for a timetable: after selecting a subject, discard any later choice that clashes with it. If no remaining choice is legal, undo the earlier decision and try another subject.

We can use a probability tree to picture the search, with a branch for each possible decision. Once our partial decisions make a valid answer impossible, we can cross out the entire branch. This is pruning: we don't need to know the outcomes of all its descendants to know that none of them will work.


Take three items A,$B$,$C$ and suppose we want to choose a subset. As we go through the items, we either include the next one or leave it out. Draw those choices as a tree and we'll have a way to follow the decisions remembered by each call.

~~~tikz Decision tree for including or excluding the first two items
\begin{tikzpicture}
\node[dsa cell] (r) at (0,0) {Start};
\node[dsa cell] (a) at (-2,-1.3) {A};
\node[dsa cell] (b) at (2,-1.3) {none};
\node[dsa cell] (c) at (-3,-2.6) {A,B};
\node[dsa cell] (d) at (-1,-2.6) {A};
\node[dsa cell] (e) at (1,-2.6) {B};
\node[dsa cell] (f) at (3,-2.6) {none};
\foreach \x/\y in {r/a,r/b,a/c,a/d,b/e,b/f}{\draw[dsa arrow] (\x)--(\y);}
\end{tikzpicture}
~~~

Choose, explore, then undo the choice before exploring another option. This is called backtracking. When we change a shared collection, the undo step matters: the next branch must start with exactly the earlier partial answer.

~~~pseudocode
PROCEDURE subsets(i)
    IF i = n
        REPORT a copy of chosen
        RETURN
    subsets(i+1)
    APPEND a[i] TO chosen
    subsets(i+1)
    REMOVE last item FROM chosen
~~~

There are $2^n$ possible subsets, so even the best algorithm that explicitly reports all subsets must produce exponentially many results. Backtracking becomes more helpful when we can reject branches early. This is called pruning.

## B. Sudoku

Sudoku can be solved by trying legal values and undoing unsuccessful choices.

Think of each empty cell as an unknown with a small domain: the digits that are still possible. Filling one cell changes the allowed values of other cells in its row, column and box. A cell with no remaining allowed value is like an inconsistent set of equations. Rather than continuing to fill the board, return to the most recent choice that may have caused the inconsistency. The solver keeps the valid part of the working and changes only what is necessary.


A Sudoku grid has nine rows, nine columns and nine $3\cdot 3$ boxes. Each must contain digits 1 through 9 without repetition. Start with a valid partially filled grid. Find an empty cell. Try digits that are absent from that cell's row, column and box. If none work, return failure to the caller.

If a candidate leads to a contradiction later, restore the cell to empty and try another candidate. A successful recursive call leaves the completed grid in place. A failed call restores the grid to the state it received.

~~~pseudocode
FUNCTION solve(board)
    find an empty cell (r,c)
    IF no empty cell exists
        RETURN true
    FOR digit FROM 1 TO 9
        IF digit is allowed at (r,c)
            board[r][c] ← digit
            IF solve(board)
                RETURN true
            board[r][c] ← EMPTY
    RETURN false
~~~

The algorithm never tries an immediately illegal move. It can still take exponential time in the number of empty cells: a crude upper bound is $9^e$ attempted combinations for $e$ empty cells. Choosing the empty cell with the fewest legal options can reveal contradictions sooner. Our code uses the first empty cell for clarity. The stack has at most $e+1$ calls.

~~~context
{
  "title": "Checking a Sudoku board",
  "paragraphs": [
    "A Sudoku application displays fixed clues and editable cells. Every proposed digit must satisfy the constraints of its row, column and three-by-three box.",
    "A backtracking solver can keep the same grid in memory, try a legal digit and undo that choice when it leads to a contradiction. The interface shows the type of board that the solver operates on."
  ],
  "image": "sudoku",
  "caption": "GNOME Sudoku running on Debian Lenny.",
  "reference": {
    "label": "GNOME Sudoku",
    "url": "https://apps.gnome.org/Sudoku/"
  }
}
~~~

## C. Best-first search

Best-first search explores the most promising candidate next.

For pathfinding, we often want to choose the next location based on how promising it looks. BFS uses a queue, DFS a stack and Dijkstra a priority queue ordered by known cost. Best-first search is a broader family in which a priority determines the next state explored.

Let $h(u)$ estimate how far a vertex $u$ is from the goal. Greedy best-first search chooses the vertex with the smallest $h$. It can find a route quickly when the estimate is informative, but it ignores the cost already spent. A location that appears close to the goal may require a long detour to reach.

## D. A* search

A* combines the cost so far with an estimate of the remaining cost.

The magnitude of a displacement vector provides a lower bound on path length. Suppose a path goes from point A to point $B$ through several intermediate points. Adding the displacement vectors produces the direct displacement from A to $B$. The sum of their magnitudes is at least the magnitude of that direct displacement, by the triangle inequality.

If edge costs represent physical lengths, straight-line distance to the goal is therefore a lower bound on the remaining cost. On a grid allowing only horizontal and vertical steps of unit cost, the sum of the absolute coordinate differences is an even more natural lower bound. Neither calculation tells us exactly how to avoid walls. They tell us how optimistic a route can be, which helps decide where to search next.

::: why A distance lower bound

Suppose two locations differ by three horizontal units and two vertical units. The direct distance is $\sqrt{3^2+2^2}=\sqrt{13}$. If movement is restricted to unit horizontal and vertical steps, at least $3+2=5$ moves are necessary. Obstacles can increase the required number of moves, but cannot reduce it. This explains the choice of Manhattan distance for that grid model.

:::

~~~tikz A direct displacement vector is no longer than the sum of the detour vectors
\begin{tikzpicture}
\node[dsa node] (a) at (0,0){A};
\node[dsa node] (b) at (0,2){B};
\node[dsa node,dsa highlight] (g) at (3,2){G};
\draw[dsa arrow,thick] (a)--node[left]{$\mathbf u$}(b);
\draw[dsa arrow,thick] (b)--node[above]{$\mathbf v$}(g);
\draw[dsa arrow,very thick,dsaamberedge] (a)--node[below right]{$\mathbf u+\mathbf v$}(g);
\node[font=\small] at (1.5,-.7){Direct distance is a lower bound};
\end{tikzpicture}
~~~


A* combines the two kinds of information. Let $g(u)$ be the best known cost from the start to $u$, and $h(u)$ an estimate of the remaining cost. The priority is

$$
f(u)=g(u)+h(u).
$$

On a four-direction grid where each step costs one, Manhattan distance (the absolute row difference plus absolute column difference) is a lower bound on the remaining cost. Walls can make the actual route longer, but cannot make it shorter. A heuristic that never overestimates the true remaining cost is called admissible.

~~~tikz Grid with start S, goal G, walls and a possible route around them
\begin{tikzpicture}
\foreach \r in {0,...,3}{\foreach \c in {0,...,4}{
\node[dsa cell,minimum width=.75cm,minimum height=.75cm] at (.75*\c,-.75*\r) {};
}}
\foreach \r/\c in {0/2,1/2,2/2}{\node[dsa cell,fill=gray!40,minimum width=.75cm,minimum height=.75cm] at (.75*\c,-.75*\r) {};}
\node[dsa cell,dsa highlight,minimum width=.75cm,minimum height=.75cm] at (0,0) {S};
\node[dsa cell,dsa highlight,minimum width=.75cm,minimum height=.75cm] at (3,0) {G};
\draw[dsa arrow,very thick] (0,-.4)--(0,-2.25)--(3,-2.25)--(3,-.4);
\end{tikzpicture}
~~~

A consistent heuristic also satisfies $h(u) \le  w(u,v)+h(v)$ for every edge. Manhattan distance is consistent for the grid above. With nonnegative costs, an admissible heuristic, $h(goal)=0$ and the ability to reopen improved vertices, A* can stop when it removes the goal with its current best cost. A cheaper goal path would still contain a frontier vertex with $f$ no greater than that cheaper path cost, contradicting the choice of goal as minimum $f$.

~~~pseudocode
g[start] ← 0; other g values ← INFINITY
pq ← MIN_HEAP containing (h(start),0,start)
WHILE pq not empty
    (priority,cost,u) ← POP_MIN(pq)
    IF cost ≠ g[u]
        CONTINUE
    IF u = goal
        RETURN cost
    FOR EACH (v,w) IN adj[u]
        IF cost+w < g[v]
            g[v] ← cost+w
            PUSH (g[v]+h(v),g[v],v) INTO pq
RETURN NO_PATH
~~~

Setting $h$ to zero gives Dijkstra. Greedy best-first uses $h$ alone and cannot guarantee a cheapest route. A* can avoid exploring many unpromising vertices, but it has no general guarantee of exploring fewer vertices than Dijkstra. For a finite grid with a consistent heuristic each vertex is expanded at most once; lazy heap storage can be linear in edges. In implicit search spaces the number of possible states can itself be exponential.

~~~context
{
  "title": "Route finding",
  "paragraphs": [
    "A map application can represent roads or paths as weighted connections and use a heuristic based on distance to the destination. A* is particularly useful when the target is known, unlike a single-source search that needs distances to every location.",
    "NetworkX provides an astar_path function that accepts a heuristic for estimating remaining cost."
  ],
  "reference": {
    "label": "NetworkX A* documentation",
    "url": "https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.astar.astar_path.html"
  },
  "image": "route-planner",
  "caption": "OpenTripPlanner displaying a route on an OpenStreetMap base map."
}
~~~

## E. Implementations

The Sudoku solver assumes valid initial clues and uses zero for empty. The search functions work on finite weighted graphs with nonnegative costs; best-first returns the cost of the route found, not necessarily the minimum. A* accepts admissible estimates with zero at the goal. Both allow improved distances and skip stale queue entries.

### C++17
~~~cpp
#include <bits/stdc++.h>
using namespace std;

using Board = vector<vector<int>>;

// Reject conflicts in the row, column or box.
bool allowed(const Board& b, int r, int c, int x) {
    for (int i = 0; i < 9; i++) {
        if (b[r][i] == x || b[i][c] == x) {
            return false;
        }
    }
    int boxRow = (r / 3) * 3;
    int boxCol = (c / 3) * 3;
    for (int row = boxRow; row < boxRow + 3; row++) {
        for (int col = boxCol; col < boxCol + 3; col++) {
            if (b[row][col] == x) {
                return false;
            }
        }
    }
    return true;
}

// Try each valid digit; undo failed choices.
bool sudoku(Board& b) {
    for (int r = 0; r < 9; ++r) {
        for (int c = 0; c < 9; ++c) {
            if (!b[r][c]) {
                for (int x = 1; x <= 9; ++x) {
                    if (allowed(b, r, c, x)) {
                        b[r][c] = x;
                        if (sudoku(b)) {
                            return true;
                        }
                        b[r][c] = 0;
                    }
                }
                return false;
            }
        }
    }
    return true;
}

// Explore inclusion and exclusion at each position.
void subsets(const vector<int>& a, int i, vector<int>& chosen, vector<vector<int>>& out) {
    if (i == int(a.size())) {
        out.push_back(chosen);
        return;
    }
    subsets(a, i + 1, chosen, out);
    chosen.push_back(a[i]);
    subsets(a, i + 1, chosen, out);
    chosen.pop_back();
}

using Graph = vector<vector<pair<int, int>>>;

// Prioritise the frontier using the chosen heuristic.
long long search(const Graph& g, int s, int goal, const vector<int>& h, bool greedy) {
    const long long INF = 1LL << 60;
    vector<long long> d(g.size(), INF);
    using Entry = tuple<long long, long long, int>;
    priority_queue<Entry, vector<Entry>, greater<Entry>> q;
    d[s] = 0;
    q.push({h[s], 0, s});
    while (!q.empty()) {
        auto [f, cost, u] = q.top();
        q.pop();
        if (cost != d[u]) {
            continue;
        }
        if (u == goal) {
            return cost;
        }
        for (auto [v, w] : g[u]) {
            if (cost + w < d[v]) {
                d[v] = cost + w;
                q.push({(greedy ? 0 : d[v]) + h[v], d[v], v});
            }
        }
    }
    return -1;
}
~~~

~~~cpp-test
int main() {
    vector<int> chosen;
    vector<vector<int>> out;
    subsets({1, 2, 3}, 0, chosen, out);
    assert(out.size() == 8 && chosen.empty());
    Board b{{5, 3, 0, 0, 7, 0, 0, 0, 0}, {6, 0, 0, 1, 9, 5, 0, 0, 0}, {0, 9, 8, 0, 0, 0, 0, 6, 0},
            {8, 0, 0, 0, 6, 0, 0, 0, 3}, {4, 0, 0, 8, 0, 3, 0, 0, 1}, {7, 0, 0, 0, 2, 0, 0, 0, 6},
            {0, 6, 0, 0, 0, 0, 2, 8, 0}, {0, 0, 0, 4, 1, 9, 0, 0, 5}, {0, 0, 0, 0, 8, 0, 0, 7, 9}};
    assert(sudoku(b) && b[0][2] == 4 && b[8][0] == 3);
    Graph g{{{1, 10}, {2, 1}}, {{3, 1}}, {{3, 3}}, {}};
    vector<int> h{0, 1, 3, 0};
    assert(search(g, 0, 3, h, false) == 4 && search(g, 0, 3, h, true) == 11);
    assert(search(g, 3, 0, h, false) == -1);
}
~~~

### Python
~~~python
import heapq


# Reject conflicts in the row, column or box.
def allowed(b, r, c, x):
    for i in range(9):
        if b[r][i] == x or b[i][c] == x:
            return False
    box_row = (r // 3) * 3
    box_col = (c // 3) * 3
    for row in range(box_row, box_row + 3):
        for col in range(box_col, box_col + 3):
            if b[row][col] == x:
                return False
    return True


# Try each valid digit; undo failed choices.
def sudoku(b):
    for r in range(9):
        for c in range(9):
            if b[r][c] == 0:
                for x in range(1, 10):
                    if allowed(b, r, c, x):
                        b[r][c] = x
                        if sudoku(b):
                            return True
                        b[r][c] = 0
                return False
    return True


# Explore inclusion and exclusion at each position.
def subsets(a):
    chosen, out = [], []

    def walk(i):
        if i == len(a):
            out.append(chosen.copy())
            return
        walk(i + 1)
        chosen.append(a[i])
        walk(i + 1)
        chosen.pop()

    walk(0)
    return out


# Prioritise the frontier using the chosen heuristic.
def search(g, s, goal, h, greedy=False):
    d = [float("inf")] * len(g)
    d[s] = 0
    q = [(h[s], 0, s)]
    while q:
        _, cost, u = heapq.heappop(q)
        if cost != d[u]:
            continue
        if u == goal:
            return cost
        for v, w in g[u]:
            if cost + w < d[v]:
                d[v] = cost + w
                priority = h[v]
                if not greedy:
                    priority += d[v]
                heapq.heappush(q, (priority, d[v], v))
    return -1
~~~

~~~python-test
assert len(subsets([1, 2, 3])) == 8 and subsets([]) == [[]]
b = [
    [5, 3, 0, 0, 7, 0, 0, 0, 0],
    [6, 0, 0, 1, 9, 5, 0, 0, 0],
    [0, 9, 8, 0, 0, 0, 0, 6, 0],
    [8, 0, 0, 0, 6, 0, 0, 0, 3],
    [4, 0, 0, 8, 0, 3, 0, 0, 1],
    [7, 0, 0, 0, 2, 0, 0, 0, 6],
    [0, 6, 0, 0, 0, 0, 2, 8, 0],
    [0, 0, 0, 4, 1, 9, 0, 0, 5],
    [0, 0, 0, 0, 8, 0, 0, 7, 9],
]
assert sudoku(b) and b[0][2] == 4 and b[8][0] == 3
g = [[(1, 10), (2, 1)], [(3, 1)], [(3, 3)], []]
h = [0, 1, 3, 0]
assert search(g, 0, 3, h) == 4 and search(g, 0, 3, h, True) == 11
assert search(g, 3, 0, h) == -1
~~~


