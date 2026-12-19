---
title: P, NP and computational complexity
group: Advanced topics
order: 31
---

Computational complexity studies the resources needed to solve and verify problems.


We've covered ways to sort, search, connect networks and reuse calculations. Even with all of these techniques, we'll encounter problems that are difficult to solve. I want to distinguish two things now: the work involved in finding an answer and the work involved in checking an answer we've been given.

## A. Decision problems

A decision problem asks for a yes-or-no answer.

Consider a linear programming problem where we're trying to maximise profit subject to several inequalities. Instead of finding the maximum, we could ask whether some feasible choice gives us at least a particular profit. If someone gives us a choice, we can substitute it into the inequalities and the objective function to check it. Finding that choice in the first place may be considerably harder, especially when the choices are indivisible or combinatorial.


A decision problem asks a yes/no question. For example: can a route visit every city exactly once, return to its starting city and cost at most 100? An optimisation problem asks for the best possible route. The decision version is useful because its answer is simply yes or no.

When we're measuring input size here, we mean the amount of information needed to describe the input, usually in bits. A capacity of one million takes far fewer than one million bits to write down. Keep that distinction in mind when we describe the capacity-based knapsack algorithm as pseudo-polynomial.

A polynomial running time is bounded by a fixed power of input length, such as $n^2$ or $n^3$. Polynomial time does not mean instant or practical for every input. It describes how the bound grows as input size increases.

## B. P and NP

P concerns efficient solving; NP concerns efficient verification of yes-instance certificates.

A completed Sudoku board provides a familiar certificate. We can check that all clues and row, column and box constraints are satisfied by inspecting the board. Producing a solution from a partially filled board is a different task. The complexity classes are about families of inputs of increasing size, not the fixed 9-by-9 puzzle alone. Generalised Sudoku illustrates why efficient checking does not automatically give an efficient way of finding a solution.


$P$ is the class of decision problems that a deterministic algorithm can solve in polynomial time. For example, asking whether two vertices are connected can be answered with BFS.

NP is the class of decision problems for which every yes instance has a certificate of polynomial length that can be checked in polynomial time. A certificate is evidence supporting a yes answer. For a route problem, it might be the proposed sequence of cities. Check that every city appears once, all connections exist, and the total cost meets the limit. This verification is much easier than searching through every possible sequence.

NP does not mean "not polynomial." Every problem in $P$ is also in NP: a polynomial-time solver can decide the question without relying on a certificate. We do not know whether every problem in NP also has a polynomial-time algorithm. This is the $P$ versus NP question.

~~~tikz P inside NP, with NP-complete problems shown within NP and NP-hard extending beyond NP; schematic under the assumption P differs from NP
\begin{tikzpicture}
\draw[fill=dsablue!45,draw=dsablueedge,thick] (0,0) ellipse (3.2cm and 1.8cm);
\draw[fill=dsaamber!30,fill opacity=.55,draw=dsaamberedge,thick] (2.1,0) ellipse (2.1cm and 1.15cm);
\draw[fill=white,draw=dsablueedge] (-1.7,0) ellipse (.7cm and .6cm);
\node at (-1.7,0) {P};
\node at (-.8,1.3) {NP};
\node[font=\small,align=center] at (1.4,0) {NP-\\complete};
\node[font=\small] at (3.4,0) {NP-hard};
\node[dsa index] at (0,-2.1) {One possible relationship if P differs from NP};
\end{tikzpicture}
~~~

NP-hard means at least as hard as every problem in NP under polynomial-time reductions. NP-complete means both NP-hard and in NP. An NP-hard problem need not itself be a decision problem or belong to NP.

## C. Reductions

A reduction transforms one problem into another.

Substitution sometimes converts an unfamiliar equation into a form for which we already have a solution method. A reduction uses a related idea, but the transformation applies to whole problems. If every instance of A can be converted into an instance of $B$ in polynomial time, preserving its yes/no answer, then a solver for $B$ also solves A. When proving hardness, the known difficult problem must be the starting point. Reversing the arrow would establish a different statement.


Suppose problem A can be transformed into problem $B$ in polynomial time, with the same yes/no answer. Then any fast solver for $B$ would give a fast solver for A: transform the input, run B's solver, return its answer.

The arrow goes from A to $B$. To show $B$ is hard, start with a known hard problem A and reduce A to $B$, not the reverse.

~~~tikz Reduction transforms an instance of problem A into an instance of B, then a B solver gives the answer to A
\begin{tikzpicture}
\node[dsa cell,minimum width=2cm] (a) at (0,0) {Instance of A};
\node[dsa cell,minimum width=2.2cm] (b) at (3,0) {Instance of B};
\node[dsa cell,dsa highlight,minimum width=2cm] (c) at (6,0) {Yes or no};
\draw[dsa arrow] (a)--node[above,font=\scriptsize]{Transform}(b);
\draw[dsa arrow] (b)--node[above,font=\scriptsize]{Solve B}(c);
\end{tikzpicture}
~~~

The transformation must preserve both yes and no answers and must not do the original exponential search itself. If any NP-complete problem has a polynomial-time algorithm, every problem in NP does.

## D. SAT

SAT asks whether a Boolean formula can be made true.

A Boolean variable is true or false. A literal is a variable or its negation. A clause is an OR of literals. A formula in conjunctive normal form is an AND of clauses.

For example, `(x OR y) AND (NOT x OR z)` asks whether we can assign truth values that make both clauses true. Choosing `x = false` and `y = true` satisfies the first and makes `NOT x` true, so the second is also satisfied regardless of $z$.

The satisfiability problem (SAT) asks whether any assignment makes the whole formula true. Checking an assignment is polynomial in the formula length. Trying all $2^n$ assignments is exponential in the number of variables. SAT is NP-complete (the Cook–Levin theorem); the formal proof is beyond this guide.

A basic backtracking solver chooses one variable at a time. If a clause is already false and has no unassigned variables, stop exploring that branch. If every clause is already true, return success. Otherwise try the next variable both ways. This is exact but still exponential in the worst case. Modern SAT solvers use additional techniques, such as propagation and learning from conflicts.

~~~pseudocode
FUNCTION sat(clauses, assignment)
    IF any clause is false with no unknown literals
        RETURN false
    IF every clause is already true
        RETURN true
    x ← an unassigned variable
    assignment[x] ← false
    IF sat(clauses,assignment)
        RETURN true
    assignment[x] ← true
    IF sat(clauses,assignment)
        RETURN true
    assignment[x] ← UNKNOWN
    RETURN false
~~~

A related reduction explains why the clique decision problem is hard. Given a formula with $m$ clauses, create one vertex per literal occurrence. Connect vertices from different clauses unless they are opposite literals of the same variable. A clique of size $m$ chooses one compatible literal from every clause: the corresponding assignment makes them all true. Conversely, a satisfying assignment provides one true literal per clause; these choices form such a clique. Constructing the graph takes polynomial time. Thus SAT reduces to clique, and clique is NP-complete because a proposed clique is also quickly checked.

~~~context
{"title":"Checking software constraints","paragraphs":["A SAT solver searches for truth assignments satisfying a set of conditions. Software verification and hardware design can encode requirements as logical constraints, then ask whether a contradictory or failing configuration exists.","The Z3 solver supports Boolean constraints along with richer arithmetic theories. Its interface lets a programmer assert conditions and check whether they are satisfiable."],"reference":{"label":"Z3 guide","url":"https://microsoft.github.io/z3guide/docs/logic/intro/"}}
~~~


~~~context
{
  "title": "The satisfiability problem",
  "paragraphs": [
    "Stephen Cook's 1971 work established a polynomial-time reduction from problems in NP to Boolean satisfiability. Together with Leonid Levin's independent work, this established SAT as an NP-complete problem.",
    "The result connects the question of finding a satisfying assignment to the wider question of whether every efficiently verifiable decision problem can also be solved efficiently."
  ],
  "image": "cook",
  "caption": "Stephen A. Cook speaking in June 2012.",
  "reference": {
    "label": "Cook's original paper: The complexity of theorem-proving procedures",
    "url": "https://doi.org/10.1145/800157.805047"
  }
}
~~~

## E. Travelling salesperson problem

The travelling salesperson problem seeks a minimum-cost tour visiting every vertex.

A Hamiltonian cycle differs from an ordinary route. A tour that visits every vertex has much more structure than a route between two chosen vertices. With $n$ distinct locations, fix one as the start. There are $n-1$ choices for the next location, then $n-2$, and so on. The multiplication principle gives $(n-1)!$ possible orders before taking account of any equivalent reversed tours. Finding a cheap edge locally does not decide which complete order gives the lowest total cost. That is why the growth in candidate tours matters.


The travelling salesperson problem (TSP) asks for a minimum-cost tour that visits every vertex exactly once and returns to the start. Its decision version asks whether such a tour costs at most $B$.

To see the difference from shortest paths, Dijkstra can find a cheapest route between two locations without visiting every other location. TSP must include all locations, and choosing an inexpensive next edge may block a cheap complete tour.

Fix one vertex as the starting point. There are $(n-1)!$ orders of the remaining vertices. Check each order, add the closing edge and retain the smallest cost. Time is $O(n!)$ for this direct enumeration. The result is exact, but growth is severe. A decision version can stop when any qualifying tour is found.

The Hamiltonian cycle problem asks whether an undirected graph contains a cycle visiting every vertex exactly once. It is NP-complete. Reduce it to TSP: create a complete graph on the same $n$ vertices. Give original edges cost 1 and every missing edge cost 2. A tour has $n$ edges. It costs at most $n$ precisely when every edge is an original edge, which is precisely a Hamiltonian cycle. The construction needs $O(n^2)$ entries, so it is polynomial.

This proves the decision version of TSP is NP-hard; it belongs to NP because a proposed tour is quickly checked. Hence it is NP-complete. Optimisation TSP is NP-hard: a solver for the minimum cost would also answer the decision question.

## F. What hardness means in practice

NP-complete does not mean every instance takes exponential time or that no efficient practical methods exist. Small inputs, restricted cases and good pruning can make a large difference. Approximation algorithms may give useful answers without guaranteeing the exact optimum. Heuristics may work well but lack a general quality guarantee. The unresolved issue is whether a polynomial-time exact algorithm exists for every input of an NP-complete problem.

| Question | Main idea |
| --- | --- |
| $P$ | Solve quickly in polynomial time |
| NP | Verify a yes certificate in polynomial time |
| NP-hard | Every NP problem reduces to it |
| NP-complete | Both in NP and NP-hard |

See [Clay Mathematics Institute: P versus NP](https://www.claymath.org/millennium/p-vs-np/).

## G. Implementations

These examples implement exact backtracking SAT and direct TSP enumeration for small inputs, not a polynomial-time solution. SAT literals are signed integers from $-n$ to $n$ excluding zero; positive means true, negative means negated. TSP takes a complete nonnegative integer cost matrix, with sums fitting the integer type. The Hamiltonian-cycle reduction builds its matrix using the original adjacency matrix.

### C++17
~~~cpp
#include <bits/stdc++.h>
using namespace std;

// Search partial assignments and prune unsatisfied clauses.
bool solve_sat(const vector<vector<int>>& clauses, vector<int>& assignment) {
    bool allSatisfied = true;
    for (const vector<int>& clause : clauses) {
        bool satisfied = false;
        bool unknown = false;
        for (int literal : clause) {
            int value = assignment[abs(literal)];
            if (value == -1) {
                unknown = true;
            } else if ((literal > 0 && value == 1) || (literal < 0 && value == 0)) {
                satisfied = true;
            }
        }
        if (!satisfied && !unknown) {
            return false;
        }
        if (!satisfied) {
            allSatisfied = false;
        }
    }
    if (allSatisfied) {
        return true;
    }

    int variable = 1;
    while (assignment[variable] != -1) {
        variable++;
    }
    for (int value = 0; value <= 1; value++) {
        assignment[variable] = value;
        if (solve_sat(clauses, assignment)) {
            return true;
        }
    }
    assignment[variable] = -1;
    return false;
}

bool sat(int n, const vector<vector<int>>& clauses) {
    vector<int> assignment(n + 1, -1);
    return solve_sat(clauses, assignment);
}

// Fix the start city and enumerate remaining orders.
long long tsp(const vector<vector<int>>& w) {
    int n = w.size();
    if (n <= 1) {
        return 0;
    }
    vector<int> p;
    for (int city = 1; city < n; city++) {
        p.push_back(city);
    }
    long long best = numeric_limits<long long>::max();
    do {
        long long cost = 0;
        int u = 0;
        for (int v : p) {
            cost += w[u][v];
            u = v;
        }
        cost += w[u][0];
        best = min(best, cost);
    } while (next_permutation(p.begin(), p.end()));
    return best;
}

// Encode graph edges as low-cost tour steps.
vector<vector<int>> reduction(const vector<vector<int>>& adjacency_list) {
    int n = adjacency_list.size();
    vector<vector<int>> w(n, vector<int>(n));
    for (int i = 0; i < n; ++i) {
        for (int j = 0; j < n; ++j) {
            if (i != j) {
                w[i][j] = adjacency_list[i][j] ? 1 : 2;
            }
        }
    }
    return w;
}
~~~

~~~cpp-test
int main() {
    assert(sat(3, {{1, 2}, {-1, 3}}));
    assert(!sat(1, {{1}, {-1}}) && !sat(0, {{}}) && sat(0, {}));
    vector<vector<int>> cycle{{0, 1, 0, 1}, {1, 0, 1, 0}, {0, 1, 0, 1}, {1, 0, 1, 0}};
    vector<vector<int>> path{{0, 1, 0, 0}, {1, 0, 1, 0}, {0, 1, 0, 1}, {0, 0, 1, 0}};
    assert(tsp(reduction(cycle)) == 4 && tsp(reduction(path)) > 4);
    assert(tsp({}) == 0);
}
~~~

### Python
~~~python
from itertools import permutations


# Search partial assignments and prune unsatisfied clauses.
def sat(n, clauses):
    assignment = [None] * (n + 1)
    return solve_sat(clauses, assignment)


def solve_sat(clauses, assignment):
    all_satisfied = True
    for clause in clauses:
        satisfied = False
        unknown = False
        for literal in clause:
            value = assignment[abs(literal)]
            if value is None:
                unknown = True
            elif value == (literal > 0):
                satisfied = True
        if not satisfied and not unknown:
            return False
        if not satisfied:
            all_satisfied = False
    if all_satisfied:
        return True

    variable = 1
    while assignment[variable] is not None:
        variable += 1
    for value in [False, True]:
        assignment[variable] = value
        if solve_sat(clauses, assignment):
            return True
    assignment[variable] = None
    return False


# Fix the start city and enumerate remaining orders.
def tsp(w):
    n = len(w)
    if n <= 1:
        return 0
    best = float("inf")
    for p in permutations(range(1, n)):
        cost = 0
        u = 0
        for v in p:
            cost += w[u][v]
            u = v
        best = min(best, cost + w[u][0])
    return best


# Encode graph edges as low-cost tour steps.
def reduction(adjacency_list):
    n = len(adjacency_list)
    weights = []
    for i in range(n):
        row = []
        for j in range(n):
            if i == j:
                row.append(0)
            elif adjacency_list[i][j]:
                row.append(1)
            else:
                row.append(2)
        weights.append(row)
    return weights
~~~

~~~python-test
assert sat(3, [[1, 2], [-1, 3]])
assert not sat(1, [[1], [-1]]) and not sat(0, [[]]) and sat(0, [])
cycle = [[0, 1, 0, 1], [1, 0, 1, 0], [0, 1, 0, 1], [1, 0, 1, 0]]
path = [[0, 1, 0, 0], [1, 0, 1, 0], [0, 1, 0, 1], [0, 0, 1, 0]]
assert tsp(reduction(cycle)) == 4 and tsp(reduction(path)) > 4
assert tsp([]) == 0
~~~


