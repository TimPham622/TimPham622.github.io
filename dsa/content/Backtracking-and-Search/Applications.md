---
title: Backtracking worked problems
order: 90
---

Backtracking enumerates valid choices without exploring impossible continuations.

A tree diagram for counting possibilities helps distinguish these tasks. For subsets each decision includes or excludes one item; for permutations each level chooses one of the unused items. Sudoku restricts which branches are legal. We can use the multiplication principle to understand why the number of leaves grows quickly, then use constraints to avoid generating impossible leaves.

## A. 78. Subsets

[LeetCode 78 — Medium](https://leetcode.com/problems/subsets/)

Return every subset of an array of distinct integers.

::: solution Solution
Each position offers two choices: include or exclude it. After making decisions for every position, save a copy of the current subset. Then return and undo the last inclusion. For `[1,2]` the four leaves are [],`[2]`,`[1]`,`[1,2]`.

~~~pseudocode
FUNCTION walk(i)
    IF i=n
        SAVE copy of chosen
        RETURN
    walk(i+1)
    APPEND a[i] TO chosen
    walk(i+1)
    REMOVE last chosen
~~~

$O(n 2^n)$ time including output copies, $O(n)$ working space excluding the output.

C++17

~~~cpp
#include <bits/stdc++.h>
using namespace std;

class Solution {
    // Explore both choices for each element.
    void visit(const vector<int>& a, int index, vector<int>& chosen, vector<vector<int>>& result) {
        if (index == a.size()) {
            result.push_back(chosen);
            return;
        }
        visit(a, index + 1, chosen, result);

        chosen.push_back(a[index]);
        visit(a, index + 1, chosen, result);
        chosen.pop_back();
    }

public:
    vector<vector<int>> subsets(vector<int>& a) {
        vector<vector<int>> result;
        vector<int> chosen;
        visit(a, 0, chosen, result);
        return result;
    }
};
~~~

Python

~~~python
class Solution:
    def subsets(self, a):
        result = []
        chosen = []
        self.visit(a, 0, chosen, result)
        return result

    # Explore both choices for each element.
    def visit(self, a, index, chosen, result):
        if index == len(a):
            result.append(chosen.copy())
            return

        self.visit(a, index + 1, chosen, result)
        chosen.append(a[index])
        self.visit(a, index + 1, chosen, result)
        chosen.pop()
~~~
:::

## B. 46. Permutations

[LeetCode 46 — Medium](https://leetcode.com/problems/permutations/)

Return every possible ordering of distinct input values.

::: solution Solution
For a subset each position is a yes/no decision. Here each output position chooses any unused input value. Keep a `used` array so no item is chosen twice. For `[1,2,3]`, after choosing 2 first, the remaining choices are 1 then 3, or 3 then 1. Undo both the output append and the used flag after returning.

~~~pseudocode
FUNCTION walk()
    IF LENGTH(chosen)=n
        SAVE copy of chosen; RETURN
    FOR i FROM 0 TO n-1
        IF NOT used[i]
            used[i] ← true; APPEND a[i]
            walk()
            REMOVE last; used[i] ← false
~~~

There are $n!$ results of length $n$, so $O(n\cdot n!)$ time including output. $O(n)$ working space.

C++17

~~~cpp
#include <bits/stdc++.h>
using namespace std;

class Solution {
    // Choose unused elements and undo each choice.
    void visit(const vector<int>& a, vector<bool>& used, vector<int>& chosen,
               vector<vector<int>>& result) {
        if (chosen.size() == a.size()) {
            result.push_back(chosen);
            return;
        }

        for (int i = 0; i < a.size(); i++) {
            if (used[i]) {
                continue;
            }
            used[i] = true;
            chosen.push_back(a[i]);
            visit(a, used, chosen, result);
            chosen.pop_back();
            used[i] = false;
        }
    }

public:
    vector<vector<int>> permute(vector<int>& a) {
        vector<vector<int>> result;
        vector<int> chosen;
        vector<bool> used(a.size(), false);
        visit(a, used, chosen, result);
        return result;
    }
};
~~~

Python

~~~python
class Solution:
    def permute(self, a):
        used = [False] * len(a)
        chosen = []
        result = []
        self.visit(a, used, chosen, result)
        return result

    # Choose unused elements and undo each choice.
    def visit(self, a, used, chosen, result):
        if len(chosen) == len(a):
            result.append(chosen.copy())
            return

        for i in range(len(a)):
            if used[i]:
                continue
            used[i] = True
            chosen.append(a[i])
            self.visit(a, used, chosen, result)
            chosen.pop()
            used[i] = False
~~~
:::

## C. 37. Sudoku Solver

[LeetCode 37 — Hard](https://leetcode.com/problems/sudoku-solver/)

Complete a valid partially filled Sudoku grid. The problem guarantees a solution.

::: solution Solution
Use the algorithm from section $B$. A digit is allowed only when it is absent from the row, column and box. Rather than try all digits in all empty cells independently, reject contradictions immediately. The implementation leaves the solved board in place; when a trial fails, restore the dot before trying the next digit.

~~~pseudocode
FUNCTION solve(board)
    find a dot
    IF no dot RETURN true
    FOR digit FROM 1 TO 9
        IF row, column and box allow digit
            write digit
            IF solve(board) RETURN true
            restore dot
    RETURN false
~~~

Worst-case exponential in the number of blanks $e$, with a coarse $O(9^e)$ search bound for the fixed $9\cdot 9$ board. Stack space $O(e)$.

C++17

~~~cpp
#include <bits/stdc++.h>
using namespace std;

// Try valid digits, undoing choices that fail.
class Solution {
    // Reject conflicts in the row, column or box.
    bool allowed(vector<vector<char>>& b, int r, int c, char x) {
        for (int i = 0; i < 9; ++i) {
            if (b[r][i] == x || b[i][c] == x || b[r / 3 * 3 + i / 3][c / 3 * 3 + i % 3] == x) {
                return false;
            }
        }
        return true;
    }

    // Fill an empty cell before exploring the next.
    bool solve(vector<vector<char>>& b) {
        for (int r = 0; r < 9; ++r) {
            for (int c = 0; c < 9; ++c) {
                if (b[r][c] == '.') {
                    for (char x = '1'; x <= '9'; ++x) {
                        if (allowed(b, r, c, x)) {
                            b[r][c] = x;
                            if (solve(b)) {
                                return true;
                            }
                            b[r][c] = '.';
                        }
                    }
                    return false;
                }
            }
        }
        return true;
    }

public:
    void solveSudoku(vector<vector<char>>& b) {
        solve(b);
    }
};
~~~

Python

~~~python
# Try valid digits, undoing choices that fail.
class Solution:
    def solveSudoku(self, b):
        # Reject conflicts in the row, column or box.
        def allowed(r, c, x):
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

        # Fill an empty cell before exploring the next.
        def solve():
            for r in range(9):
                for c in range(9):
                    if b[r][c] == ".":
                        for x in "123456789":
                            if allowed(r, c, x):
                                b[r][c] = x
                                if solve():
                                    return True
                                b[r][c] = "."
                        return False
            return True

        solve()
~~~
:::
