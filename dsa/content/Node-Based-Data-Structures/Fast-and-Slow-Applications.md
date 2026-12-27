---
title: Fast and slow pointer worked problems
order: 90
---

These problems apply cycle detection to linked lists and arrays that define a sequence of references.

## A. 141. Linked List Cycle

[LeetCode 141 — Easy](https://leetcode.com/problems/linked-list-cycle/)

Determine whether repeatedly following the next reference of a linked list eventually revisits a node.

::: solution Solution

Move a slow pointer one step and a fast pointer two steps at a time. If the list ends, there is no cycle. If there is a cycle, the fast pointer gains one position on the slow pointer per iteration until they meet. Compare node identity, not the values stored in the nodes.

~~~pseudocode
slow ← head
fast ← head
WHILE fast ≠ null AND fast.next ≠ null
    slow ← slow.next
    fast ← fast.next.next
    IF slow = fast
        RETURN true
RETURN false
~~~

$O(n)$ time and $O(1)$ auxiliary space, where $n$ is the number of distinct nodes.

C++17

~~~cpp
class Solution {
public:
    bool hasCycle(ListNode* head) {
        ListNode* slow = head;
        ListNode* fast = head;

        while (fast != nullptr && fast->next != nullptr) {
            slow = slow->next;
            fast = fast->next->next;

            // Compare node identity rather than stored values.
            if (slow == fast) {
                return true;
            }
        }
        return false;
    }
};
~~~

Python

~~~python
class Solution:
    def hasCycle(self, head):
        slow = head
        fast = head

        while fast is not None and fast.next is not None:
            slow = slow.next
            fast = fast.next.next

            # Compare node identity rather than stored values.
            if slow is fast:
                return True
        return False
~~~
:::

## B. 142. Linked List Cycle II

[LeetCode 142 — Medium](https://leetcode.com/problems/linked-list-cycle-ii/)

Find the first node in a linked-list cycle, or return no node if the list is acyclic.

::: solution Solution

First find a meeting point using the two speeds. If the distance to the entry is $a$, the slow pointer has travelled a distance of $a+b$ when they meet, where $b$ is the number of steps it has taken since first reaching the entry. The fast pointer has travelled twice as far, so $a+b$ is a multiple of the cycle length. A pointer starting from the head and another from the meeting point therefore reach the entry together after $a$ steps.

~~~pseudocode
slow ← head
fast ← head
WHILE fast ≠ null AND fast.next ≠ null
    slow ← slow.next
    fast ← fast.next.next
    IF slow = fast
        slow ← head
        WHILE slow ≠ fast
            slow ← slow.next
            fast ← fast.next
        RETURN slow
RETURN null
~~~

$O(n)$ time and $O(1)$ auxiliary space.

C++17

~~~cpp
class Solution {
public:
    ListNode* detectCycle(ListNode* head) {
        ListNode* slow = head;
        ListNode* fast = head;

        while (fast != nullptr && fast->next != nullptr) {
            slow = slow->next;
            fast = fast->next->next;

            if (slow == fast) {
                // Equal speeds now lead to the entry.
                slow = head;
                while (slow != fast) {
                    slow = slow->next;
                    fast = fast->next;
                }
                return slow;
            }
        }
        return nullptr;
    }
};
~~~

Python

~~~python
class Solution:
    def detectCycle(self, head):
        slow = head
        fast = head

        while fast is not None and fast.next is not None:
            slow = slow.next
            fast = fast.next.next

            if slow is fast:
                # Equal speeds now lead to the entry.
                slow = head
                while slow is not fast:
                    slow = slow.next
                    fast = fast.next
                return slow
        return None
~~~
:::

## C. 287. Find the Duplicate Number

[LeetCode 287 — Medium](https://leetcode.com/problems/find-the-duplicate-number/)

Find the repeated value in an array of $n+1$ integers from $1$ to $n$, with only one distinct repeated value. Do not modify the array or use an extra array.

::: solution Solution

Treat the value at each index as the next index. Every reference stays within the array, and no reference points back to index zero. Starting at zero must therefore lead into a cycle. Its entry has two distinct predecessors (one outside the cycle and one inside), so that entry is the repeated value. For `[1,3,4,2,2]`, the index sequence is $0\to1\to3\to2\to4\to2$, and the entry is $2$.

~~~pseudocode
slow ← nums[0]
fast ← nums[nums[0]]
WHILE slow ≠ fast
    slow ← nums[slow]
    fast ← nums[nums[fast]]
slow ← 0
WHILE slow ≠ fast
    slow ← nums[slow]
    fast ← nums[fast]
RETURN slow
~~~

$O(n)$ time and $O(1)$ auxiliary space.

C++17

~~~cpp
class Solution {
public:
    int findDuplicate(vector<int>& nums) {
        int slow = nums[0];
        int fast = nums[nums[0]];

        while (slow != fast) {
            slow = nums[slow];
            fast = nums[nums[fast]];
        }

        // The cycle entry is the repeated value.
        slow = 0;
        while (slow != fast) {
            slow = nums[slow];
            fast = nums[fast];
        }
        return slow;
    }
};
~~~

Python

~~~python
class Solution:
    def findDuplicate(self, nums):
        slow = nums[0]
        fast = nums[nums[0]]

        while slow != fast:
            slow = nums[slow]
            fast = nums[nums[fast]]

        # The cycle entry is the repeated value.
        slow = 0
        while slow != fast:
            slow = nums[slow]
            fast = nums[fast]
        return slow
~~~
:::
