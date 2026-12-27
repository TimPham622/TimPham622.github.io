---
title: P, NP and computational complexity
group: Advanced topics
order: 270
description: Understand decision problems, polynomial time, reductions and NP-completeness.
---

Throughout this guide, we have analysed algorithms by examining how their running time and memory requirements grow with the input size. We have also seen how different algorithms can solve the same problem with different amounts of work. Binary search improves upon linear search when the input is sorted. Dynamic programming can avoid the repeated calculations of a recursive search.

Computational complexity studies the resources required to solve problems, including whether they admit polynomial-time algorithms. In this chapter, we will distinguish between finding a solution and verifying a proposed solution, and examine how the difficulty of one problem can be related to that of another.

## A. Decision problems

Many of the problems we have studied ask us to find the best possible solution.

For example, Dijkstra's algorithm finds minimum-cost routes, while a minimum spanning tree connects all vertices at minimum total edge cost. These are optimisation problems.

::: definition Optimisation problem
An optimisation problem asks us to find a feasible solution that minimises or maximises some quantity.
:::

We can formulate related problems that ask whether a solution meeting a particular requirement exists.

::: definition Decision problem
A decision problem is a computational problem whose answer is either yes or no.
:::

| Problem | Optimisation version | Decision version |
| --- | --- | --- |
| Shortest path | Find the minimum-cost route from $s$ to $t$ | Is there a route costing at most $B$? |
| Minimum spanning tree | Find the cheapest spanning tree | Is there a spanning tree costing at most $B$? |
| 0/1 knapsack | Maximise the value within capacity $W$ | Can we obtain value at least $K$ within capacity $W$? |
| Travelling salesperson | Find the cheapest tour visiting every vertex | Is there such a tour costing at most $B$? |

If we can solve the optimisation problem, we can answer its decision version by comparing the optimal value with the required bound. Decision problems allow us to study computational difficulty without needing to specify how a complete solution should be returned.

<!-- dsa-anchor: problems-and-instances -->

### Input size and polynomial time

A computational problem describes a general question. An instance supplies the particular input for that question.

For example, the connectivity problem asks whether two vertices in an undirected graph are connected. A particular graph and a particular pair of vertices form an instance of that problem. An algorithm must work for every valid instance, not just a particular example.

<!-- dsa-anchor: measuring-input-size -->

In earlier chapters, we often measured input size using quantities such as the number of array elements, vertices or edges. In computational complexity, input length refers to the amount of information needed to represent an instance, usually measured in bits. This distinction matters when the input contains large integers. Consider the capacity-based algorithm for 0/1 knapsack from [Dynamic programming](/DSA-Guide/Dynamic-Programming/). Its running time is $O(nW)$, where $n$ is the number of items and $W$ is the capacity.

However, representing $W$ in binary requires only

$$
\lfloor\log_2 W\rfloor+1
$$

bits for positive $W$.

| Capacity $W$ | Bits required |
| ---: | ---: |
| 8 | 4 |
| 16 | 5 |
| 32 | 6 |
| 64 | 7 |
| 128 | 8 |

Adding one bit can approximately double the numerical capacity and therefore double the number of capacity states. The algorithm is polynomial in the numerical value of $W$, but not necessarily in the length of its binary representation. This is called pseudo-polynomial time.

<!-- dsa-anchor: polynomial-time -->

Let $N$ denote the length of an encoded input.

An algorithm runs in polynomial time if its worst-case running time is bounded by

$$
O(N^c)
$$

for some fixed constant $c$.

Examples include linear, quadratic and cubic running times. Polynomial time does not guarantee that an algorithm will be practical for every input. It describes how the running time grows as the input becomes larger. We use polynomial time as the mathematical distinction between different classes of computational problems.


## B. P and NP

In [Backtracking and heuristic search](/DSA-Guide/Backtracking-and-Search/), we developed a Sudoku solver that tried possible assignments and rejected branches that violated the constraints. Finding a completed board could require exploring many partial assignments. However, if someone gives us a completed board, we can check it directly.

We only need to verify that:

- The original clues have been preserved.
- Every row contains the required digits.
- Every column contains the required digits.
- Every box contains the required digits.

We do not need to repeat the search that produced the board.

<!-- dsa-anchor: certificates-and-verification -->

### Verification and the classes P and NP

::: definition Certificate
A certificate is additional information that provides evidence that the answer to a decision problem is yes.
:::

For Sudoku, the certificate is a completed board. For a graph connectivity problem, the certificate could be a path between the two specified vertices. For a knapsack decision problem, the certificate could be a list of selected items.

| Decision problem | Certificate | What must be checked |
| --- | --- | --- |
| Graph connectivity | A path | Every consecutive pair is connected by an edge |
| Sudoku | A completed board | All clues and constraints are satisfied |
| Knapsack | Selected items | Weight and value meet the required bounds |
| Travelling salesperson | A tour | Every vertex is visited and the cost meets the bound |

A verifier receives both the original instance and a proposed certificate.

~~~tikz A verifier checks a proposed solution without having to discover it
\begin{tikzpicture}
  \node[dsa cell,minimum width=2.2cm] (i) at (0,.8) {Instance};
  \node[dsa cell,minimum width=2.2cm] (c) at (0,-.8) {Certificate};
  \node[dsa cell,minimum width=2.2cm] (v) at (3,0) {Verifier};
  \node[dsa cell,dsa highlight,minimum width=2cm]
    (r) at (6,0) {Accept / Reject};

  \draw[dsa arrow] (i)--(v);
  \draw[dsa arrow] (c)--(v);
  \draw[dsa arrow] (v)--(r);
\end{tikzpicture}
~~~

An accepted certificate establishes that the instance has a yes answer. Rejecting one certificate does not establish that the answer is no. A different certificate might still be valid.

<!-- dsa-anchor: the-class-p -->

::: definition P
P is the class of decision problems that can be solved by a deterministic algorithm in polynomial time.
:::

For example, deciding whether two vertices are connected belongs to P. We can use BFS to determine whether the second vertex is reachable from the first in $O(V+E)$ time. The algorithm finds the answer directly. It does not need someone to provide a proposed path.

<!-- dsa-anchor: the-class-np -->

::: definition NP
NP is the class of decision problems for which yes instances have certificates of polynomial length that can be verified in polynomial time.
:::

For a problem to belong to NP:

- Every yes instance must have at least one certificate that the verifier accepts.
- No certificate may cause the verifier to accept a no instance.
- The certificate length and verification time must be polynomial in the input length.

Generalised Sudoku belongs to NP because a completed board can be checked in polynomial time. We consider generalised Sudoku because complexity classes describe families of inputs that can grow in size, rather than a single fixed-size puzzle. NP stands for nondeterministic polynomial time. It does not mean "not polynomial".

<!-- dsa-anchor: the-relationship-between-p-and-np -->

Every problem in P also belongs to NP. If we already have a polynomial-time algorithm that solves a decision problem, a verifier can simply run that algorithm and ignore the supplied certificate.

Therefore,

$$
P\subseteq NP.
$$

The unresolved question is whether the reverse inclusion also holds.

Does every decision problem with polynomial-time verifiable yes certificates also have a polynomial-time solving algorithm?

In other words,

$$
P\stackrel{?}{=}NP.
$$

This is the P versus NP problem.

## C. Reductions and NP-completeness

Throughout this guide, we have reused existing algorithms by expressing new problems in forms that those algorithms can solve.

For example, we can use a shortest-path algorithm to determine whether a route exists within a particular cost limit. A reduction formalises this relationship between computational problems.

<!-- dsa-anchor: transforming-problems -->

### Reductions

Compare two decision problems.

- Problem $A$: Does an undirected graph contain a path from $s$ to $t$?
- Problem $B$: Does a weighted graph contain a route from $s$ to $t$ costing at most $B$?

We can transform an instance of the first problem into an instance of the second. Assign weight 1 to every edge and set the cost limit to $V-1$.

If a path exists, there is a simple path containing at most $V-1$ edges. If no path exists, assigning weights to the edges cannot create one. Therefore, the transformed instance has the same yes or no answer as the original instance. We have reduced graph connectivity to a shortest-path decision problem.

::: definition Polynomial-time reduction
A polynomial-time reduction from decision problem $A$ to decision problem $B$ transforms every instance of $A$ into an instance of $B$ in polynomial time, preserving its yes or no answer.
:::

We write

$$
A\leq_p B.
$$

This means that $A$ is no harder than $B$ under polynomial-time reductions.

~~~tikz A solver for B can be used to solve A
\begin{tikzpicture}
  \node[dsa cell,minimum width=2cm] (a) at (0,0) {Instance of A};
  \node[dsa cell,minimum width=2cm] (b) at (3.2,0) {Instance of B};
  \node[dsa cell,dsa highlight,minimum width=2cm]
    (c) at (6.4,0) {Yes / No};

  \draw[dsa arrow] (a)--node[above,font=\small]{Transform}(b);
  \draw[dsa arrow] (b)--node[above,font=\small]{Solve B}(c);
\end{tikzpicture}
~~~

If $B$ has a polynomial-time algorithm, the reduction gives us a polynomial-time algorithm for $A$. The transformation must itself take polynomial time. Otherwise, it could perform the difficult computation before the solver for $B$ is even used.

<!-- dsa-anchor: using-reductions-to-establish-difficulty -->

Suppose we already know that $A$ is a difficult problem. If we can reduce $A$ to $B$, then an efficient algorithm for $B$ would also give us an efficient algorithm for $A$. This allows us to transfer a known hardness result from one problem to another.

::: note Direction of a reduction
To establish that a new problem $B$ is hard, reduce a known hard problem $A$ to $B$. Reducing $B$ to $A$ does not establish that $B$ is hard.
:::

<!-- dsa-anchor: np-hard-problems -->

### NP-hardness and NP-completeness

::: definition NP-hard
A problem is NP-hard if every decision problem in NP can be reduced to it in polynomial time.
:::

An NP-hard problem is therefore at least as hard as every problem in NP. It does not necessarily belong to NP and need not itself be a decision problem.

<!-- dsa-anchor: np-complete-problems -->

::: definition NP-complete
A decision problem is NP-complete if it belongs to NP and is NP-hard.
:::

To establish that a decision problem $B$ is NP-complete, we must show two things.

1. $B$ belongs to NP.
2. A known NP-complete problem $A$ reduces to $B$ in polynomial time.

The second condition is sufficient to establish NP-hardness because reductions can be composed. Every problem in NP reduces to $A$, and $A$ reduces to $B$. Therefore, every problem in NP also reduces to $B$.

<!-- dsa-anchor: why-np-completeness-matters -->

Suppose we discover a polynomial-time algorithm for any NP-complete problem. Every other problem in NP could then be solved by transforming its input and running that algorithm.

Consequently,

$$
P=NP.
$$

This is why NP-complete problems are studied together. Finding a polynomial-time algorithm for any one of them would resolve the P versus NP question.

~~~context
{
  "title": "The birth of NP-completeness",
  "image": "cook",
  "caption": "Stephen Cook, recipient of the 1982 ACM Turing Award.",
  "paragraphs": [
    "Stephen Cook’s 1971 paper established the result now known as the Cook–Levin theorem, linking Boolean satisfiability to the class NP through polynomial-time reductions. Cook received the ACM Turing Award in 1982 for contributions to computational complexity."
  ],
  "reference": {
    "label": "ACM Turing Award oral history: Stephen Cook",
    "url": "https://amturing.acm.org/pdf/CookTuringTranscript.pdf"
  }
}
~~~

## D. Boolean satisfiability

The Boolean satisfiability problem, usually called SAT, asks whether a Boolean formula can be made true. We can use the logical operations introduced in [Bit manipulation](/DSA-Guide/Bit-Manipulation/). A Boolean variable can take one of two values: true or false. A literal is either a variable or its negation.

| Expression | Meaning |
| --- | --- |
| $x$ | $x$ is true |
| $\neg x$ | $x$ is false |
| $x\lor y$ | At least one of $x$ and $y$ is true |
| $x\land y$ | Both $x$ and $y$ are true |

A clause is a disjunction (OR) of literals.

Consider the formula

$$
(x\lor y)\land(\neg x\lor z).
$$

It contains two clauses. For the complete formula to be true, both clauses must be true.

Choose $x$ to be false and $y$ to be true. The first clause becomes true because $y$ is true. The second clause becomes true because the negation of $x$ is true.

The value of $z$ no longer matters. We have therefore found a satisfying assignment. A formula expressed as an AND of OR clauses is in conjunctive normal form, abbreviated CNF.

::: definition SAT
Given a Boolean formula, determine whether there exists an assignment of truth values that makes the formula true.
:::

We represent SAT instances using CNF formulas.

<!-- dsa-anchor: solving-sat -->

### Solving SAT and its complexity

For $n$ Boolean variables, there are $2^n$ possible complete assignments. We could enumerate every assignment and evaluate the formula. However, we can use backtracking to reject partial assignments before assigning every variable. Each clause can be in one of three states.

| State | Meaning |
| --- | --- |
| Satisfied | At least one literal is true |
| Undetermined | No literal is true, but some variables remain unassigned |
| Contradicted | Every literal is false |

If any clause is contradicted, the current partial assignment cannot lead to a satisfying assignment. If every clause is satisfied, the remaining variables can take arbitrary values. Otherwise, select an unassigned variable and explore its two possible values.

~~~pseudocode
FUNCTION sat(clauses,assignment)
    IF any clause is contradicted
        RETURN false

    IF every clause is satisfied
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

This follows the same choose, explore and undo pattern used in our Sudoku solver. Let $L$ be the total number of literal occurrences in the formula. Checking all clauses requires $O(L+1)$ time.

The search tree can contain $O(2^n)$ nodes, so repeated clause checking and variable selection give a worst-case upper bound of

$$
O((L+n+1)2^n).
$$

The assignment array and recursive stack require $O(n)$ auxiliary space. Pruning can reduce the number of explored states, but this algorithm still has exponential worst-case running time.

<!-- dsa-anchor: sat-and-np-completeness -->

SAT belongs to NP. A certificate is a truth assignment for the variables. We can check whether it satisfies the formula in polynomial time. However, SAT has another important property. The Cook–Levin theorem establishes that every decision problem in NP can be reduced to SAT in polynomial time. Therefore, SAT is NP-complete.

The proof is beyond the scope of this guide. This result provides a starting point for establishing the NP-completeness of other problems. Instead of constructing a reduction from every problem in NP, we can construct a reduction from SAT or another known NP-complete problem.

### Reducing SAT to clique

A clique is a set of vertices in an undirected graph in which every pair of distinct vertices is connected by an edge. The clique decision problem asks whether a graph contains a clique of at least $k$ vertices.

For example, a triangle is a clique of size three. We transform a SAT instance into a clique instance.

Consider the formula

$$
(x\lor y)\land(\neg x\lor z)\land(\neg y\lor z).
$$

There are three clauses. Create one vertex for each literal occurrence, arranging the vertices into groups according to their clauses.

Connect two vertices when:

- They belong to different clauses.
- Their literals do not contradict one another.

For example, $x$ and its negation cannot be connected. They cannot both be true in the same assignment. We now ask whether the graph contains a clique of size three.

<!-- dsa-anchor: why-the-reduction-works -->

Suppose the formula has $m$ clauses.

If the formula is satisfiable, choose one true literal from every clause.

No two selected literals can contradict one another because they are all true under the same assignment.

Their corresponding vertices are therefore pairwise connected and form a clique of size $m$.

Conversely, suppose the constructed graph contains a clique of size $m$.

Vertices from the same clause are never connected.

The clique must therefore contain exactly one vertex from every clause.

Since contradictory literals are never connected, all selected literals can be made true simultaneously.

Every clause then contains a true literal, so the formula is satisfied.

We have established that

$$
\text{SAT}\leq_p\text{CLIQUE}.
$$

The construction uses one vertex per literal occurrence and examines at most every pair of vertices.

Its running time is polynomial in the formula length.

Clique is therefore NP-hard. It also belongs to NP because we can verify a proposed clique by checking its size and the edges between its vertices.

Hence clique is NP-complete.

## E. Travelling salesperson problem

In earlier chapters, we considered several ways of connecting vertices in weighted graphs.

| Problem | Objective |
| --- | --- |
| Shortest path | Minimise the cost of travelling between specified vertices |
| Minimum spanning tree | Minimise the total cost of connecting all vertices |
| Travelling salesperson | Minimise the cost of a tour visiting every vertex exactly once before returning to the start |

The travelling salesperson problem, abbreviated TSP, imposes an additional ordering requirement. We must visit every vertex in a single closed tour. A minimum spanning tree does not satisfy this requirement. It may branch, and it contains no cycles. Similarly, a shortest path between two vertices does not need to visit every other vertex.

<!-- dsa-anchor: enumerating-tours -->

### Exact algorithms for TSP

Suppose the graph contains $n$ vertices. Fix one vertex as the starting point. There are $n-1$ choices for the next vertex, $n-2$ choices for the following vertex, and so on.

The number of possible orders is

$$
(n-1)!.
$$

For each order, calculate the total cost, including the edge returning to the starting vertex. Retain the smallest cost found.

~~~pseudocode
FUNCTION tsp(weights)
    best ← INFINITY

    FOR EACH permutation p OF vertices other than 0
        cost ← cost of tour 0 → p → 0
        best ← MIN(best,cost)

    RETURN best
~~~

Each tour requires $\Theta(n)$ work to evaluate.

The total running time is therefore

$$
\Theta(n\cdot(n-1)!)=\Theta(n!).
$$

Generating one permutation at a time requires only $O(n)$ auxiliary space. For symmetric edge costs, a tour and its reverse have the same cost. Avoiding this duplication reduces the work by a constant factor, but does not change the factorial growth.

<!-- dsa-anchor: reusing-subproblems -->

Dynamic programming allows different sequences of decisions to share answers when they lead to equivalent states.

For TSP, the remaining problem depends on:

- The set of vertices already visited.
- The current vertex.

Different visiting orders can lead to the same visited set and current vertex.

We can therefore define a state

$$
dp[S][v]
$$

as the minimum cost of starting at vertex 0, visiting exactly the vertices in $S$ and ending at $v$.

For states containing both 0 and $v$, with $v$ different from 0, the recurrence is

$$
dp[S][v]
=
\min_{u\in S\setminus\{v\}}
\left(dp[S\setminus\{v\}][u]+w(u,v)\right).
$$

The initial state is

$$
dp[\{0\}][0]=0.
$$

Other states that cannot represent a valid partial tour have infinite cost. Once every vertex has been visited, add the cost of returning to vertex 0 and select the cheapest result. This algorithm is known as the Held–Karp algorithm.

There are at most $n2^n$ states, and each state considers at most $n$ preceding vertices. Its running time is $O(n^2 2^n)$, with $O(n2^n)$ storage. This improves upon factorial enumeration, but the running time remains exponential. Dynamic programming can reduce the amount of repeated work without necessarily producing a polynomial-time algorithm.

<!-- dsa-anchor: hamiltonian-cycles -->

### Hamiltonian cycles and TSP

A Hamiltonian cycle is a cycle that visits every vertex exactly once before returning to its starting vertex. The Hamiltonian cycle decision problem asks whether a given graph contains such a cycle. This problem is known to be NP-complete. Unlike TSP, it does not assign costs to edges. It only asks whether a suitable cycle exists.

<!-- dsa-anchor: reducing-hamiltonian-cycle-to-tsp -->

Given an undirected graph $G$ containing $n$ vertices, construct a complete weighted graph on the same vertices.

For distinct vertices $u$ and $v$, assign the edge weight

$$
w(u,v)=
\begin{cases}
1 & \text{if }(u,v)\in E,\\
2 & \text{otherwise}.
\end{cases}
$$

Set the TSP decision threshold to $n$. Every tour contains exactly $n$ edges, and every edge costs at least one. Therefore, a tour costs at most $n$ if and only if every selected edge costs exactly one. These are precisely the edges that existed in the original graph. Consequently, the original graph contains a Hamiltonian cycle if and only if the constructed graph contains a tour costing at most $n$. Constructing the complete weight matrix requires $O(n^2)$ time and space.

We have established the polynomial-time reduction

$$
\text{Hamiltonian Cycle}\leq_p\text{TSP}.
$$

The decision version of TSP is therefore NP-hard. It also belongs to NP because a proposed tour can be checked in polynomial time. Hence decision TSP is NP-complete. The optimisation version of TSP is NP-hard because an algorithm that finds the minimum tour cost can also answer the decision question.

## F. What hardness means in practice

Establishing that a problem is NP-complete does not tell us exactly how long every instance will take to solve. It establishes a relationship between that problem and every other problem in NP. Unless P equals NP, no deterministic polynomial-time algorithm can solve every instance of an NP-complete problem exactly. However, several approaches remain useful.

<!-- dsa-anchor: exact-algorithms -->

Backtracking can reject partial solutions that cannot succeed. Dynamic programming can combine equivalent subproblems. Both approaches can make difficult problems practical for smaller inputs, even when their worst-case running times remain exponential.

<!-- dsa-anchor: restricted-instances -->

A general problem may be NP-complete while particular versions admit polynomial-time algorithms.

For example, general Boolean satisfiability is NP-complete, but 2-SAT, where each clause contains at most two literals, can be solved in polynomial time. The structure of an instance can therefore matter as much as its size.

<!-- dsa-anchor: approximation-algorithms -->

An approximation algorithm returns a feasible solution with a mathematical guarantee relating its quality to the optimal solution.

For a minimisation problem, an approximation ratio of $r$ means that

$$
OPT\leq ALG\leq r\cdot OPT.
$$

For example, a 2-approximation returns a solution whose cost is at most twice the optimal cost. The solution may not be optimal, but its quality has a proved bound.

<!-- dsa-anchor: heuristics -->

A heuristic attempts to find useful solutions without necessarily providing a general guarantee on their quality. For TSP, one possible heuristic is to repeatedly visit the nearest unvisited vertex. This may produce a short tour, but it does not always produce an optimal tour. Heuristics can also guide exact algorithms, as we saw with A* search. Whether an algorithm guarantees an optimal answer depends on how the heuristic is used.

<!-- dsa-anchor: randomised-algorithms -->

In [Probabilistic data structures](/DSA-Guide/Probabilistic-Data-Structures/), we distinguished between randomness affecting performance and randomness affecting accuracy. The same distinction applies to algorithms. Randomised choices may improve expected running time or provide probabilistic guarantees. However, randomisation alone does not establish that an NP-complete problem can be solved in polynomial time.

<!-- dsa-anchor: choosing-an-approach -->

| Approach | Main guarantee |
| --- | --- |
| Exact algorithm | Returns a correct solution |
| Approximation algorithm | Returns a solution within a proved quality bound |
| Heuristic | Attempts to find a useful solution |
| Las Vegas algorithm | Always returns a correct answer when it terminates; running time may vary |
| Monte Carlo algorithm | Allows a controlled probability of error |

These categories can overlap. An approximation algorithm may use randomness. An exact search algorithm may use heuristics to select promising branches. The appropriate approach depends on the input size, the available computational resources and the guarantees required of the answer.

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


## H. Summary

| Concept | Meaning |
| --- | --- |
| Decision problem | A problem with a yes or no answer |
| Certificate | Evidence supporting a yes answer |
| P | Decision problems solvable in polynomial time |
| NP | Decision problems with polynomial-time verifiable yes certificates |
| Reduction | A transformation preserving the answer to a problem |
| NP-hard | At least as hard as every problem in NP under polynomial-time reductions |
| NP-complete | Both NP-hard and in NP |

The distinction between P and NP concerns the relationship between solving and verifying computational problems. Reductions allow us to relate the difficulty of different problems, even when their inputs and objectives appear unrelated. Throughout this guide, we have examined techniques that reduce unnecessary computation. Computational complexity gives us a framework for understanding the limits of those techniques and deciding when alternative approaches may be necessary.

See [Clay Mathematics Institute: P versus NP](https://www.claymath.org/millennium/p-vs-np/).