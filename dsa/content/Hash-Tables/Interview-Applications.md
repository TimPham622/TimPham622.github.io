---
title: Interview applications
order: 40
description: Recognise membership, frequency counting and complement lookup through three Easy LeetCode problems.
---

Hash tables help us check membership, count occurrences and find complements.

## A. Choosing what to remember

Choose what to store according to what each lookup needs to return.

These problems resemble three familiar operations on a data set: checking whether a value has already appeared, building a frequency table, and solving an equation for a missing term. The reason to use hashing is different in each case. We save precisely the information that will answer the next question, instead of repeatedly inspecting the entire earlier data set.

In these interview problems, we'll often want to know whether we've seen something before, how many times we've seen it, or where we saw it. As we read the input, we can keep the relevant information in a hash table.

| Question to ask | Structure | Key | Value |
| --- | --- | --- | --- |
| Have I seen this item? | Set | Item | `None` needed |
| How often does each item occur? | Map | Item | Count |
| Where did I see the required item? | Map | Item | Index |

I'd begin by looking at what the current item needs to know about the items we've already read. If we only need to know whether a value exists, a set will do. If we need a count or a position, we'll use a map. There's no benefit in storing information we never read.

I'll work through each solution in pseudocode before the complete C++ and Python implementations. We'll use the same complexity assumptions as in the collision lesson, since many keys mapping to the same positions can still lead to worse performance.

## B. Membership: Contains Duplicate

[LeetCode 217 — Contains Duplicate (Easy)](https://leetcode.com/problems/contains-duplicate/)

Determine whether a sequence of integers contains a repeated value.

::: solution Solution — Contains Duplicate
A direct method compares pairs of entries. That can require quadratic work. Instead, keep the values we have already inspected in a set.

The direct approach might compare the first value with every later value, then the second with every later value, and so on. This gives up to $n(n-1)/2$ comparisons, just as in the [time complexity lesson](/DSA-Guide/Algorithm-Analysis/Time-Complexity/). Instead, after reading a value, record it in a set so that the next value can be checked against everything already seen using one membership operation.

When reading a new value, check whether it is present. If it is present, we have found a duplicate. Otherwise add it and continue.

For the input `[6, 2, 8, 2]`:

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

Before each iteration, seen contains precisely the distinct values in the previously inspected portion. Therefore, finding the current value in the set proves that it appeared at an earlier position. If we finish the whole loop without finding any repeated value, all values are different.

Complexity: Expected $O(n)$ total time and $O(n)$ auxiliary space in the worst case for the number of stored keys. With severe collisions, the worst-case time can be $O(n^2)$. Early termination is possible.

C++

~~~cpp
#include <bits/stdc++.h>
using namespace std;

// Remember values already encountered to detect repeats.
class Solution {
public:
    bool containsDuplicate(std::vector<int>& nums) {
        std::unordered_set<int> seen;
        for (int x : nums) {
            if (seen.count(x)) {
                return true;
            }
            seen.insert(x);
        }
        return false;
    }
};
~~~

Python

~~~python
from typing import List


# Remember values already encountered to detect repeats.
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

In other words, every character must occur the same number of times in both strings. The strings "aab" and "aba" qualify; "aab" and "abb" do not, even though both contain the letters a and $b$.

::: solution Solution — Valid Anagram
If two strings have different lengths, they cannot be anagrams. Otherwise, count how many times each character occurs in the first string. Decrease the corresponding count for each character in the second string.

For the strings "baba" and "abba":

| Step | Count of a | Count of $b$ |
| --- | --- | --- |
| After counting baba | 2 | 2 |
| Read a | 1 | 2 |
| Read $b$ | 1 | 1 |
| Read $b$ | 1 | 0 |
| Read a | 0 | 0 |

If a requested character is absent or its count is already zero, the second string contains too many copies of it. With equal lengths, successfully subtracting every character leaves every count at zero.

For example, if we compare "aab" with "abb", the first string produces counts a: 2 and $b$: 1. The second string uses one a and one $b$. When we encounter its second $b$, the count for $b$ is already zero. We can return false immediately. A set alone cannot distinguish these two strings because both have the same distinct characters.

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

`GET_OR_DEFAULT` is shorthand for a lookup returning a chosen value when the key is absent.

Complexity: For equal-length strings of length $n$, expected $O(n)$ time and $O(u)$ auxiliary space, where $u$ is the number of distinct characters in the first string. LeetCode's fixed lowercase English alphabet bounds $u$ by 26, so the auxiliary space is $O(1)$ for that alphabet. An array of 26 counters is also a natural implementation; the map approach generalises to larger alphabets.

C++

~~~cpp
#include <bits/stdc++.h>
using namespace std;

// Count characters, then consume the matching occurrences.
class Solution {
public:
    bool isAnagram(std::string s, std::string t) {
        if (s.size() != t.size()) {
            return false;
        }
        std::unordered_map<char, int> counts;
        for (char c : s) {
            ++counts[c];
        }
        for (char c : t) {
            auto it = counts.find(c);
            if (it == counts.end() || it->second == 0) {
                return false;
            }
            --it->second;
        }
        return true;
    }
};
~~~

Python

~~~python
# Count characters, then consume the matching occurrences.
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

::: solution Solution — Two Sum
Suppose the current value is $x$ and the target is $T$. The other value must be

$$
y=T-x.
$$

This follows by starting with $x+y=T$ and subtracting $x$ from both sides. We call $y$ the complement: the value needed to complete the sum. If the target is 10 and the current value is 6, the complement is 4. The question now becomes whether a 4 has appeared earlier.

Instead of scanning the previous values to find $y$, store each previous value as a key and its index as the associated value.

Let the input be `[4, 7, 1, 6]` and the target 10.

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
| 3 | 6 | 4 | Found at index 0; return `[0,3]` |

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

Lookup occurs before insertion. This ensures that the returned indices are distinct, even when the answer uses two equal values. For example, with `[5,5]` and target 10, the first 5 is stored and the second finds it.

If we inserted before looking up the complement, the first 5 could incorrectly find itself and return the same position twice. Checking first prevents this. We store positions rather than just using a set because the problem asks for the indices, not only whether a pair exists.

Before each iteration the map records indices of values from the earlier portion of the array. If a valid pair exists, its later index will eventually be examined while the earlier value is present. Returning the stored index and the current index is therefore correct.

Complexity: Expected $O(n)$ time and $O(n)$ auxiliary space. The worst-case time with pathological collisions can be $O(n^2)$.

C++

~~~cpp
#include <bits/stdc++.h>
using namespace std;

// Look up the complement before storing the current index.
class Solution {
public:
    std::vector<int> twoSum(std::vector<int>& nums, int target) {
        std::unordered_map<int, int> seen;
        for (int i = 0; i < static_cast<int>(nums.size()); ++i) {
            int need = target - nums[i]; // Fits under problem constraints.
            auto it = seen.find(need);
            if (it != seen.end()) {
                return {it->second, i};
            }
            seen[nums[i]] = i;
        }
        return {};
    }
};
~~~

Python

~~~python
from typing import List


# Look up the complement before storing the current index.
class Solution:
    def twoSum(self, nums: List[int], target: int) -> List[int]:
        seen = {}
        for i in range(len(nums)):
            x = nums[i]
            need = target - x
            if need in seen:
                return [seen[need], i]
            seen[x] = i
        return []
~~~
:::

The three examples use the same basic lookup mechanism to answer different questions. Membership needs only keys, frequency counting stores counts, and complement lookup stores an index. Recognising what should be remembered is more useful than memorising the code of a particular problem.

Hash tables help when the question is about particular keys. For operations that depend on their sorted order, such as finding every key in a range, the [Trees chapter](/DSA-Guide/Trees/) introduces another way to implement sets and maps.
