---
title: Sorting worked problems
order: 90
---

Some ordering problems need only a merge, a particular rank or a grouping. Think about the kind of ordering each task actually requires. Combining two ordered lists is like merging two ranked result sheets. Finding a particular rank is like locating a quantile; the full order is unnecessary. Grouping three categories is like a frequency table, where every observation belongs to one of a small number of known classes. These are different questions even though all involve ordering.

## A. 88. Merge Sorted Array

[LeetCode 88 — Easy](https://leetcode.com/problems/merge-sorted-array/)

Merge two sorted arrays into the first array, which has enough unused positions at the end.

::: solution Solution
Filling the front would overwrite entries we still need. Fill from the back instead. For `[1,4,7,0,0,0]` and `[2,3,6]`, compare 7 with 6 and place 7 at the final position. Then place 6, 4, 3 and 2. Any first-array values left over are already in place. This is the merge idea in [Efficient sorting](/DSA-Guide/Efficient-Sorting/#d-merge-sort).

~~~pseudocode
i ← m-1; j ← n-1; k ← m+n-1
WHILE j ≥ 0
    IF i ≥ 0 AND a[i] > b[j]
        a[k] ← a[i]; i ← i-1
    ELSE
        a[k] ← b[j]; j ← j-1
    k ← k-1
~~~

Time $O(m+n)$, auxiliary space $O(1)$. The first array has already allocated the output positions.

C++17

~~~cpp
#include <bits/stdc++.h>
using namespace std;

// Merge backwards to avoid overwriting unread values.
class Solution {
public:
    void merge(vector<int>& a, int m, vector<int>& b, int n) {
        int i = m - 1;
        int j = n - 1;
        int k = m + n - 1;
        while (j >= 0) {
            if (i >= 0 && a[i] > b[j]) {
                a[k] = a[i];
                i--;
            } else {
                a[k] = b[j];
                j--;
            }
            k--;
        }
    }
};
~~~

Python

~~~python
# Merge backwards to avoid overwriting unread values.
class Solution:
    def merge(self, a, m, b, n):
        i, j, k = m - 1, n - 1, m + n - 1
        while j >= 0:
            if i >= 0 and a[i] > b[j]:
                a[k] = a[i]
                i -= 1
            else:
                a[k] = b[j]
                j -= 1
            k -= 1
~~~
:::

## B. 215. Kth Largest Element in an Array

[LeetCode 215 — Medium](https://leetcode.com/problems/kth-largest-element-in-an-array/)

Find the $k$th largest value, counting equal occurrences separately.

::: solution Solution
The $k$th largest is the element at zero-based position $n-k$ in ascending order. Partition around a pivot and discard the region that cannot contain that position. For `[4,1,4,7,2]` and $k=2$ the answer is 4, even though 4 occurs twice. The equal region is useful because it can contain several ranks at once. See [Quickselect](/DSA-Guide/Efficient-Sorting/#c-quickselect).

~~~pseudocode
target ← LENGTH(a)-k
lo ← 0; hi ← LENGTH(a)
WHILE true
    (lt,gt) ← THREE_WAY_PARTITION(a,lo,hi,random pivot)
    IF target < lt
        hi ← lt
    ELSE IF target ≥ gt
        lo ← gt
    ELSE
        RETURN a[target]
~~~

Expected $O(n)$ time with random pivots, worst $O(n^2)$, constant auxiliary working space; input is rearranged.

C++17

~~~cpp
#include <bits/stdc++.h>
using namespace std;

// Partition around a pivot and keep the target region.
class Solution {
public:
    int findKthLargest(vector<int>& a, int k) {
        mt19937 random_generator(23);
        int lower_limit = 0;
        int upper_limit = a.size();
        int t = upper_limit - k;
        while (true) {
            int p =
                a[uniform_int_distribution<int>(lower_limit, upper_limit - 1)(random_generator)];
            int l = lower_limit;
            int i = lower_limit;
            int r = upper_limit;
            while (i < r) {
                if (a[i] < p) {
                    swap(a[l], a[i]);
                    l++;
                    i++;
                } else if (a[i] > p) {
                    r--;
                    swap(a[i], a[r]);
                } else {
                    i++;
                }
            }
            if (t < l) {
                upper_limit = l;
            } else if (t >= r) {
                lower_limit = r;
            } else {
                return a[t];
            }
        }
    }
};
~~~

Python

~~~python
import random


# Partition around a pivot and keep the target region.
class Solution:
    def findKthLargest(self, a, k):
        lower_limit, upper_limit, t = 0, len(a), len(a) - k
        random_generator = random.Random(23)
        while True:
            p = a[random_generator.randrange(lower_limit, upper_limit)]
            l = i = lower_limit
            r = upper_limit
            while i < r:
                if a[i] < p:
                    a[l], a[i] = a[i], a[l]
                    l += 1
                    i += 1
                elif a[i] > p:
                    r -= 1
                    a[i], a[r] = a[r], a[i]
                else:
                    i += 1
            if t < l:
                upper_limit = l
            elif t >= r:
                lower_limit = r
            else:
                return a[t]
~~~
:::

## C. 75. Sort Colors

[LeetCode 75 — Medium](https://leetcode.com/problems/sort-colors/)

Rearrange an array containing only 0, 1 and 2 in ascending order, in place.

::: solution Solution
This is three-way partitioning with pivot 1. Keep all zeros to the left, twos to the right and ones in the middle. In `[2,0,1,2,0]`, swapping the first 2 to the right brings an unchecked 0 into the current position. Recheck it rather than advancing the scan. See [Partitioning](/DSA-Guide/Efficient-Sorting/#a-partitioning).

~~~pseudocode
lo ← 0; i ← 0; hi ← LENGTH(a)
WHILE i < hi
    IF a[i] = 0
        SWAP a[lo],a[i]; lo ← lo+1; i ← i+1
    ELSE IF a[i] = 2
        hi ← hi-1; SWAP a[i],a[hi]
    ELSE
        i ← i+1
~~~

The unexamined region shrinks every iteration: $O(n)$ time and $O(1)$ auxiliary space.

C++17

~~~cpp
#include <bits/stdc++.h>
using namespace std;

// Maintain regions for zeros, ones and twos.
class Solution {
public:
    void sortColors(vector<int>& a) {
        int left = 0;
        int i = 0;
        int right = a.size();
        while (i < right) {
            if (a[i] == 0) {
                swap(a[left], a[i]);
                left++;
                i++;
            } else if (a[i] == 2) {
                right--;
                swap(a[i], a[right]);
            } else {
                i++;
            }
        }
    }
};
~~~

Python

~~~python
# Maintain regions for zeros, ones and twos.
class Solution:
    def sortColors(self, a):
        left = 0
        i = 0
        right = len(a)
        while i < right:
            if a[i] == 0:
                a[left], a[i] = a[i], a[left]
                left += 1
                i += 1
            elif a[i] == 2:
                right -= 1
                a[i], a[right] = a[right], a[i]
            else:
                i += 1
~~~
:::
