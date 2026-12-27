---
title: Backtracking and heuristic search
group: Algorithms
order: 250
description: Explore decision trees, pruning, constraint-based search and heuristics including A*.
---

[Dynamic programming](/DSA-Guide/Dynamic-Programming/) combines different sequences of decisions into shared states when their remaining subproblems are identical. Sometimes the information needed to describe a state is much larger. Different partial solutions may impose different constraints on the choices that remain available. Instead of storing answers for every possible state, we can explore possible solutions selectively. Backtracking builds partial solutions and abandons branches that cannot succeed.

Heuristic search uses estimates to decide which states are worth exploring first. Both approaches aim to avoid unnecessary exploration, but they do so in different ways.

## A. Backtracking

Backtracking explores a sequence of decisions by building a partial solution, exploring its possible extensions and undoing decisions when returning to an earlier state.

<!-- dsa-anchor: exploring-a-decision-tree -->

### Exploring and pruning the decision tree

The available items are $A$, $B$ and $C$. To construct a subset, we make one decision for each item: include it or exclude it.

~~~tikz Each level represents a decision about one item
\begin{tikzpicture}
  \node[dsa cell] (r) at (0,0) {$\emptyset$};

  \node[dsa cell] (a) at (-2.4,-1.5) {A};
  \node[dsa cell] (b) at (2.4,-1.5) {$\emptyset$};

  \node[dsa cell] (c) at (-3.6,-3) {A,B};
  \node[dsa cell] (d) at (-1.2,-3) {A};
  \node[dsa cell] (e) at (1.2,-3) {B};
  \node[dsa cell] (f) at (3.6,-3) {$\emptyset$};

  \draw[dsa arrow] (r)--node[above left,font=\small]{Take A}(a);
  \draw[dsa arrow] (r)--node[above right,font=\small]{Skip A}(b);

  \draw[dsa arrow] (a)--node[left,font=\small]{Take B}(c);
  \draw[dsa arrow] (a)--node[right,font=\small]{Skip B}(d);

  \draw[dsa arrow] (b)--node[left,font=\small]{Take B}(e);
  \draw[dsa arrow] (b)--node[right,font=\small]{Skip B}(f);
\end{tikzpicture}
~~~

The tree represents possible sequences of decisions. Unlike the trees stored in earlier data structures, we do not need to construct this tree in memory. Recursive calls allow us to explore its branches as needed.

At each call, we maintain:

- The index of the next item to consider.
- The items selected so far.

~~~pseudocode
PROCEDURE subsets(i)
    IF i = n
        REPORT a copy of chosen
        RETURN

    APPEND a[i] TO chosen
    subsets(i+1)
    REMOVE last item FROM chosen

    subsets(i+1)
~~~

The first recursive call explores subsets containing the current item. After it returns, remove that item before exploring subsets that exclude it. This restores the partial solution to its earlier state.

::: definition Backtracking
Backtracking explores possible extensions of a partial solution and returns to earlier decisions when an extension has been fully explored or cannot succeed.
:::

<!-- dsa-anchor: pruning-the-search -->

We now want only subsets whose elements sum to 5. The available values are 2, 3 and 4, and all values are positive. If the current sum exceeds 5, adding more elements cannot produce a valid solution. There is no need to explore the remaining decisions in that branch.

~~~tikz A subset search with branches pruned when their sum exceeds five
\begin{tikzpicture}
  \node[dsa node] (r) at (0,0) {0};

  \node[dsa node] (a) at (-2.6,-1.3) {2};
  \node[dsa node] (b) at (2.6,-1.3) {0};

  \node[dsa node,dsa highlight] (c) at (-3.9,-2.6) {5};
  \node[dsa node] (d) at (-1.3,-2.6) {2};
  \node[dsa node] (e) at (1.3,-2.6) {3};
  \node[dsa node] (f) at (3.9,-2.6) {0};

  \draw[dsa arrow] (r)--(a) (r)--(b);
  \draw[dsa arrow] (a)--(c) (a)--(d);
  \draw[dsa arrow] (b)--(e) (b)--(f);

  \node[dsa node,fill=dsaamber,draw=dsaamberedge]
    (g) at (-2,-4) {6};

  \node[dsa node,fill=dsaamber,draw=dsaamberedge]
    (h) at (.7,-4) {7};

  \draw[dsa arrow,dsaamberedge] (d)--(g);
  \draw[dsa arrow,dsaamberedge] (e)--(h);

  \node[font=\small,below] at (c.south) {Solution};
  \node[font=\small,below] at (g.south) {Prune};
  \node[font=\small,below] at (h.south) {Prune};
\end{tikzpicture}
~~~

Only selected branches of the final level are shown. The subset containing 2 and 3 reaches the target. The subsets containing 2 and 4 or 3 and 4 exceed it.

::: definition Pruning
Pruning discards a branch of the search when we can establish that none of its extensions can produce a required solution.
:::

~~~pseudocode
PROCEDURE subset_sum(i,total)
    IF total > target
        RETURN

    IF total = target
        REPORT a copy of chosen
        RETURN

    IF i = n
        RETURN

    APPEND a[i] TO chosen
    subset_sum(i+1,total+a[i])
    REMOVE last item FROM chosen

    subset_sum(i+1,total)
~~~

The pruning rule relies on all values being strictly positive. If negative values were allowed, a later choice could reduce the total again.

<!-- dsa-anchor: backtracking-and-dynamic-programming -->

### Repeated states and complexity

For the subset sum problem, different sequences of decisions can reach the same index and current sum. If we only need to determine whether a solution exists, these states can share an answer. Dynamic programming could store the result for each pair `(i,total)`. If we need to report every valid subset, however, the selected items themselves matter. Different subsets may reach the same total but still represent different required outputs.

| Approach | What it does |
| --- | --- |
| Exhaustive search | Explores every complete sequence of decisions. |
| Backtracking with pruning | Rejects partial solutions that cannot succeed. |
| Dynamic programming | Reuses answers to equivalent subproblems. |

Backtracking and dynamic programming can also be combined by memoising the results of repeated search states.

<!-- dsa-anchor: complexity -->

For $n$ items, the complete binary decision tree contains $2^n$ leaves. Exploring the tree without copying the output takes $\Theta(2^n)$ time. Explicitly storing every subset requires $\Theta(n2^n)$ time and output storage. The recursive stack and current subset require $O(n)$ auxiliary space. Pruning can substantially reduce the number of explored states, but the worst-case running time can remain exponential.

## B. Constraint-based search

In the subset example, we used a numerical constraint to reject branches. Other problems have constraints involving several different parts of a partial solution. Sudoku is an example of a constraint satisfaction problem. We have variables representing empty cells, possible values for each variable and constraints describing which combinations of values are allowed.

<!-- dsa-anchor: sudoku -->

### Solving Sudoku

A Sudoku board contains nine rows, nine columns and nine $3\times3$ boxes. Every completed row, column and box must contain the digits 1 through 9 without repetition. When filling an empty cell, we can immediately exclude digits that already appear in its row, column or box.

~~~tikz The constraints affecting a selected Sudoku cell
\begin{tikzpicture}
  \foreach \r in {0,...,8}{
    \foreach \c in {0,...,8}{
      \pgfmathtruncatemacro{\affected}{
        (\r==4)||(\c==4)||
        ((\r>=3)&&(\r<=5)&&(\c>=3)&&(\c<=5))
      }

      \ifnum\affected=1
        \node[dsa cell,fill=dsablue,minimum size=.45cm]
          at (\c*.45,-\r*.45) {};
      \else
        \node[dsa cell,minimum size=.45cm]
          at (\c*.45,-\r*.45) {};
      \fi
    }
  }

  \foreach \k in {0,3,6,9}{
    \draw[thick] ({\k*.45-.225},.225)
      --({\k*.45-.225},-3.825);

    \draw[thick] (-.225,{.225-\k*.45})
      --(3.825,{.225-\k*.45});
  }

  \node[dsa cell,dsa highlight,minimum size=.45cm]
    at (1.8,-1.8) {?};
\end{tikzpicture}
~~~

The highlighted row, column and box determine which digits are currently legal. A digit may satisfy all immediate constraints but still prevent the board from being completed later. We therefore need to explore the consequences of each legal choice.

<!-- dsa-anchor: solving-the-board -->

Choose an empty cell and try each legal digit. If a recursive call succeeds, retain the completed board. If it fails, restore the cell to empty and try another digit.

~~~pseudocode
FUNCTION solve(board)
    find an empty cell (r,c)

    IF no empty cell exists
        RETURN true

    FOR digit ← 1 TO 9
        IF digit is allowed at (r,c)
            board[r][c] ← digit

            IF solve(board)
                RETURN true

            board[r][c] ← EMPTY

    RETURN false
~~~

A failed call restores the board to the state it received. A successful call leaves the completed solution in place. This is different from subset enumeration, where we continue searching after finding a solution.

<!-- dsa-anchor: choosing-which-cell-to-fill -->

The order in which we explore choices can affect the size of the search tree.

Suppose three empty cells have the following possible digits.

| Cell | Legal digits |
| --- | --- |
| $A$ | 2, 4, 7 |
| $B$ | 5 |
| $C$ | 1, 3 |

Choosing $A$ creates three possible branches. Choosing $B$ creates only one. A useful strategy is to select the empty cell with the fewest legal values. This is called the minimum remaining values heuristic (MRV). It can reveal contradictions earlier and reduce unnecessary branching. The heuristic changes the order of exploration. It does not discard any legal solution. Our implementation uses the first empty cell to keep the algorithm simple.

### Complexity

If there are $e$ empty cells, each recursive level has at most nine possible choices. A crude upper bound on the search time is $O(9^e)$. For a standard nine-by-nine board, finding an empty cell and checking a candidate both require bounded work. The recursive stack contains at most $e+1$ calls, giving $O(e)$ auxiliary stack space. Constraint checking and better choice ordering can reduce the number of explored states considerably.

~~~context
{
  "title": "Sudoku as a constraint puzzle",
  "image": "sudoku",
  "caption": "GNOME Sudoku, a desktop implementation of the number-placement puzzle.",
  "paragraphs": [
    "A completed Sudoku must satisfy three sets of restrictions at once: rows, columns and the smaller boxes must contain distinct digits. The same rules that constrain a player’s choices define which candidate moves a backtracking solver can reject immediately."
  ],
  "reference": {
    "label": "GNOME Sudoku: game rules",
    "url": "https://teams.pages.gitlab.gnome.org/Websites/help.gnome.org/gnome-sudoku/rules.html"
  }
}
~~~

## C. Best-first search

In graph searching, we maintained a collection of discovered vertices waiting to be explored. The data structure used for this collection determined the exploration order.

| Algorithm | Next vertex selected |
| --- | --- |
| BFS | Earliest discovered vertex |
| DFS | Most recently added vertex |
| Dijkstra | Vertex with the smallest known distance from the start |

Best-first search uses a priority to determine which candidate should be explored next. Dijkstra is one example of this general approach. When we have a particular destination, we can also use information about how close a vertex appears to be to that destination.

<!-- dsa-anchor: heuristics -->

::: definition Heuristic
A heuristic is a rule or estimate used to guide a search towards promising states.
:::

For pathfinding, let $h(u)$ estimate the remaining cost from vertex $u$ to the goal. Greedy best-first search gives priority to the vertex with the smallest heuristic value.

Consider the following weighted graph.

~~~tikz The apparently closer vertex A leads to a more expensive route
\begin{tikzpicture}
  \node[dsa node,dsa highlight] (s) at (0,0) {S};
  \node[dsa node] (a) at (2,1.3) {A};
  \node[dsa node] (b) at (2,-1.3) {B};
  \node[dsa node,dsa highlight] (g) at (4,0) {G};

  \draw[dsa arrow] (s)--node[above left]{10}(a);
  \draw[dsa arrow] (s)--node[below left]{1}(b);
  \draw[dsa arrow] (a)--node[above right]{1}(g);
  \draw[dsa arrow] (b)--node[below right]{3}(g);

  \node[font=\small,above=.25cm] at (a.north) {$h(A)=1$};
  \node[font=\small,below=.25cm] at (b.south) {$h(B)=3$};
  \node[font=\small,right=.25cm] at (g.east) {$h(G)=0$};
\end{tikzpicture}
~~~

Vertex $A$ appears closer to the goal because its heuristic value is smaller. Greedy best-first search therefore explores $A$ before $B$.

It then reaches $G$ and returns the route

$$
S\to A\to G.
$$

The total cost is 11.

However, the route

$$
S\to B\to G
$$

has total cost 4.

The heuristic estimates the remaining cost, but greedy best-first search ignores the cost already spent reaching each vertex. Even an accurate estimate of the remaining distance does not make this selection rule optimal.

<!-- dsa-anchor: combining-known-and-estimated-costs -->

Let $g(u)$ be the best known cost from the start to vertex $u$. We now have two pieces of information.

| Quantity | Meaning |
| --- | --- |
| $g(u)$ | Cost already spent reaching $u$ |
| $h(u)$ | Estimated cost remaining |

Dijkstra prioritises the first quantity. Greedy best-first search prioritises the second. A* combines both.

## D. A* search

A* uses the priority

$$
f(u)=g(u)+h(u).
$$

Here, $g(u)$ is the best known cost of reaching $u$, and $h(u)$ estimates the remaining cost. Their sum estimates the total cost of a route that passes through $u$. Return to the graph from the previous section. After expanding $S$, the two candidate vertices have the following values.

| Vertex | Known cost $g$ | Estimated cost $h$ | Priority $f$ |
| --- | ---: | ---: | ---: |
| $A$ | 10 | 1 | 11 |
| $B$ | 1 | 3 | 4 |

A* selects $B$ because its estimated total route cost is smaller. Expanding $B$ discovers the goal with cost 4. The goal now has priority 4, which is smaller than the remaining priority of $A$. A* removes the goal and returns the optimal cost.

<!-- dsa-anchor: comparing-priorities -->

### Heuristics and priorities

| Algorithm | Priority |
| --- | --- |
| Dijkstra | $g(u)$ |
| Greedy best-first | $h(u)$ |
| A* | $g(u)+h(u)$ |

Setting every heuristic value to zero reduces A* to Dijkstra's algorithm.

<!-- dsa-anchor: choosing-a-heuristic -->

A useful heuristic should provide information about the remaining cost without overestimating it.

On this grid, movement is restricted to horizontal and vertical steps, each costing one.

For a position $(r,c)$ and a goal $(r_g,c_g)$, the Manhattan distance is

$$
h(r,c)=|r-r_g|+|c-c_g|.
$$

Manhattan distance also appeared in the minimum-cost point connection problem. Here, we use it as an estimate rather than as the actual edge weight.

~~~tikz Walls can increase the route length without changing the Manhattan distance
\begin{tikzpicture}
  \foreach \r in {0,...,3}{
    \foreach \c in {0,...,4}{
      \node[dsa cell,minimum size=.75cm]
        at (.75*\c,-.75*\r) {};
    }
  }

  \foreach \r/\c in {0/2,1/2,2/2}{
    \node[dsa cell,fill=gray!45,minimum size=.75cm]
      at (.75*\c,-.75*\r) {};
  }

  \node[dsa cell,dsa highlight,minimum size=.75cm]
    at (0,0) {S};

  \node[dsa cell,dsa highlight,minimum size=.75cm]
    at (3,0) {G};

  \draw[dsa arrow,dsablueedge,very thick]
    (0,-.4)--(0,-2.25)--(3,-2.25)--(3,-.4);
\end{tikzpicture}
~~~

The start and goal differ by four columns and zero rows. Their Manhattan distance is 4. The shortest available route requires a detour around the wall and has cost 10. The heuristic underestimates the actual remaining cost, but still provides useful information about the direction of the goal.

<!-- dsa-anchor: admissibility -->

Let $d^*(u,G)$ denote the true minimum cost from $u$ to the goal $G$.

::: definition Admissible heuristic
A heuristic is admissible if it never overestimates the true minimum remaining cost.
:::

Mathematically,

$$
0\leq h(u)\leq d^*(u,G).
$$

We also require

$$
h(G)=0.
$$

Manhattan distance is admissible for the grid above. Every horizontal or vertical move can reduce the Manhattan distance by at most one. At least that many moves are therefore necessary. Obstacles can increase the required cost but cannot reduce it. For a graph whose edge weights represent physical distances, straight-line Euclidean distance can provide a similar lower bound through the triangle inequality. The correct heuristic depends on the movement rules and edge costs.

<!-- dsa-anchor: consistency -->

A stronger condition is consistency.

For every edge from $u$ to $v$ with weight $w(u,v)$, a consistent heuristic satisfies

$$
h(u)\leq w(u,v)+h(v).
$$

Reaching the goal through $v$ should not make the estimated remaining cost decrease by more than the cost of travelling from $u$ to $v$.

Rearranging gives

$$
w(u,v)+h(v)-h(u)\geq0.
$$

This means that the adjusted edge costs remain nonnegative. Consequently, with a consistent heuristic, A* has a similar finalisation property to Dijkstra: when a vertex is removed with its current best cost, that cost is optimal.

Manhattan distance is consistent for four-direction movement with unit edge costs.
<!-- dsa-anchor: the-a-algorithm -->

### The A* algorithm and correctness

A* uses the same relaxation operation as Dijkstra.

If travelling through $u$ provides a cheaper route to $v$, update the best known cost of $v$ and insert a new priority queue entry. The difference is that the queue is ordered by $g(v)+h(v)$.

~~~pseudocode
FUNCTION astar(adj,start,goal,h)
    g ← INFINITY for every vertex
    g[start] ← 0

    pq ← empty MIN_HEAP
    PUSH (h[start],0,start) INTO pq

    WHILE pq is not empty
        (priority,cost,u) ← POP_MIN(pq)

        IF cost ≠ g[u]
            CONTINUE

        IF u = goal
            RETURN cost

        FOR EACH (v,w) IN adj[u]
            candidate ← cost+w

            IF candidate < g[v]
                g[v] ← candidate

                PUSH (g[v]+h[v],g[v],v) INTO pq

    RETURN NO_PATH
~~~

Each queue entry stores the priority, the known cost and the vertex. As with the lazy priority queue implementation of Dijkstra, outdated entries are ignored. If a cheaper route to an already explored vertex is discovered, that vertex can be inserted again. This is called reopening a vertex.

<!-- dsa-anchor: why-stopping-at-the-goal-works -->

Assume nonnegative edge costs and an admissible heuristic.

Suppose A* removes the goal from the priority queue with cost $C$.

Since the heuristic at the goal is zero, its priority is also $C$.

Now suppose a cheaper route to the goal exists, with total cost $C^*<C$. Some vertex $u$ along that cheaper route must still be waiting to be explored with an optimal prefix cost.

Because the heuristic is admissible,

$$
h(u)\leq d^*(u,G).
$$

Therefore,

$$
g(u)+h(u)\leq C^*.
$$

Its priority would be smaller than $C$.

The priority queue would have selected that vertex before the goal. This contradicts the assumption that the goal was removed first.

The returned cost must therefore be optimal.

::: note
With an admissible but inconsistent heuristic, vertices may need to be reopened. With a consistent heuristic, a vertex does not need to be expanded again after it has been removed with its current best cost.
:::

### Complexity

For an explicitly represented graph and a consistent heuristic, each vertex is expanded at most once. Using adjacency lists and a lazy binary heap gives the same worst-case bounds as the corresponding Dijkstra implementation.

| Resource | Complexity |
| --- | --- |
| Time | $O(V+E\log(E+1))$ |
| Auxiliary space | $O(V+E)$ |

A* may explore fewer vertices when the heuristic provides useful information about the goal. However, the heuristic does not guarantee an improvement over Dijkstra on every input. With an inconsistent heuristic, repeated expansions can increase the running time beyond these bounds. In implicit search spaces, the number of possible states may itself be exponential.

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


