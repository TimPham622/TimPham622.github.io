---
title: Dynamic programming
group: Algorithms
order: 240
description: Derive states and recurrences, remove repeated work and analyse dynamic programming tables.
---

[Greedy algorithms](/DSA-Guide/Greedy-Algorithms/) make permanent choices when those choices can be proved to preserve an optimal solution. Some problems do not allow such choices. We may need to compare several alternatives before deciding which produces the best answer. Recursion gives us a way to express these alternatives in terms of smaller problems. However, different alternatives may depend on the same smaller problem.

Dynamic programming (DP) solves these subproblems and stores their answers for reuse. Instead of repeatedly exploring every possible sequence of decisions, we identify the distinct questions that need to be answered.

## A. The problem with repeated recursion

Suppose a staircase contains $n$ steps. We can move either one or two steps at a time.

How many different sequences of moves reach the top exactly?

For a staircase of four steps, the possible sequences are

~~~tikz Five different ways to climb four steps
\begin{tikzpicture}
  \foreach \r/\seq in {
    0/{1,1,1,1},
    1/{1,1,2},
    2/{1,2,1},
    3/{2,1,1},
    4/{2,2}%
  }{
    \pgfmathsetmacro{\pos}{0}
    \foreach \w in \seq {
      \draw[fill=dsablue,draw=dsablueedge]
        (\pos,-\r*.7) rectangle ++(\w,.45);
      \node[font=\small]
        at ({\pos+\w/2},{-\r*.7+.225}) {\w};
      \pgfmathsetmacro{\nextpos}{\pos+\w}
      \global\let\pos\nextpos
    }
  }
\end{tikzpicture}
~~~

Let $f(n)$ denote the number of ways to climb $n$ remaining steps.

Every valid sequence begins with one of two moves:

- Move one step, leaving $n-1$ steps.
- Move two steps, leaving $n-2$ steps.

These two groups of sequences do not overlap.

Therefore, for $n\geq 2$,

$$
f(n)=f(n-1)+f(n-2).
$$

We also need base cases.

$$
f(0)=1
$$

$$
f(1)=1
$$

There is one way to complete a staircase with no remaining steps: make no further moves. The recurrence translates directly into a recursive algorithm.

~~~pseudocode
FUNCTION ways(n)
    IF n = 0 OR n = 1
        RETURN 1

    RETURN ways(n-1) + ways(n-2)
~~~

<!-- dsa-anchor: repeated-subproblems -->


Trace the calls required to calculate `ways(4)`.

~~~tikz Repeated calls to ways(2) perform identical computations
\begin{tikzpicture}
  \node[dsa node] (a) at (0,0) {4};

  \node[dsa node] (b) at (-2,-1.2) {3};
  \node[dsa node,dsa highlight] (c) at (2,-1.2) {2};

  \node[dsa node,dsa highlight] (d) at (-3,-2.4) {2};
  \node[dsa node] (e) at (-1,-2.4) {1};
  \node[dsa node] (f) at (1.3,-2.4) {1};
  \node[dsa node] (g) at (2.7,-2.4) {0};

  \node[dsa node] (h) at (-3.7,-3.6) {1};
  \node[dsa node] (i) at (-2.3,-3.6) {0};
  
    \foreach \x/\y in {
    a/b,a/c,b/d,b/e,c/f,c/g,d/h,d/i%
    }{
    \draw[dsa edge] (\x)--(\y);
  }
\end{tikzpicture}
~~~

Each node represents a function call. However, several calls represent the same mathematical question. Both calls to `ways(2)` ask how many ways there are to climb two remaining steps. Their answers must be identical.

::: definition State
A state contains the information needed to identify a subproblem and determine its answer.
:::

For the staircase problem, the state is simply the number of remaining steps.

Although the recursive call tree grows exponentially, there are only $n+1$ distinct states:

$$
0,1,2,\ldots,n.
$$

The direct recursive algorithm takes exponential time, with an upper bound of $O(2^n)$, and uses $O(n)$ stack space. The problem is not recursion itself. Binary search makes only one smaller recursive call. Merge sort divides its input into separate parts. Neither repeatedly solves identical subproblems in this way.

Dynamic programming avoids recomputing states whose answers are already known.
## B. Top-down dynamic programming

Both calls to `ways(2)` in the previous example require the same answer. After computing it once, we can store the result in an array indexed by the state. Whenever another call requests that state, return the stored answer instead of repeating the computation. This technique is called memoisation, which we first encountered in [Recursion](/DSA-Guide/Recursion/Recursive-Algorithms/).

~~~pseudocode
memo ← n+1 unknown entries

FUNCTION ways(k)
    IF k = 0 OR k = 1
        RETURN 1

    IF memo[k] is known
        RETURN memo[k]

    memo[k] ← ways(k-1) + ways(k-2)

    RETURN memo[k]
~~~

<!-- dsa-anchor: following-the-computation -->

<!-- dsa-anchor: following-and-analysing-the-computation -->


Trace the call `ways(4)`. The recursive calls first calculate `ways(2)`.

~~~tikz The first computation stores the answer for state two
\begin{tikzpicture}
  \foreach \i/\v in {0/{?},1/{?},2/2,3/{?},4/{?}}{
    \ifnum\i=2
      \node[dsa cell,dsa highlight] at (\i,0) {\v};
    \else
      \node[dsa cell] at (\i,0) {\v};
    \fi
    \node[dsa index] at (\i,-.65) {\i};
  }
  \node[font=\small] at (2,1) {memo};
\end{tikzpicture}
~~~

Using this result, `ways(3)` can be calculated and stored.

~~~tikz Memoisation after calculating state three
\begin{tikzpicture}
  \foreach \i/\entry/\flag in {0/?/0,1/?/0,2/2/0,3/3/1,4/?/0}{
    \ifnum\flag=1\relax
      \node[dsa cell,dsa highlight,minimum width=1cm]
        at (\i,0) {$\entry$};
    \else
      \node[dsa cell,minimum width=1cm]
        at (\i,0) {$\entry$};
    \fi
    \node[dsa index] at (\i,.65) {\i};
  }
\end{tikzpicture}
~~~

When `ways(4)` requests `ways(2)` again, the answer is already available. No further recursive calls are needed for that state.

~~~tikz Memoisation after calculating state four
\begin{tikzpicture}
  \foreach \i/\entry/\flag in {0/?/0,1/?/0,2/2/0,3/3/0,4/5/1}{
    \ifnum\flag=1\relax
      \node[dsa cell,dsa highlight,minimum width=1cm]
        at (\i,0) {$\entry$};
    \else
      \node[dsa cell,minimum width=1cm]
        at (\i,0) {$\entry$};
    \fi
    \node[dsa index] at (\i,.65) {\i};
  }
\end{tikzpicture}
~~~

The base cases return directly, so they do not need to be stored in this implementation.

<!-- dsa-anchor: counting-the-work -->

There are at most $n+1$ distinct states. Each non-base state is computed at most once. Its computation requires a constant amount of work and at most two recursive calls.

Therefore, under fixed-size arithmetic:

| Resource | Complexity |
| --- | --- |
| Time | $\Theta(n)$ |
| Memoisation array | $\Theta(n)$ |
| Recursive stack | $O(n)$ |
| Total auxiliary space | $\Theta(n)$ |

Memoisation removes repeated computations, but it does not remove the recursive call stack. This approach is called top-down dynamic programming because we begin with the requested state and recursively discover the states needed to answer it.

## C. Bottom-up dynamic programming

The staircase recurrence tells us exactly which states are needed to calculate another state. To calculate $f(i)$, we need $f(i-1)$ and $f(i-2)$. We can represent these dependencies using a directed graph.

~~~tikz Dependencies between staircase states
\begin{tikzpicture}
  \foreach \i in {0,...,5}{
    \node[dsa node] (n\i) at (\i*1.2,0) {\i};
  }

  \foreach \a/\b in {1/2,2/3,3/4,4/5}{
    \draw[dsa arrow] (n\a)--(n\b);
  }

  \foreach \a/\b in {0/2,1/3,2/4,3/5}{
    \draw[dsa arrow]
      (n\a) to[bend left=45] (n\b);
  }
\end{tikzpicture}
~~~

An edge points from a required state to a state that uses its answer. We can use topological ordering from [Graphs and graph searching](/DSA-Guide/Graphs/). A state can be evaluated once all its dependencies have been evaluated. For this problem, increasing numerical order already provides a valid dependency order. We can therefore calculate the states directly, without recursion.

<!-- dsa-anchor: tabulation -->

### Tabulation and space optimisation

Start by storing the base cases.

~~~tikz Tabulation initialised with base cases
\begin{tikzpicture}
  \foreach \i/\entry/\flag in {0/1/1,1/1/1,2/?/0,3/?/0,4/?/0,5/?/0}{
    \ifnum\flag=1\relax
      \node[dsa cell,dsa highlight,minimum width=1cm]
        at (\i,0) {$\entry$};
    \else
      \node[dsa cell,minimum width=1cm]
        at (\i,0) {$\entry$};
    \fi
    \node[dsa index] at (\i,.65) {\i};
  }
\end{tikzpicture}
~~~

The next entry is the sum of the preceding two entries.

~~~tikz Tabulation after calculating state two
\begin{tikzpicture}
  \foreach \i/\entry/\flag in {0/1/0,1/1/0,2/2/1,3/?/0,4/?/0,5/?/0}{
    \ifnum\flag=1\relax
      \node[dsa cell,dsa highlight,minimum width=1cm]
        at (\i,0) {$\entry$};
    \else
      \node[dsa cell,minimum width=1cm]
        at (\i,0) {$\entry$};
    \fi
    \node[dsa index] at (\i,.65) {\i};
  }
\end{tikzpicture}
~~~

Continue until the requested state has been calculated.

~~~array
{"values":[1,1,2,3,5,8],"highlight":[5]}
~~~

This approach is called tabulation or bottom-up dynamic programming.

~~~pseudocode
FUNCTION ways(n)
    dp ← n+1 entries

    dp[0] ← 1

    IF n ≥ 1
        dp[1] ← 1

    FOR i ← 2 TO n
        dp[i] ← dp[i-1] + dp[i-2]

    RETURN dp[n]
~~~

The algorithm takes $\Theta(n)$ time and uses $\Theta(n)$ auxiliary space. Unlike memoisation, it does not require a recursive call stack.

<!-- dsa-anchor: reducing-storage -->

Before calculating `dp[i]`, only two earlier values are needed.

~~~tikz The next state depends only on the two preceding states
\begin{tikzpicture}
  \foreach \i/\v in {0/1,1/1,2/2,3/3,4/5}{
    \node[dsa cell] (n\i) at (\i,0) {\v};
    \node[dsa index] at (\i,-.65) {\i};
  }

  \node[dsa cell,dsa highlight] (n5) at (5,0) {?};
  \node[dsa index] at (5,-.65) {5};

  \draw[dsa arrow,dsablueedge]
    (n3.north) to[bend left=40] (n5.north);

  \draw[dsa arrow,dsablueedge]
    (n4.north) to[bend left=30] (n5.north);
\end{tikzpicture}
~~~

Once the next value has been calculated, the oldest value will never be needed again. Instead of storing the entire table, keep only the two most recent answers.

~~~pseudocode
FUNCTION ways_compact(n)
    previous ← 1
    current ← 1

    FOR i ← 2 TO n
        next ← previous + current
        previous ← current
        current ← next

    RETURN current
~~~

Time remains $\Theta(n)$, but auxiliary storage becomes $\Theta(1)$ under fixed-size arithmetic. This is an example of space optimisation: discard states once they can no longer affect future computations.

<!-- dsa-anchor: comparing-the-approaches -->

| Approach | Time | Auxiliary space |
| --- | --- | --- |
| Direct recursion | Exponential | $O(n)$ |
| Memoisation | $\Theta(n)$ | $\Theta(n)$ |
| Tabulation | $\Theta(n)$ | $\Theta(n)$ |
| Space-optimised tabulation | $\Theta(n)$ | $\Theta(1)$ |

Memoisation discovers the required states through recursive calls. Tabulation requires us to determine a suitable evaluation order ourselves. Both approaches solve the same recurrence.

~~~context
{
  "title": "The origin of dynamic programming",
  "paragraphs": [
    "Richard Bellman introduced the term while studying decisions made in stages at RAND in the early 1950s. His work included problems where the state of a system and the choice made at one stage determine the options at the next. The same idea of relating adjacent stages appears in the recurrences used here."
  ],
  "reference": {
    "label": "SIAM: Dynamic programming",
    "url": "https://epubs.siam.org/doi/10.1137/1.9781611977370.ch11"
  }
}
~~~

## D. Designing states and transitions

In the staircase problem, the recurrence was relatively easy to identify. For other problems, determining the state and its dependencies requires more thought. Before writing an implementation, establish the following.

| Part | Question |
| --- | --- |
| State | What exactly does one stored answer represent? |
| Base cases | Which answers are already known? |
| Transition | How can a state be calculated from other states? |
| Evaluation order | When will the required states be available? |
| Final answer | Which state answers the original problem? |

A state must retain every piece of information that can affect the answer to its subproblem. It does not need to retain the entire history of decisions that produced it.

<!-- dsa-anchor: minimum-coin-change -->

### Coin change: state and recurrence

Return to the coin change counterexample from [Greedy algorithms](/DSA-Guide/Greedy-Algorithms/). We have coins of denominations 1, 3 and 4, with an unlimited supply of each. We want to make an amount of 6 using as few coins as possible.

Choosing the largest available coin first gives

$$
4+1+1=6.
$$

However, the optimal solution is

$$
3+3=6.
$$

Instead of permanently choosing a coin, we compare the possible choices.

<!-- dsa-anchor: defining-the-state -->

Let `dp[x]` represent the minimum number of coins required to make exactly amount $x$. The state only needs to contain the amount. Because every denomination can be used repeatedly, the coins used to reach an amount do not restrict which coins can be used afterwards.

<!-- dsa-anchor: deriving-the-transition -->

Suppose the final coin used has value $c$. Before adding that coin, we must have formed amount $x-c$.

If the best solution for that smaller amount uses `dp[x-c]` coins, adding the final coin gives

$$
1+\operatorname{dp}[x-c].
$$

For amount 6, there are three possible final coins.

~~~tikz Three possible final coins for amount six
\begin{tikzpicture}
  \node[dsa cell,dsa highlight,minimum width=1.8cm]
    (a) at (0,0) {dp[6]};

  \node[dsa cell,minimum width=2cm]
    (b) at (-2.6,-1.6) {1 + dp[5]};

  \node[dsa cell,minimum width=2cm]
    (c) at (0,-1.6) {1 + dp[3]};

  \node[dsa cell,minimum width=2cm]
    (d) at (2.6,-1.6) {1 + dp[2]};

  \draw[dsa arrow] (a)--node[left,font=\small]{Coin 1}(b);
  \draw[dsa arrow] (a)--node[right,font=\small]{Coin 3}(c);
  \draw[dsa arrow] (a)--node[right,font=\small]{Coin 4}(d);

  \node[font=\small] at (-2.6,-2.4) {3 coins};
  \node[font=\small] at (0,-2.4) {2 coins};
  \node[font=\small] at (2.6,-2.4) {3 coins};
\end{tikzpicture}
~~~

We do not know in advance which final coin produces the best answer.

Try every denomination that fits and take the minimum.

If $C$ is the set of denominations, the recurrence is

$$
\operatorname{dp}[x]
=
\min_{\substack{c\in C\\c\leq x}}
\left(1+\operatorname{dp}[x-c]\right).
$$

<!-- dsa-anchor: base-cases-and-impossible-states -->

Making amount zero requires no coins.

$$
\operatorname{dp}[0]=0.
$$

An amount that cannot be formed has value infinity. This prevents an impossible subproblem from being selected as the minimum. All coin denominations must be positive, so every transition refers to a strictly smaller amount. We can therefore evaluate the states in increasing amount order.

<!-- dsa-anchor: filling-the-table -->

### Filling the table and analysing the solution

| Amount | 0 | 1 | 2 | 3 | 4 | 5 | 6 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Minimum coins | 0 | 1 | 2 | 1 | 1 | 2 | 2 |

For amount 6,

$$
\operatorname{dp}[6]
=
\min(1+2,\;1+1,\;1+2)
$$

$$
=2.
$$

The best final coin is 3.

~~~pseudocode
FUNCTION min_coins(coins,W)
    dp ← W+1 entries of INFINITY
    dp[0] ← 0

    FOR x ← 1 TO W
        FOR EACH coin IN coins
            IF coin ≤ x
                dp[x] ← MIN(
                    dp[x],
                    1 + dp[x-coin]
                )

    IF dp[W] = INFINITY
        RETURN -1

    RETURN dp[W]
~~~

<!-- dsa-anchor: why-smaller-optimal-answers-are-sufficient -->

Suppose an optimal solution for amount $x$ ends with coin $c$. The remaining coins must form an optimal solution for amount $x-c$. If a better solution for $x-c$ existed, replacing the remaining coins with that solution would improve the original answer.

::: definition Optimal substructure
An optimisation problem has optimal substructure when an optimal solution can be constructed from optimal solutions to its subproblems.
:::

This property justifies using only the best stored answer for each amount. We do not need to retain every possible sequence of coins.

<!-- dsa-anchor: complexity -->

Let $W$ be the target amount and $m$ the number of denominations. There are $W+1$ states, and each non-base state examines $m$ possible coins. Time is $O(Wm)$ and auxiliary space is $\Theta(W)$. The running time depends on the numerical value of $W$ rather than the number of digits needed to represent it.

## E. The 0/1 knapsack problem

In [Greedy algorithms](/DSA-Guide/Greedy-Algorithms/), fractional knapsack allowed us to take part of an item. When items must be taken whole, the greedy value-per-weight rule can fail.

| Item | Weight | Value |
| --- | ---: | ---: |
| $A$ | 10 | 60 |
| $B$ | 20 | 100 |
| $C$ | 30 | 120 |

With capacity 50, choosing $A$ and $B$ gives value 160. Choosing $B$ and $C$ instead gives value 220. We need to compare the consequences of taking or leaving each item.

<!-- dsa-anchor: defining-a-two-dimensional-state -->

### Defining the state and recurrence

In coin change, the remaining amount was sufficient to describe a subproblem because every coin remained available. In 0/1 knapsack, each item may be selected at most once. The remaining capacity alone is therefore insufficient. We must also know which items are available. Define `dp[i][c]` as the maximum value obtainable using only the first $i$ items, with total weight at most $c$.

The state has two dimensions:

- $i$ identifies the available items.
- $c$ identifies the capacity limit.

<!-- dsa-anchor: deriving-the-transition-2 -->

Consider item $i$, with weight $w_i$ and value $v_i$. Every feasible solution either contains this item or does not contain it.

~~~tikz Taking and skipping an item lead to different smaller subproblems
\begin{tikzpicture}
  \node[dsa cell,dsa highlight,minimum width=2.5cm]
    (a) at (0,0) {$dp[i][c]$};

  \node[dsa cell,minimum width=2.8cm]
    (b) at (-2.3,-1.6) {$dp[i-1][c]$};

  \node[dsa cell,minimum width=3.8cm]
    (d) at (2.3,-1.6) {$v_i+dp[i-1][c-w_i]$};

  \draw[dsa arrow]
    (a)--node[above left,font=\small]{Skip}(b);

  \draw[dsa arrow]
    (a)--node[above right,font=\small]{Take}(d);
\end{tikzpicture}
~~~

If we skip the item, the capacity remains unchanged.

$$
\text{skip}=dp[i-1][c].
$$

If we take the item, it contributes its value but reduces the available capacity.

$$
\text{take}=v_i+dp[i-1][c-w_i].
$$

Taking the item is possible only when its weight does not exceed $c$.

The recurrence is therefore

$$
dp[i][c]=
\begin{cases}
dp[i-1][c], & w_i>c,\\
\max(dp[i-1][c],v_i+dp[i-1][c-w_i]),
& w_i\leq c.
\end{cases}
$$

Both alternatives refer to the previous row. This ensures that item $i$ cannot be selected more than once.

<!-- dsa-anchor: base-cases -->

With no available items, the maximum value is zero regardless of capacity.

$$
dp[0][c]=0.
$$

Assuming positive item weights, zero capacity also gives zero value.

$$
dp[i][0]=0.
$$

<!-- dsa-anchor: filling-the-table-2 -->

### Tabulation and space optimisation in knapsack

Consider a smaller example.

| Item | Weight | Value |
| --- | ---: | ---: |
| $A$ | 2 | 3 |
| $B$ | 3 | 4 |
| $C$ | 4 | 5 |

The capacity is 5. Each row introduces one additional available item.

| Available items | 0 | 1 | 2 | 3 | 4 | 5 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| None | 0 | 0 | 0 | 0 | 0 | 0 |
| $A$ | 0 | 0 | 3 | 3 | 3 | 3 |
| $A$, $B$ | 0 | 0 | 3 | 4 | 4 | 7 |
| $A$, $B$, $C$ | 0 | 0 | 3 | 4 | 5 | 7 |

Examine the state `dp[2][5]`. Skipping item $B$ preserves the best answer from the previous row.

$$
\text{skip}=dp[1][5]=3.
$$

Taking $B$ leaves capacity 2.

$$
\text{take}=4+dp[1][2]=7.
$$

~~~tikz Calculating a knapsack state from two entries in the previous row
\begin{tikzpicture}
  \foreach \i/\c/\v in {
    0/0/0,0/1/0,0/2/0,0/3/0,0/4/0,0/5/0,
    1/0/0,1/1/0,1/2/3,1/3/3,1/4/3,1/5/3,
    2/0/0,2/1/0,2/2/3,2/3/4,2/4/4,2/5/7
  }{
    \node[dsa cell,minimum size=.8cm]
      (n\i\c) at (\c*.8,-\i*.9) {\v};
  }

  \foreach \c in {0,...,5}{
    \node[dsa index] at (\c*.8,.65) {\c};
  }

  \foreach \i in {0,1,2}{
    \node[dsa index] at (-.7,-\i*.9) {\i};
  }

  \node[dsa cell,dsa highlight,minimum size=.8cm]
    at (1.6,-.9) {3};

  \node[dsa cell,dsa highlight,minimum size=.8cm]
    at (4,-.9) {3};

  \node[dsa cell,dsa highlight,minimum size=.8cm]
    at (4,-1.8) {7};

  \draw[dsa arrow,dsablueedge,very thick]
    (n12.south) to[bend right=20] (n25.west);

  \draw[dsa arrow,dsablueedge,very thick]
    (n15.south)--(n25.north);
\end{tikzpicture}
~~~

The larger answer is 7. When item $C$ becomes available, taking it gives value 5 with one unit of capacity remaining. Skipping it preserves value 7. The optimal answer remains 7.

<!-- dsa-anchor: tabulation-2 -->

~~~pseudocode
FUNCTION knapsack(weights,values,W)
    n ← number of items
    dp ← (n+1) by (W+1) table of zeros

    FOR i ← 1 TO n
        w ← weights[i-1]
        v ← values[i-1]

        FOR c ← 0 TO W
            dp[i][c] ← dp[i-1][c]

            IF w ≤ c
                dp[i][c] ← MAX(
                    dp[i][c],
                    v + dp[i-1][c-w]
                )

    RETURN dp[n][W]
~~~

The table contains $(n+1)(W+1)$ entries. Each entry requires a constant amount of work. Time and auxiliary space are both $\Theta((n+1)(W+1))$, commonly written as $\Theta(nW)$ for positive $n$ and $W$.

<!-- dsa-anchor: reducing-the-table-to-one-row -->

<!-- dsa-anchor: space-optimisation -->


Each row depends only on the previous row. We could therefore keep two rows instead of the entire table. However, it is also possible to reuse a single row. Let `dp[c]` store the best value obtainable with capacity $c$ using the items processed so far.

For an item of weight $w$ and value $v$, the update becomes

$$
dp[c]\gets\max(dp[c],v+dp[c-w]).
$$

The difficulty is ensuring that `dp[c-w]` still represents the previous set of items.

<!-- dsa-anchor: why-the-iteration-direction-matters -->

A single item has weight 2 and value 3. The capacity is 4. Initially, every entry is zero.

~~~array
{"values":[0,0,0,0,0]}
~~~

If we process capacities in increasing order, updating capacity 2 gives

~~~array
{"values":[0,0,3,0,0],"highlight":[2]}
~~~

When we reach capacity 4, the update reads the newly modified value at capacity 2.

$$
dp[4]=3+dp[2]=6.
$$

~~~array
{"values":[0,0,3,3,6],"highlight":[4]}
~~~

This incorrectly selects the same item twice. Instead, process capacities in decreasing order. When capacity 4 is updated, capacity 2 has not yet been modified.

$$
dp[4]=3+0=3.
$$

~~~array
{"values":[0,0,0,0,3],"highlight":[4]}
~~~

After completing the remaining updates, the array becomes

~~~array
{"values":[0,0,3,3,3]}
~~~

The item has been used at most once.

~~~pseudocode
FUNCTION knapsack_compact(weights,values,W)
    dp ← W+1 zeros

    FOR i ← 0 TO number of items-1
        w ← weights[i]
        v ← values[i]

        FOR c ← W DOWN TO w
            dp[c] ← MAX(dp[c],v+dp[c-w])

    RETURN dp[W]
~~~

Time remains $O(nW)$ for positive $n$ and $W$. Auxiliary space decreases to $\Theta(W+1)$.

::: note
The direction of iteration is determined by the meaning of the state. In 0/1 knapsack, decreasing capacity order prevents an item from being used again. In problems where items may be reused, increasing capacity order can be appropriate.
:::

<!-- dsa-anchor: recovering-the-selected-items -->

### Recovering items and analysing complexity

The compact implementation returns the optimal value. If we also need to identify which items were selected, we can retain the full table and trace the decisions backwards.

At state `dp[i][c]`:

- If its value equals `dp[i-1][c]`, we can skip item $i$.
- Otherwise, item $i$ was taken. Record it and reduce the capacity by its weight.

Continue until no items remain.

<!-- dsa-anchor: pseudo-polynomial-complexity -->

The running time depends on the numerical capacity $W$. However, an integer $W$ requires only $\Theta(\log(W+1))$ bits to represent. A capacity can therefore be large even when its representation is short. An algorithm whose running time is polynomial in the numerical values of its inputs, rather than necessarily in their representation lengths, is called pseudo-polynomial. Both the coin change and knapsack algorithms have this property.

## F. Implementations

The following implementations demonstrate memoisation, tabulation and space optimisation.

| Function | Purpose |
| --- | --- |
| `top_down` | Staircase counting using memoisation. |
| `bottom_up` | Staircase counting using a table. |
| `bottom_up_compact` | Staircase counting using two stored values. |
| `min_coins` | Minimum number of coins for an exact amount. |
| `knapsack_table` | 0/1 knapsack using a two-dimensional table. |
| `knapsack` | 0/1 knapsack using a single row. |

Assume nonnegative staircase lengths and capacities, positive integer coin denominations and item weights, and nonnegative item values. The C++ staircase functions require $n\leq91$ for signed 64-bit counts. The knapsack functions assume that the optimal value fits in the chosen integer type.

### C++17

~~~cpp
#include <bits/stdc++.h>
using namespace std;

long long ways(int n, vector<long long>& memo) {
    if (n <= 1) {
        return 1;
    }

    if (memo[n] == -1) {
        memo[n] = ways(n - 1, memo)
                + ways(n - 2, memo);
    }

    return memo[n];
}

long long top_down(int n) {
    vector<long long> memo(n + 1, -1);
    return ways(n, memo);
}

long long bottom_up(int n) {
    vector<long long> dp(n + 1);

    dp[0] = 1;

    if (n >= 1) {
        dp[1] = 1;
    }

    for (int i = 2; i <= n; i++) {
        dp[i] = dp[i - 1] + dp[i - 2];
    }

    return dp[n];
}

long long bottom_up_compact(int n) {
    long long previous = 1;
    long long current = 1;

    for (int i = 2; i <= n; i++) {
        long long next = previous + current;
        previous = current;
        current = next;
    }

    return current;
}

int min_coins(const vector<int>& coins, int amount) {
    int impossible = amount + 1;

    vector<int> dp(amount + 1, impossible);
    dp[0] = 0;

    for (int x = 1; x <= amount; x++) {
        for (int coin : coins) {
            if (coin <= x) {
                dp[x] = min(dp[x], dp[x - coin] + 1);
            }
        }
    }

    if (dp[amount] == impossible) {
        return -1;
    }

    return dp[amount];
}

int knapsack_table(
    const vector<int>& weights,
    const vector<int>& values,
    int capacity
) {
    int n = weights.size();

    vector<vector<int>> dp(
        n + 1, vector<int>(capacity + 1, 0)
    );

    for (int i = 1; i <= n; i++) {
        int w = weights[i - 1];
        int v = values[i - 1];

        for (int c = 0; c <= capacity; c++) {
            dp[i][c] = dp[i - 1][c];

            if (w <= c) {
                dp[i][c] = max(
                    dp[i][c],
                    v + dp[i - 1][c - w]
                );
            }
        }
    }

    return dp[n][capacity];
}

int knapsack(
    const vector<int>& weights,
    const vector<int>& values,
    int capacity
) {
    vector<int> dp(capacity + 1, 0);

    for (int i = 0; i < int(weights.size()); i++) {
        int w = weights[i];
        int v = values[i];

        for (int c = capacity; c >= w; c--) {
            dp[c] = max(dp[c], v + dp[c - w]);
        }
    }

    return dp[capacity];
}
~~~

~~~cpp-test
int main() {
    assert(top_down(0) == 1);
    assert(bottom_up(1) == 1);
    assert(bottom_up_compact(5) == 8);

    for (int n = 0; n <= 91; n++) {
        assert(top_down(n) == bottom_up(n));
        assert(bottom_up(n) == bottom_up_compact(n));
    }

    assert(min_coins({1, 3, 4}, 6) == 2);
    assert(min_coins({2}, 3) == -1);
    assert(min_coins({}, 0) == 0);
    assert(min_coins({}, 5) == -1);
    assert(min_coins({2}, 6) == 3);

    assert(knapsack_table({2, 3, 4}, {3, 4, 5}, 5) == 7);
    assert(knapsack({2, 3, 4}, {3, 4, 5}, 5) == 7);

    assert(knapsack({10, 20, 30}, {60, 100, 120}, 50) == 220);

    // The same item cannot be selected twice.
    assert(knapsack({2}, {3}, 4) == 3);

    assert(knapsack({}, {}, 5) == 0);
    assert(knapsack({2}, {3}, 0) == 0);
    assert(knapsack({5}, {10}, 3) == 0);

    vector<int> weights{2, 3, 4, 5};
    vector<int> values{3, 4, 5, 8};

    for (int c = 0; c <= 20; c++) {
        assert(
            knapsack_table(weights, values, c)
            == knapsack(weights, values, c)
        );
    }
}
~~~

The coin change implementation uses `amount + 1` to represent an impossible state. Because every coin has a positive integer value, any feasible solution requires at most `amount` coins. This provides a finite sentinel without needing to add to `INT_MAX`.

Assume `amount + 2` fits in an `int`.

### Python

~~~python
def ways(n, memo):
    if n <= 1:
        return 1

    if memo[n] is None:
        memo[n] = ways(n - 1, memo) + ways(n - 2, memo)

    return memo[n]


def top_down(n):
    memo = [None] * (n + 1)
    return ways(n, memo)


def bottom_up(n):
    dp = [0] * (n + 1)

    dp[0] = 1

    if n >= 1:
        dp[1] = 1

    for i in range(2, n + 1):
        dp[i] = dp[i - 1] + dp[i - 2]

    return dp[n]


def bottom_up_compact(n):
    previous = 1
    current = 1

    for i in range(2, n + 1):
        next_count = previous + current
        previous = current
        current = next_count

    return current


def min_coins(coins, amount):
    impossible = amount + 1

    dp = [impossible] * (amount + 1)
    dp[0] = 0

    for x in range(1, amount + 1):
        for coin in coins:
            if coin <= x:
                dp[x] = min(dp[x], dp[x - coin] + 1)

    if dp[amount] == impossible:
        return -1

    return dp[amount]


def knapsack_table(weights, values, capacity):
    n = len(weights)

    dp = [[0] * (capacity + 1) for _ in range(n + 1)]

    for i in range(1, n + 1):
        w = weights[i - 1]
        v = values[i - 1]

        for c in range(capacity + 1):
            dp[i][c] = dp[i - 1][c]

            if w <= c:
                dp[i][c] = max(
                    dp[i][c],
                    v + dp[i - 1][c - w]
                )

    return dp[n][capacity]


def knapsack(weights, values, capacity):
    dp = [0] * (capacity + 1)

    for i in range(len(weights)):
        w = weights[i]
        v = values[i]

        for c in range(capacity, w - 1, -1):
            dp[c] = max(dp[c], v + dp[c - w])

    return dp[capacity]
~~~

~~~python-test
assert top_down(0) == 1
assert bottom_up(1) == 1
assert bottom_up_compact(5) == 8

for n in range(92):
    assert top_down(n) == bottom_up(n)
    assert bottom_up(n) == bottom_up_compact(n)

assert min_coins([1, 3, 4], 6) == 2
assert min_coins([2], 3) == -1
assert min_coins([], 0) == 0
assert min_coins([], 5) == -1
assert min_coins([2], 6) == 3

assert knapsack_table([2, 3, 4], [3, 4, 5], 5) == 7
assert knapsack([2, 3, 4], [3, 4, 5], 5) == 7

assert knapsack([10, 20, 30], [60, 100, 120], 50) == 220

# The same item cannot be selected twice.
assert knapsack([2], [3], 4) == 3

assert knapsack([], [], 5) == 0
assert knapsack([2], [3], 0) == 0
assert knapsack([5], [10], 3) == 0

weights = [2, 3, 4, 5]
values = [3, 4, 5, 8]

for c in range(21):
    assert knapsack_table(weights, values, c) == knapsack(
        weights, values, c
    )
~~~

Python supports arbitrary-size integers, so the staircase counts are not limited to signed 64-bit values. However, large integers require more storage and arithmetic work, and the recursive implementation remains subject to Python's recursion limit.

### Built-in memoisation

Python also provides `functools.cache`, which stores function results using their arguments as keys.

~~~python
from functools import cache

@cache
def ways(n):
    if n <= 1:
        return 1

    return ways(n - 1) + ways(n - 2)
~~~

~~~python-test
assert ways(0) == 1
assert ways(5) == 8
assert ways(10) == 89
~~~

This provides the same memoisation strategy without manually maintaining an array. An array remains useful when the possible states are known integer indices.

## G. Recognising dynamic programming problems

Dynamic programming is useful when a problem can be expressed using smaller states whose answers can be reused. For optimisation problems, we also need to establish that optimal answers to the smaller states are sufficient to construct an optimal answer to the larger state. The problems in this chapter use different transitions.

| Problem | State | Transition |
| --- | --- | --- |
| Staircase counting | Remaining steps | Add possible counts |
| Minimum coin change | Target amount | Minimise over possible final coins |
| 0/1 knapsack | Available items and capacity | Maximise over taking or skipping an item |

The table is only a way to store the answers. The main work is determining what those answers represent and how they depend on one another.

<!-- dsa-anchor: counting-the-work-2 -->

A useful way to analyse a dynamic programming algorithm is to count its states and the work required to evaluate each state.

If there are $S$ states and each requires at most $T$ work, the total evaluation time is

$$
O(ST).
$$

For the problems in this chapter:

| Problem | Number of states | Work per state | Time |
| --- | --- | --- | --- |
| Staircase | $O(n)$ | $O(1)$ | $O(n)$ |
| Coin change | $O(W)$ | $O(m)$ | $O(Wm)$ |
| Knapsack | $O(nW)$ | $O(1)$ | $O(nW)$ |

These bounds assume positive problem sizes and constant-cost arithmetic.

<!-- dsa-anchor: comparing-algorithmic-approaches -->

| Technique | Main idea |
| --- | --- |
| Divide and conquer | Solve smaller, usually separate subproblems and combine their answers. |
| Greedy algorithms | Commit to a choice that can be proved safe. |
| Dynamic programming | Compare alternatives using stored subproblem answers. |
| Backtracking | Explore choices and abandon branches that cannot produce a valid solution. |

These techniques are not mutually exclusive. A recursive algorithm may use memoisation, and a search algorithm may use dynamic programming to avoid exploring equivalent states repeatedly.

Try [VisuAlgo recursion and memoisation](https://visualgo.net/en/recursion) or [University of San Francisco dynamic programming](https://www.cs.usfca.edu/~galles/visualization/DPChange.html).

---

Dynamic programming replaces repeated computations with reusable state answers. When designing a solution, begin by defining the state and deriving its transition. Only then decide whether to use memoisation, tabulation or a space-optimised representation.

The next chapter considers backtracking and heuristic search, where we explore sequences of choices that may not have a convenient dynamic programming representation.