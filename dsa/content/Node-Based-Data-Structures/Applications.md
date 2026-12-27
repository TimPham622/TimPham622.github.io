---
title: Linked list worked problems
order: 90
description: Apply linked-list operations and detect cycles with fast and slow pointers.
---

These problems apply linked-list traversal, reference changes and fast and slow pointers.

<!-- dsa-anchor: 206-reverse-linked-list -->

## A. 206. Reverse Linked List

[LeetCode 206 — Easy](https://leetcode.com/problems/reverse-linked-list/)

Given the head of a singly linked list, reverse its order and return the new head.

::: solution Solution

LeetCode supplies a ListNode type with a val field and a next reference. Unlike our owning C++ classes, these solutions operate on nodes supplied by the caller. They rearrange references without deleting the supplied nodes.

For $3 \to  8 \to  5$, keep a reference to the reversed portion and one to the current node. Save the next reference before turning the current arrow around.

| Current | Reversed portion after step |
| --- | --- |
| 3 | 3 → `NONE` |
| 8 | $8 \to  3$ → `NONE` |
| 5 | $5 \to  8 \to  3$ → `NONE` |

~~~pseudocode
FUNCTION reverse(head)
    previous ← NONE
    current ← head
    WHILE current ≠ NONE
        following ← current.next
        current.next ← previous
        previous ← current
        current ← following
    RETURN previous
~~~

An empty list returns `NONE`. Each of $n$ nodes is visited once: time $O(n)$, auxiliary space $O(1)$.

C++17

~~~cpp
// Reverse each next link while preserving the unprocessed suffix.
class Solution {
public:
    ListNode* reverseList(ListNode* head) {
        ListNode* prev = nullptr;
        while (head) {
            ListNode* next = head->next;
            head->next = prev;
            prev = head;
            head = next;
        }
        return prev;
    }
};
~~~

Python

~~~python
# Reverse each next link while preserving the unprocessed suffix.
class Solution:
    def reverseList(self, head):
        prev = None
        while head is not None:
            following = head.next
            head.next = prev
            prev, head = head, following
        return prev
~~~
:::

<!-- dsa-anchor: 21-merge-two-sorted-lists -->

## B. 21. Merge Two Sorted Lists

[LeetCode 21 — Easy](https://leetcode.com/problems/merge-two-sorted-lists/)

Combine two ascending singly linked lists into one ascending list by reusing their nodes.

::: solution Solution

For $2 \to  6$ and $1 \to  4 \to  8$, compare the two first remaining values. Choose 1, then 2, then 4, then 6. The first list is now empty, so connect the remaining 8. A temporary dummy node gives us a starting point without a special case for the first selected node.

~~~pseudocode
FUNCTION merge(a,b)
    dummy ← NEW NODE(0)
    tail ← dummy
    WHILE a ≠ NONE AND b ≠ NONE
        IF a.value ≤ b.value
            tail.next ← a
            a ← a.next
        ELSE
            tail.next ← b
            b ← b.next
        tail ← tail.next
    IF a ≠ NONE
        tail.next ← a
    ELSE
        tail.next ← b
    RETURN dummy.next
~~~

The smallest remaining value is always one of the two heads because both inputs are sorted. If one list is empty, the other is already sorted. Each comparison consumes one node, so for lengths $m$ and $n$ the time is $O(m+n)$ and auxiliary space is $O(1)$.

C++17

~~~cpp
// Merge sorted chains by repeatedly taking the smaller head.
class Solution {
public:
    ListNode* mergeTwoLists(ListNode* a, ListNode* b) {
        ListNode dummy(0);
        ListNode* tail = &dummy;
        while (a && b) {
            if (a->val <= b->val) {
                tail->next = a;
                a = a->next;
            } else {
                tail->next = b;
                b = b->next;
            }
            tail = tail->next;
        }
        tail->next = a ? a : b;
        return dummy.next;
    }
};
~~~

Python

~~~python
# Merge sorted chains by repeatedly taking the smaller head.
class Solution:
    def mergeTwoLists(self, a, b):
        dummy = tail = ListNode(0)
        while a is not None and b is not None:
            if a.val <= b.val:
                tail.next, a = a, a.next
            else:
                tail.next, b = b, b.next
            tail = tail.next
        tail.next = a if a is not None else b
        return dummy.next
~~~
:::

<!-- dsa-anchor: 876-middle-of-the-linked-list -->

## C. 876. Middle of the Linked List

[LeetCode 876 — Easy](https://leetcode.com/problems/middle-of-the-linked-list/)

Return the middle node of a linked list, choosing the second middle node when there are two.

::: solution Solution

We could count the nodes, then start again to reach the middle. Instead use two references, slow and fast. Move slow one node and fast two nodes in each round.

For six nodes with indices 0 through 5:

| Round | Slow index | Fast index |
| --- | --- | --- |
| Start | 0 | 0 |
| 1 | 1 | 2 |
| 2 | 2 | 4 |
| 3 | 3 | `NONE` |

The slow reference reaches index 3, the second middle. For an odd length, fast stops on the last node and slow reaches the single middle. The test for both fast and `fast.next` prevents following a missing reference.

~~~pseudocode
FUNCTION middle(head)
    slow ← head
    fast ← head
    WHILE fast ≠ NONE AND fast.next ≠ NONE
        slow ← slow.next
        fast ← fast.next.next
    RETURN slow
~~~

After $k$ rounds slow has moved $k$ positions and fast has moved $2k$. For $n$ nodes, there are $\operatorname{floor}(n/2)$ rounds. Time is $O(n)$ and auxiliary space is $O(1)$.

C++17

~~~cpp
// Advance one pointer twice as fast to locate the middle.
class Solution {
public:
    ListNode* middleNode(ListNode* head) {
        ListNode* slow = head;
        ListNode* fast = head;
        while (fast && fast->next) {
            slow = slow->next;
            fast = fast->next->next;
        }
        return slow;
    }
};
~~~

Python

~~~python
# Advance one pointer twice as fast to locate the middle.
class Solution:
    def middleNode(self, head):
        slow = fast = head
        while fast is not None and fast.next is not None:
            slow = slow.next
            fast = fast.next.next
        return slow
~~~
:::

<!-- dsa-anchor: a-141-linked-list-cycle -->

## D. 141. Linked List Cycle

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

<!-- dsa-anchor: b-142-linked-list-cycle-ii -->

## E. 142. Linked List Cycle II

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

<!-- dsa-anchor: c-287-find-the-duplicate-number -->

## F. 287. Find the Duplicate Number

[LeetCode 287 — Medium](https://leetcode.com/problems/find-the-duplicate-number/)

Find the repeated value in an array of $n+1$ integers from $1$ to $n$ without modifying the array or using extra storage.

::: solution Solution

Find the repeated value in an array of $n+1$ integers from $1$ to $n$, with only one distinct repeated value. Do not modify the array or use an extra array.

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
