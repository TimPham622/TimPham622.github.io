---
title: Two-dimensional arrays
order: 30
description: Represent rows and columns, visit grid values, and create independent rows.
---

A two-dimensional array stores values in rows and columns.

## A. Rows and columns

Matrices can organise information about connections, costs and changes between states. In a matrix of bus fares, a row may identify the starting suburb and a column the destination. The entry at their intersection gives the fare. A two-dimensional array stores such a table directly. It is a representation, not necessarily a matrix in the algebraic sense: it can contain names, pixels or any other values, and we need not multiply it by another matrix.

Take a shop that records sales in three categories over two days. I'll put the counts into two rows, with one column for each category.

~~~tikz Two rows and three columns, with row 1 column 2 highlighted
\begin{tikzpicture}
\node[dsa index] at (0,.7) {column 0};
\node[dsa index] at (1.5,.7) {column 1};
\node[dsa index] at (3,.7) {column 2};
\node[dsa index] at (-1.15,0) {row 0};
\node[dsa index] at (-1.15,-.9) {row 1};
\node[dsa cell,minimum width=1.5cm] at (0,0) {2};
\node[dsa cell,minimum width=1.5cm] at (1.5,0) {4};
\node[dsa cell,minimum width=1.5cm] at (3,0) {1};
\node[dsa cell,minimum width=1.5cm] at (0,-.9) {3};
\node[dsa cell,minimum width=1.5cm] at (1.5,-.9) {0};
\node[dsa cell,dsa highlight,minimum width=1.5cm] at (3,-.9) {5};
\end{tikzpicture}
~~~

A two-dimensional array can be represented by an array of rows, where each row is itself an array.

~~~pseudocode
A ← [[2,4,1],
     [3,0,5]]
x ← A[1][2]
~~~

The first index selects row 1, the second selects column 2. The value is 5. For a rectangular grid of $R$ rows and $C$ columns, row indices run from 0 to $R-1$, and column indices from 0 to $C-1$.

We don't have to make every row the same length in a nested list or vector. You'll sometimes hear this called a jagged array. For now, we'll stick to rectangular grids unless I specify otherwise.

## B. Visiting a grid

We can visit a grid using one loop for each dimension.

Imagine shading a rectangle on graph paper one square at a time. With $R$ rows and $C$ columns there are $RC$ squares, because each of the $R$ choices of row can be paired with each of the $C$ choices of column. This product explains the nested-loop operation count even when the grid is not square. The row and column act like coordinates, but we use integer positions rather than continuous points.

The outer loop selects each row; the inner loop visits its entries.

~~~pseudocode
FUNCTION grid_sum(A)
    total ← 0
    FOR EACH row IN A
        FOR EACH x IN row
            total ← total + x
    RETURN total
~~~

::: example Grid total
The first row sums to 7, the second to 8. The total is $7+8=15$. All six cells are visited.
:::

For positive dimensions there are $RC$ entries, so traversal takes $\Theta(RC)$ time and $\Theta(1)$ auxiliary space. For independently allocated rows, the grid requires $O(RC+R)$ entry and row storage, or $O(RC)$ if each row is nonempty. With varying row lengths, count all entries plus the rows visited.

~~~context
{
  "title": "Photo editing",
  "paragraphs": [
    "In an image editor, a photograph is a rectangular grid of pixels. Each pixel has a row and column position and stores colour values. To adjust brightness in a selected area, the software reads and changes pixels in that region.",
    "GIMP uses the GEGL image-processing library. Its buffer operations read and write rectangular areas as arrays of pixel data, allowing filters to work with specific regions."
  ],
  "image": "gimp",
  "caption": "GIMP 2.8.14 displaying a photograph, with image-editing tools and a layer panel.",
  "reference": {
    "label": "GEGL: pixel buffer operations",
    "url": "https://www.gegl.org/abyss_policy.html"
  }
}
~~~

## C. Independent rows

When we create the grid, make each row a new object. If we reuse the same row object, a change to one row may appear in another.

~~~pseudocode
FUNCTION make_grid(R, C)
    A ← []
    REPEAT R TIMES
        row ← NEW ARRAY OF C ZEROS
        APPEND row TO A
    RETURN A
~~~

After we've built the grid, I want a change to `A[0][1]` to leave `A[1][1]` alone. In Python, repeating a list that contains an inner list just repeats references to that object. A list comprehension gives us a separate row each time.

## D. Standard library API

Nested vectors and lists provide the usual grid operations.

| Operation | C++17 nested vector | Python nested list |
| --- | --- | --- |
| $R$ rows of $C$ zeros | `vector<vector<int>> a(R, vector<int>(C,0));` | `a = [[0]*C for _ in range(R)]` |
| Row count | `a.size()` | `len(a)` |
| First row length, if nonempty | `a[0].size()` | `len(a[0])` |
| Read or replace | `a[r][c]` | `a[r][c]` |
| Append a row | `a.push_back(row)` | `a.append(row)` |

Appending an existing Python row stores a reference to it; append a copy if an independent row is required. C++ nested vectors store row vectors as elements, but numbers in different rows need not occupy the same contiguous block.

### C++17

~~~cpp
#include <bits/stdc++.h>
using namespace std;

// Accumulate each cell exactly once.
long long grid_sum(const vector<vector<int>>& a) {
    long long total = 0;
    for (const vector<int>& row : a) {
        for (int value : row) {
            total += value;
        }
    }
    return total;
}
~~~

~~~cpp-test
int main() {
    vector<vector<int>> a{{2, 4, 1}, {3, 0, 5}};
    assert(a[1][2] == 5);
    assert(grid_sum(a) == 15);
    assert(grid_sum({}) == 0);
    vector<vector<int>> grid(2, vector<int>(3, 0));
    grid[0][1] = 7;
    assert(grid[1][1] == 0);
}
~~~

### Python

~~~python
# Accumulate each cell exactly once.
def grid_sum(a):
    total = 0
    for row in a:
        for x in row:
            total += x
    return total
~~~

~~~python-test
a = [[2, 4, 1], [3, 0, 5]]
assert a[1][2] == 5
assert grid_sum(a) == 15
assert grid_sum([]) == 0
grid = []
for row in range(2):
    grid.append([0, 0, 0])
grid[0][1] = 7
assert grid[1][1] == 0
~~~

Arrays give us fast access when we know the position. Next, [Advanced array patterns](/DSA-Guide/Arrays/Advanced-Patterns/) develops two-dimensional prefix sums and more array techniques. After that, [Stacks, queues and abstract data types](/DSA-Guide/Stacks-and-Queues/) shows how choosing a restricted set of operations helps us organise work. Later, Hash Tables explains fast access by key.

A square grid can also record whether pairs of objects are connected. The [Representing connections lesson](/DSA-Guide/Representing-Connections/#c-adjacency-matrices) develops this use of two-dimensional arrays.
