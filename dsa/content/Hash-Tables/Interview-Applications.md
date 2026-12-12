---
title: Interview applications
order: 40
description: Recognise membership, frequency counting and complement lookup through three Easy LeetCode problems.
---

## A. Choosing what to remember

Many interview problems ask whether something has appeared before, how often it occurs, or where it occurred. A hash table lets us record the relevant part of the input as we inspect it.

| Question to ask | Structure | Key | Value |
| --- | --- | --- | --- |
| Have I seen this item? | Set | Item | None needed |
| How often does each item occur? | Map | Item | Count |
| Where did I see the required item? | Map | Item | Index |

The important decision is what information must be retained. We do not need to hash every attribute of an input record.

Each worked solution below has one pseudocode derivation, then complete C++ and Python implementations at the end of the solution. Complexity statements use the assumptions from the collision lesson; a pathological hash distribution can cause worse performance.

## B. Membership: Contains Duplicate

[LeetCode 217 — Contains Duplicate (Easy)](https://leetcode.com/problems/contains-duplicate/)

Determine whether a sequence of integers contains a repeated value.

::: solution Show worked solution — Contains Duplicate
A direct method compares pairs of entries. That can require quadratic work. Instead, keep the values we have already inspected in a set.

When reading a new value, check whether it is present. If it is present, we have found a duplicate. Otherwise add it and continue.

For the input [6, 2, 8, 2]:

| Value read | Set before reading | Action |
| --- | --- | --- |
| 6 | Empty | Add 6 |
| 2 | 6 | Add 2 |
| 8 | 2, 6 | Add 8 |
| 2 | 2, 6, 8 | Already present; return true |

The displayed order of the set is only for readability.

~~~pseudocode
FUNCTION contains_duplicate(nums)
    seen ← CREATE_SET()
    FOR EACH x IN nums
        IF seen.CONTAINS(x)
            RETURN true
        seen.ADD(x)
    RETURN false
~~~

Before each iteration, seen contains precisely the distinct values in the previously inspected portion. Therefore a membership hit proves that two different positions hold the same value. If no hit occurs, all values are distinct.

**Complexity:** Expected $O(n)$ total time and $O(n)$ auxiliary space in the worst case for the number of stored keys. With severe collisions, the worst-case time can be $O(n^2)$. Early termination is possible.

**C++**

~~~cpp
#include <unordered_set>
#include <vector>

class Solution {
public:
    bool containsDuplicate(std::vector<int>& nums) {
        std::unordered_set<int> seen;
        for (int x : nums) {
            if (seen.count(x)) return true;
            seen.insert(x);
        }
        return false;
    }
};
~~~

**Python**

~~~python
from typing import List

class Solution:
    def containsDuplicate(self, nums: List[int]) -> bool:
        seen = set()
        for x in nums:
            if x in seen:
                return True
            seen.add(x)
        return False
~~~
:::

## C. Frequency counting: Valid Anagram

[LeetCode 242 — Valid Anagram (Easy)](https://leetcode.com/problems/valid-anagram/)

Determine whether two strings consist of the same characters with the same multiplicities, possibly in a different order.

::: solution Show worked solution — Valid Anagram
If two strings have different lengths, they cannot be anagrams. Otherwise, count how many times each character occurs in the first string. Decrease the corresponding count for each character in the second string.

For the strings "baba" and "abba":

| Step | Count of a | Count of b |
| --- | --- | --- |
| After counting baba | 2 | 2 |
| Read a | 1 | 2 |
| Read b | 1 | 1 |
| Read b | 1 | 0 |
| Read a | 0 | 0 |

If a requested character is absent or its count is already zero, the second string contains too many copies of it. With equal lengths, successfully subtracting every character leaves every count at zero.

~~~pseudocode
FUNCTION is_anagram(s, t)
    IF LENGTH(s) ≠ LENGTH(t)
        RETURN false

    counts ← CREATE_MAP()
    FOR EACH c IN s
        counts.PUT(c, counts.GET_OR_DEFAULT(c, 0) + 1)

    FOR EACH c IN t
        IF counts.GET_OR_DEFAULT(c, 0) = 0
            RETURN false
        counts.PUT(c, counts.GET(c) - 1)

    RETURN true
~~~

GET_OR_DEFAULT is shorthand for a lookup returning a chosen value when the key is absent.

**Complexity:** For equal-length strings of length $n$, expected $O(n)$ time and $O(u)$ auxiliary space, where $u$ is the number of distinct characters in the first string. LeetCode's fixed lowercase English alphabet bounds $u$ by 26, so the auxiliary space is $O(1)$ for that alphabet. An array of 26 counters is also a natural implementation; the map approach generalises to larger alphabets.

**C++**

~~~cpp
#include <string>
#include <unordered_map>

class Solution {
public:
    bool isAnagram(std::string s, std::string t) {
        if (s.size() != t.size()) return false;
        std::unordered_map<char, int> counts;
        for (char c : s) ++counts[c];
        for (char c : t) {
            auto it = counts.find(c);
            if (it == counts.end() || it->second == 0) return false;
            --it->second;
        }
        return true;
    }
};
~~~

**Python**

~~~python
class Solution:
    def isAnagram(self, s: str, t: str) -> bool:
        if len(s) != len(t):
            return False
        counts = {}
        for c in s:
            counts[c] = counts.get(c, 0) + 1
        for c in t:
            if counts.get(c, 0) == 0:
                return False
            counts[c] -= 1
        return True
~~~
:::

## D. Complement lookup: Two Sum

[LeetCode 1 — Two Sum (Easy)](https://leetcode.com/problems/two-sum/)

Find two different positions whose values sum to a given target. The official problem guarantees one valid answer.

::: solution Show worked solution — Two Sum
Suppose the current value is $x$ and the target is $T$. The other value must be

$$
y=T-x.
$$

Instead of scanning the previous values to find $y$, store each previous value as a key and its index as the associated value.

Let the input be [4, 7, 1, 6] and the target 10.

~~~tikz Two Sum: values 4 and 6 at indices 0 and 3 add to the target 10.
\begin{tikzpicture}
  \foreach \i/\v in {0/4,1/7,2/1,3/6}{
    \node[dsa cell,minimum width=1.4cm] (s\i) at (1.4*\i,0) {\v};
    \node[dsa index] at (1.4*\i,-.65) {\i};
  }
  \node[dsa cell,dsa highlight,minimum width=1.4cm] at (0,0) {4};
  \node[dsa cell,dsa highlight,minimum width=1.4cm] at (4.2,0) {6};
  \draw[dsa edge] (s0.north) -- (0,1.2) -- (4.2,1.2) -- (s3.north);
  \node[above] at (2.1,1.2) {$4+6=10$};
\end{tikzpicture}
~~~

| Index | Value | Required complement | Action |
| --- | --- | --- | --- |
| 0 | 4 | 6 | Absent; store 4 maps to 0 |
| 1 | 7 | 3 | Absent; store 7 maps to 1 |
| 2 | 1 | 9 | Absent; store 1 maps to 2 |
| 3 | 6 | 4 | Found at index 0; return [0,3] |

~~~pseudocode
FUNCTION two_sum(nums, target)
    seen ← CREATE_MAP()
    FOR i FROM 0 TO LENGTH(nums) - 1
        x ← nums[i]
        need ← target - x
        IF seen.CONTAINS(need)
            RETURN [seen.GET(need), i]
        seen.PUT(x, i)
    RETURN NOT_FOUND
~~~

Lookup occurs before insertion. This ensures that the returned indices are distinct, even when the answer uses two equal values. For example, with [5,5] and target 10, the first 5 is stored and the second finds it.

Before each iteration the map records indices of values from the earlier portion of the array. If a valid pair exists, its later index will eventually be examined while the earlier value is present. Returning the stored index and the current index is therefore correct.

**Complexity:** Expected $O(n)$ time and $O(n)$ auxiliary space. The worst-case time with pathological collisions can be $O(n^2)$.

**C++**

~~~cpp
#include <unordered_map>
#include <vector>

class Solution {
public:
    std::vector<int> twoSum(std::vector<int>& nums, int target) {
        std::unordered_map<int, int> seen;
        for (int i = 0; i < static_cast<int>(nums.size()); ++i) {
            int need = target - nums[i]; // Fits under problem constraints.
            auto it = seen.find(need);
            if (it != seen.end()) return {it->second, i};
            seen[nums[i]] = i;
        }
        return {};
    }
};
~~~

**Python**

~~~python
from typing import List

class Solution:
    def twoSum(self, nums: List[int], target: int) -> List[int]:
        seen = {}
        for i, x in enumerate(nums):
            need = target - x
            if need in seen:
                return [seen[need], i]
            seen[x] = i
        return []
~~~
:::

The three examples use the same basic lookup mechanism to answer different questions. Membership needs only keys, frequency counting stores counts, and complement lookup stores an index. Recognising what should be remembered is more useful than memorising the code of a particular problem.
