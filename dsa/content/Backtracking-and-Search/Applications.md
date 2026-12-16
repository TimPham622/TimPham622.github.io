---
title: Backtracking worked problems
order: 90
---

A tree diagram for counting possibilities helps distinguish these tasks. For subsets each decision includes or excludes one item; for permutations each level chooses one of the unused items. Sudoku restricts which branches are legal. We can use the multiplication principle to understand why the number of leaves grows quickly, then use constraints to avoid generating impossible leaves.

Let's work through some examples of the search methods from the previous lesson. The C++ main functions and Python assertions let us test the programs locally; for a submission, use the Solution class and the required imports instead.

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

**C++17**

~~~cpp
#include <cassert>
#include <functional>
#include <vector>
using namespace std;
class Solution{
public:
    vector<vector<int>> subsets(vector<int>& a){
        vector<vector<int>>out;vector<int>p;
        function<void(int)>f=[&](int i){if(i==int(a.size())){out.push_back(p);return;}
            f(i+1);p.push_back(a[i]);f(i+1);p.pop_back();};
        f(0);return out;
    }
};
int main(){vector<int>a{1,2};assert(Solution().subsets(a).size()==4);}
~~~

**Python**

~~~python
class Solution:
    def subsets(self,a):
        out,p=[],[]
        def f(i):
            if i==len(a):out.append(p.copy());return
            f(i+1);p.append(a[i]);f(i+1);p.pop()
        f(0)
        return out
assert len(Solution().subsets([1,2]))==4
~~~
:::

## B. 46. Permutations

[LeetCode 46 — Medium](https://leetcode.com/problems/permutations/)

Return every possible ordering of distinct input values.

::: solution Solution
For a subset each position is a yes/no decision. Here each output position chooses any unused input value. Keep a used array so no item is chosen twice. For `[1,2,3]`, after choosing 2 first, the remaining choices are 1 then 3, or 3 then 1. Undo both the output append and the used flag after returning.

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

**C++17**

~~~cpp
#include <cassert>
#include <functional>
#include <vector>
using namespace std;
class Solution{
public:
    vector<vector<int>> permute(vector<int>& a){
        vector<vector<int>>out;vector<int>p;vector<bool>used(a.size());
        function<void()>f=[&](){if(p.size()==a.size()){out.push_back(p);return;}
            for(int i=0;i<int(a.size());++i)if(!used[i]){
                used[i]=true;p.push_back(a[i]);f();p.pop_back();used[i]=false;}};
        f();return out;
    }
};
int main(){vector<int>a{1,2,3};assert(Solution().permute(a).size()==6);}
~~~

**Python**

~~~python
class Solution:
    def permute(self,a):
        used=[False]*len(a);p=[];out=[]
        def f():
            if len(p)==len(a):out.append(p.copy());return
            for i,x in enumerate(a):
                if not used[i]:
                    used[i]=True;p.append(x);f();p.pop();used[i]=False
        f()
        return out
assert len(Solution().permute([1,2,3]))==6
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

**C++17**

~~~cpp
#include <cassert>
#include <vector>
using namespace std;
class Solution{
    bool allowed(vector<vector<char>>& b,int r,int c,char x){
        for(int i=0;i<9;++i)if(b[r][i]==x||b[i][c]==x||b[r/3*3+i/3][c/3*3+i%3]==x)return false;
        return true;
    }
    bool solve(vector<vector<char>>& b){
        for(int r=0;r<9;++r)for(int c=0;c<9;++c)if(b[r][c]=='.'){
            for(char x='1';x<='9';++x)if(allowed(b,r,c,x)){
                b[r][c]=x;if(solve(b))return true;b[r][c]='.';
            }
            return false;
        }
        return true;
    }
public:
    void solveSudoku(vector<vector<char>>& b){solve(b);}
};
int main(){
    const char* rows[]={"53467891.","672195348","198342567","859761423","426853791","713924856","961537284","287419635","345286179"};
    vector<vector<char>>b;for(auto row:rows)b.emplace_back(row,row+9);
    Solution().solveSudoku(b);assert(b[0][8]=='2');
}
~~~

**Python**

~~~python
class Solution:
    def solveSudoku(self,b):
        def allowed(r,c,x):
            return all(b[r][i]!=x and b[i][c]!=x and b[r//3*3+i//3][c//3*3+i%3]!=x for i in range(9))
        def solve():
            for r in range(9):
                for c in range(9):
                    if b[r][c]==".":
                        for x in "123456789":
                            if allowed(r,c,x):
                                b[r][c]=x
                                if solve():return True
                                b[r][c]="."
                        return False
            return True
        solve()
b=[list(r) for r in ["53467891.","672195348","198342567","859761423","426853791","713924856","961537284","287419635","345286179"]]
Solution().solveSudoku(b)
assert b[0][8]=="2"
~~~
:::
