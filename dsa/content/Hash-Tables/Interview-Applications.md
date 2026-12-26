---
title: Interview applications
order: 40
description: Recognise membership, frequency counting and complement lookup, then combine hash tables with sliding windows and prefix sums.
---

Hash tables allow us to remember information about values we have already encountered without repeatedly searching through them.

The information we choose to store depends on the problem we are trying to solve. Sometimes we only need to know whether a value exists. In other problems, we need to know how often it occurs or where it appeared.
## A. Choosing what to remember

When processing a sequence, we often need information about the values we have already encountered, as instead of repeatedly searching through those values, we can store the information needed to answer each lookup.

| Question | Structure | Key | Value |
| --- | --- | --- | --- |
| Have I seen this item? | Set | Item | — |
| How often has this item appeared? | Map | Item | Count |
| Where did this item appear? | Map | Item | Index |

The question determines what we store. If we only need to check membership, a set is sufficient. If we need additional information about each key, we use a map.

We will first examine these lookup patterns individually, then combine them with the sliding-window and prefix-sum techniques from the [Arrays chapter](/DSA-Guide/Arrays/).

## B. Membership: Contains Duplicate

[LeetCode 217 — Contains Duplicate (Easy)](https://leetcode.com/problems/contains-duplicate/)

Determine whether a sequence of integers contains a repeated value. We only need to know whether a value has appeared before. We do not need its position or the number of times it has appeared, so a set is sufficient.

::: solution Solution — Contains Duplicate
A direct method compares pairs of entries. That can require quadratic work. Instead, keep the values we have already inspected in a set. The direct approach might compare the first value with every later value, then the second with every later value, and so on. This gives up to $n(n-1)/2$ comparisons, just as in the [time complexity lesson](/DSA-Guide/Algorithm-Analysis/Time-Complexity/). Instead, after reading a value, record it in a set so that the next value can be checked against everything already seen using one membership operation.

When reading a new value, check whether it is present. If it is present, we have found a duplicate. Otherwise add it and continue.

For the input `[6, 2, 8, 2]`:

| Value read | Set before reading | Action |
| --- | --- | --- |
| 6 | Empty | Add 6 |
| 2 | 6 | Add 2 |
| 8 | 2, 6 | Add 8 |
| 2 | 2, 6, 8 | Already present; return `true` |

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

Determine whether two strings consist of the same characters with the same multiplicities, possibly in a different order. In other words, every character must occur the same number of times in both strings. The strings `"aab"` and `"aba"` qualify; `"aab"` and `"abb"` do not, even though both contain the letters $a$ and $b$.

Unlike Contains Duplicate, knowing whether a character exists is not enough. Two strings may contain the same distinct characters but have different numbers of occurrences. We therefore associate each character with a count using a map.

::: solution Solution — Valid Anagram
If two strings have different lengths, they cannot be anagrams. Otherwise, count how many times each character occurs in the first string. Decrease the corresponding count for each character in the second string.

For the strings `"baba"` and `"abba"`:

| Step | Count of $a$ | Count of $b$ |
| --- | --- | --- |
| After counting `baba` | 2 | 2 |
| Read $a$ | 1 | 2 |
| Read $b$ | 1 | 1 |
| Read $b$ | 1 | 0 |
| Read $a$ | 0 | 0 |

If a requested character is absent or its count is already zero, the second string contains too many copies of it. With equal lengths, successfully subtracting every character leaves every count at zero.

For example, if we compare `"aab"` with `"abb"`, the first string produces counts $a$: 2 and $b$: 1. The second string uses one $a$ and one $b$. When we encounter its second $b$, the count for $b$ is already zero. We can return `false` immediately. A set alone cannot distinguish these two strings because both have the same distinct characters.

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

In the previous problem, we associated each character with a count. Here, we need to associate each value with its position because the problem asks us to return indices. The remaining question is which value we should look for.

::: solution Solution — Two Sum
Suppose the current value is $x$ and the target is $T$. The other value must be

$$
y=T-x.
$$

This follows by starting with $x+y=T$ and subtracting $x$ from both sides. We call $y$ the complement: the value needed to complete the sum. If the target is 10 and the current value is 6, the complement is 4. The question now becomes whether a 4 has appeared earlier. Instead of scanning the previous values to find $y$, store each previous value as a key and its index as the associated value. Let the input be `[4, 7, 1, 6]` and the target 10.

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

Lookup occurs before insertion. This ensures that the returned indices are distinct, even when the answer uses two equal values. For example, with `[5,5]` and target 10, the first 5 is stored and the second finds it. If we inserted before looking up the complement, the first 5 could incorrectly find itself and return the same position twice. Checking first prevents this. We store positions rather than just using a set because the problem asks for the indices, not only whether a pair exists.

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

## E. Sliding windows with frequency maps

In Valid Anagram, we used a frequency map to count occurrences across an entire string. We can also use a frequency map to count occurrences within a changing portion of a sequence.

Recall the [variable-size sliding window](/DSA-Guide/Arrays/Advanced-Patterns/#b-variable-size-sliding-windows) from the Arrays chapter. We maintained a window by adding values at its right endpoint and removing values from its left endpoint. For lowercase English letters, an array of 26 counters was sufficient. If the possible values come from a much larger collection, we can use a frequency map instead. The map records how many times each value occurs inside the current window.

<!-- dsa-anchor: longest-substring-without-repeating-characters -->

[LeetCode 3 — Longest Substring Without Repeating Characters (Medium)](https://leetcode.com/problems/longest-substring-without-repeating-characters/)

Find the length of the longest contiguous substring containing no repeated characters.

::: solution Solution — Longest Substring Without Repeating Characters

We maintain a window containing no repeated characters. When a character enters the window, increase its count. If its count becomes greater than one, move the left endpoint forward, decreasing the counts of the characters that leave the window. Continue shrinking the window until the repeated character occurs only once. For the string "abca", consider what happens when the final a enters the window.

~~~tikz The final a creates a duplicate, so we remove the first a from the window.
\begin{tikzpicture}
  \foreach \i/\v in {0/a,1/b,2/c,3/a}{
    \node[dsa cell,minimum width=1.2cm] (s\i) at (1.2*\i,0) {\v};
    \node[dsa index] at (1.2*\i,-.65) {\i};
  }

  \node[dsa cell,dsa highlight,minimum width=1.2cm] at (0,0) {a};
  \node[dsa cell,dsa highlight,minimum width=1.2cm] at (3.6,0) {a};

  \draw[dsa edge] (s0.north) -- (0,.9) -- (3.6,.9) -- (s3.north);
  \node[above] at (1.8,.9) {Repeated character};

  \draw[dsa arrow] (0,-1.15) -- (1.2,-1.15);
  \node[below,font=\small] at (.6,-1.15) {Move left};
\end{tikzpicture}
~~~

| Character added | Window after shrinking | Frequency map | Length |
| --- | --- | --- | --- |
| `a` | `a` | `a: 1` | 1 |
| `b` | `ab` | `a: 1, b: 1` | 2 |
| `c` | `abc` | `a: 1, b: 1, c: 1` | 3 |
| `a` | `bca` | `a: 1, b: 1, c: 1` | 3 |

The longest valid window has length 3.

~~~pseudocode
FUNCTION longest_unique(s)
    counts ← CREATE_MAP()
    left ← 0
    best ← 0

    FOR right FROM 0 TO LENGTH(s) - 1
        c ← s[right]
        counts[c] ← counts.GET_OR_DEFAULT(c, 0) + 1

        WHILE counts[c] > 1
            counts[s[left]] ← counts[s[left]] - 1
            left ← left + 1

        best ← MAX(best, right - left + 1)

    RETURN best
~~~

After shrinking, every character in the window occurs at most once. We can therefore use the current window length as a candidate for the longest valid substring. Although the algorithm contains a nested loop, both endpoints only move forward. Each character enters the window once and leaves it at most once. Complexity: Expected $O(n)$ time and $O(u)$ auxiliary space, where $u$ is the number of distinct characters in the input. In the worst case, $u$ can be as large as $n$.

C++

~~~cpp
#include <bits/stdc++.h>
using namespace std;

class Solution {
public:
    int lengthOfLongestSubstring(string s) {
        unordered_map<char, int> counts;
        int left = 0;
        int best = 0;

        for (int right = 0; right < static_cast<int>(s.size()); ++right) {
            char c = s[right];
            ++counts[c];

            while (counts[c] > 1) {
                --counts[s[left]];
                ++left;
            }

            best = max(best, right - left + 1);
        }

        return best;
    }
};
~~~

Python

~~~python
class Solution:
    def lengthOfLongestSubstring(self, s: str) -> int:
        counts = {}
        left = 0
        best = 0

        for right in range(len(s)):
            c = s[right]
            counts[c] = counts.get(c, 0) + 1

            while counts[c] > 1:
                counts[s[left]] -= 1
                left += 1

            best = max(best, right - left + 1)

        return best
~~~
:::

## F. Prefix sums with frequency maps

In Two Sum, we used subtraction to determine which earlier value would complete a required sum. We can apply a similar idea to prefix sums. Recall from [prefix sums and unknown endpoints](/DSA-Guide/Arrays/Advanced-Patterns/#d-prefix-sums-and-unknown-endpoints) that the sum of a subarray can be expressed as the difference between two prefix sums. Instead of examining every possible earlier endpoint, we can use a hash map to remember the prefix sums we have already encountered.

<!-- dsa-anchor: count-subarrays-with-a-target-sum -->

[LeetCode 560 — Subarray Sum Equals K (Medium)](https://leetcode.com/problems/subarray-sum-equals-k/)

Count the number of contiguous subarrays whose elements sum to a given target $k$.

::: solution Solution — Subarray Sum Equals K

Let $P[r]$ be the sum of the first $r$ elements. The sum of the subarray beginning at index $l$ and ending just before index $r$ is

$$
P[r]-P[l].
$$

We want this sum to equal $k$:

$$
P[r]-P[l]=k.
$$

Rearranging gives

$$
P[l]=P[r]-k.
$$

For each current prefix sum, we therefore need to know how many earlier prefix sums equal $P[r]-k$. This resembles Two Sum. However, instead of storing one index for each value, we store the number of times each prefix sum has appeared. Consider the array `[1, -1, 1]` with target 1.

~~~tikz The prefix sums contain two earlier occurrences of zero, giving two subarrays ending at the final element.
\begin{tikzpicture}
  \foreach \i/\v in {0/1,1/-1,2/1}{
    \node[dsa cell,minimum width=1.4cm] (a\i) at (1.4*\i+.7,0) {\v};
    \node[dsa index] at (1.4*\i+.7,-.65) {\i};
  }

  \foreach \i/\v in {0/0,1/1,2/0,3/1}{
    \node[dsa cell,minimum width=1.2cm] (p\i) at (1.4*\i,1.5) {\v};
    \node[dsa index] at (1.4*\i,2.1) {$P[\i]$};
  }

  \node[dsa cell,dsa highlight,minimum width=1.2cm] at (0,1.5) {0};
  \node[dsa cell,dsa highlight,minimum width=1.2cm] at (2.8,1.5) {0};

  \draw[dsa arrow] (p0.north) to[out=70,in=110] (p3.north);
  \draw[dsa arrow] (p2.south) to[out=-70,in=-110] (p3.south);

  \node[left,font=\small] at (-.7,1.5) {Prefix};
  \node[left,font=\small] at (-.7,0) {Array};
\end{tikzpicture}
~~~

Initially, the frequency map contains one occurrence of zero. This represents the empty prefix before the first element.

| Value read | Current prefix | Needed prefix | Frequency map before lookup | New matches | Total |
| ---: | ---: | ---: | --- | ---: | ---: |
| 1 | 1 | 0 | {0: 1} | 1 | 1 |
| -1 | 0 | -1 | {0: 1, 1: 1} | 0 | 1 |
| 1 | 1 | 0 | {0: 2, 1: 1} | 2 | 3 |

At the final step, two earlier prefixes have value zero. Each corresponds to a different left endpoint, so we find two subarrays ending at the final element.

The three matching subarrays are `[1]` at index 0, `[1, -1, 1]`, and `[1]` at index 2.

~~~pseudocode
FUNCTION count_sum(a, k)
    freq ← CREATE_MAP()
    freq[0] ← 1
    prefix ← 0
    answer ← 0

    FOR EACH x IN a
        prefix ← prefix + x
        need ← prefix - k

        answer ← answer + freq.GET_OR_DEFAULT(need, 0)
        freq[prefix] ← freq.GET_OR_DEFAULT(prefix, 0) + 1

    RETURN answer
~~~

Notice that we count matching prefixes before inserting the current prefix into the map. This is similar to checking the complement before insertion in Two Sum. If we inserted the current prefix first, a target of zero would cause us to count an empty subarray.

Before each iteration, the map records the frequencies of all earlier prefix sums. Looking up the required prefix therefore counts every valid subarray ending at the current position. Complexity: Expected $O(n)$ time and $O(n)$ auxiliary space. The map may contain a different prefix sum for every position.

C++

~~~cpp
#include <bits/stdc++.h>
using namespace std;

class Solution {
public:
    int subarraySum(vector<int>& nums, int k) {
        unordered_map<long long, int> freq;
        freq[0] = 1;

        long long prefix = 0;
        int answer = 0;

        for (int x : nums) {
            prefix += x;
            long long need = prefix - k;

            auto it = freq.find(need);

            if (it != freq.end()) {
                answer += it->second;
            }

            ++freq[prefix];
        }

        return answer;
    }
};
~~~

Python

~~~python
from typing import List

class Solution:
    def subarraySum(self, nums: List[int], k: int) -> int:
        freq = {0: 1}
        prefix = 0
        answer = 0

        for x in nums:
            prefix += x
            need = prefix - k

            answer += freq.get(need, 0)
            freq[prefix] = freq.get(prefix, 0) + 1

        return answer
~~~
:::

Across these problems, the hash table provides the same basic mechanism: storing information under a key so that we can retrieve it when needed.

| Problem | Key | Stored information |
| --- | --- | --- |
| Contains Duplicate | Number | Whether it has appeared |
| Valid Anagram | Character | Remaining count |
| Two Sum | Number | Earlier index |
| Longest Substring Without Repeating Characters | Character | Count inside the current window |
| Subarray Sum Equals K | Prefix sum | Number of earlier occurrences |

When approaching a new problem, consider what information would allow you to avoid repeatedly searching through the input.

Hash tables are useful when we need to retrieve information associated with particular keys. When operations depend on the sorted order of keys, such as finding all keys within a range, we need a different approach. The [Trees chapter](/DSA-Guide/Trees/) introduces data structures that support these operations.