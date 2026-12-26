---
title: Doubly linked lists
order: 20
description: Link nodes in both directions, implement stacks and queues, and practise common linked-list techniques.
---

A doubly linked list extends the singly linked list by storing a reference to the preceding node as well as the following node.

## A. Connections in both directions

Singly linked lists allows us to append a node in constant time. However, removing the last node still requires finding its predecessor. Even though we already have a reference to the last node, we may need to traverse the entire list from `head`. This limitation comes from the direction of the connections. Each node tells us where to go next, but contains no information about the node before it.

Storing a reference to each node's predecessor removes this limitation.

A doubly linked list stores a value and two references:

- `next` refers to the following node.
- `prev` refers to the preceding node.

As before, the list keeps `head`, `tail` and a count of nodes, $n$. The first node's `prev` and the last node's `next` are `NONE`.

~~~tikz Three doubly linked nodes with forward and backward references
\begin{tikzpicture}
\node[dsa cell,minimum width=1cm] (a) at (0,0) {4};
\node[dsa cell,minimum width=1cm] (b) at (2,0) {7};
\node[dsa cell,minimum width=1cm] (c) at (4,0) {2};
\node[dsa index] at (0,.9) {head};
\node[dsa index] at (4,.9) {tail};
\node[dsa index] (leftend) at (-1.7,0) {NONE};
\node[dsa index] (rightend) at (5.7,0) {NONE};
\draw[dsa arrow] (a) to[bend left=20] (b);
\draw[dsa arrow] (b) to[bend left=20] (a);
\draw[dsa arrow] (b) to[bend left=20] (c);
\draw[dsa arrow] (c) to[bend left=20] (b);
\draw[dsa arrow] (a)--(leftend);
\draw[dsa arrow] (c)--(rightend);
\end{tikzpicture}
~~~

We can now traverse the same list in either direction. Starting at `head` and following `next` gives $4 \to 7 \to 2$. Starting at `tail` and following `prev` gives $2 \to 7 \to 4$. Returning to our earlier problem, the predecessor of `tail` is now available directly through `tail.prev`. We no longer need to search from the beginning of the list to find it. This is an example of a time-space trade-off. By storing an additional reference in every node, we avoid some of the traversal work that a singly linked list requires.

### Maintaining consistent connections

In a singly linked list, each connection only needs to be maintained in one direction. In a doubly linked list, neighbouring nodes must agree about their relationship.

If `a.next` refers to `b`, then `b.prev` must refer to `a`. Similarly, if `b.prev` refers to `a`, then `a.next` must refer to `b`  For a non-empty list, the boundary conditions are

- `head.prev = NONE`
- `tail.next = NONE`

For an empty list, both `head` and `tail` are `NONE`, and $n=0$. These conditions describe the structure of a valid doubly linked list. When we insert or remove a node, we must ensure that they still hold after the operation. The insertion and deletion procedures therefore follow the same principles as before, but we must now maintain connections in both directions.

## B. Insertion and deletion

In singly linked lists, we inserted and removed nodes by changing their `next` references. The same principle applies here, but we must also maintain the `prev` references introduced in the previous section. After each operation, neighbouring nodes must still agree about their connections.

### Insertion

Suppose we want to insert a new node between two neighbouring nodes, `p` and `q`. Previously, we only needed to change the forward connections. Now the new node must know both of its neighbours, and each neighbour must refer back to it.

::: example Insert 9

~~~tikz Inserting 9 between two neighbouring nodes
\begin{tikzpicture}
\node[dsa cell,minimum width=1cm] (a) at (0,0) {4};
\node[dsa cell,dsa highlight,minimum width=1cm] (b) at (2,0) {9};
\node[dsa cell,minimum width=1cm] (c) at (4,0) {7};
\draw[dsa arrow] (a) to[bend left=20] (b);
\draw[dsa arrow] (b) to[bend left=20] (a);
\draw[dsa arrow] (b) to[bend left=20] (c);
\draw[dsa arrow] (c) to[bend left=20] (b);
\node[dsa index] at (0,.9) {$p$};
\node[dsa index] at (2,.9) {new};
\node[dsa index] at (4,.9) {$q$};
\end{tikzpicture}
~~~

First, set the new node's `prev` and `next` references to `p` and `q`. Then change `p.next` and `q.prev` to refer to the new node. The remaining connections in the list do not change.
:::

Rather than writing separate procedures for insertion at the front, at the back and in the middle, we can describe all of them using the same operation.

~~~pseudocode
PROCEDURE insert_between(p, q, x)
    new ← NEW NODE(x)
    new.prev ← p
    new.next ← q
    IF p = NONE
        head ← new
    ELSE
        p.next ← new
    IF q = NONE
        tail ← new
    ELSE
        q.prev ← new
    n ← n + 1
~~~

The arguments `p` and `q` identify the nodes immediately before and after the insertion position. They must be neighbouring nodes in this list, with `NONE` representing a missing neighbour at either end.

| Insertion position | `p` | `q` |
|---|---|---|
| Front | `NONE` | `head` |
| Back | `tail` | `NONE` |
| Between two nodes | Predecessor | Successor |
| Empty list | `NONE` | `NONE` |

When there is no preceding node, the new node becomes `head`. When there is no following node, it becomes `tail`. In an empty list, both conditions hold, so the new node becomes both. The same procedure therefore handles every insertion position without requiring separate algorithms.

### Deletion

Removing a node from a singly linked list required a reference to its predecessor. This was why we defined `remove_after(p)` rather than an operation that accepted only the node to be removed. In a doubly linked list, the node itself provides both neighbouring references. Given a node `q`, we can obtain its predecessor through `q.prev` and its successor through `q.next`.

To remove `q`, connect those two neighbours directly.

::: example Remove 7

~~~tikz Removing 7 and reconnecting its neighbours in both directions
\begin{tikzpicture}
\node[dsa cell,minimum width=1cm] (a) at (0,0) {4};
\node[dsa cell,minimum width=1cm] (c) at (4,0) {2};
\node[dsa cell,dsa highlight,minimum width=1cm] (b) at (2,-1.2) {7};
\draw[dsa edge,dashed] (a)--(b);
\draw[dsa edge,dashed] (b)--(c);
\draw[dsa arrow] (a) to[bend left=20] (c);
\draw[dsa arrow] (c) to[bend left=20] (a);
\node[dsa index] at (2,-2) {removed};
\end{tikzpicture}
~~~

Let `p` refer to the node containing 4, `q` to the node containing 7 and `r` to the node containing 2. Set `p.next` to `r` and `r.prev` to `p`. The remaining nodes can now reach each other in either direction. The node containing 7 is no longer part of the list.
:::

~~~pseudocode
FUNCTION remove(q)
    p ← q.prev
    r ← q.next
    IF p = NONE
        head ← r
    ELSE
        p.next ← r
    IF r = NONE
        tail ← p
    ELSE
        r.prev ← p
    n ← n - 1
    RETURN q.value
~~~

This procedure assumes that `q` is an existing node in the list. If `q` has no predecessor, we are removing the first node, so `head` must change. If it has no successor, we are removing the last node, so `tail` must change. When `q` is the only node, both neighbouring references are `NONE`. The procedure sets both `head` and `tail` to `NONE`, and the count becomes zero.

As with singly linked lists, the pseudocode describes the changes to the list's structure. The implementation must also handle the lifetime of the removed node appropriately.

<!-- dsa-anchor: cost-of-changing-connections -->

Both insertion and deletion change only a fixed number of references once the required nodes are known. Recall the problem that motivated doubly linked lists: removing the last node. Since its predecessor is now available through `tail.prev`, we can remove it directly using `remove(tail)` without traversing the list, provided the list is non-empty. We will compare the costs of these operations with those of singly linked lists and dynamic arrays in Section E.

## C. Interactive list

The display includes forward and backward links. Insert at index 0 or at the current size to change the head or tail. Read an index near the end to see how starting at tail can reduce the number of visited nodes.

~~~visualiser
doubly-linked
~~~

## D. Stacks and queues using nodes

Linked nodes can implement stacks, queues and deques. The [container lesson](/DSA-Guide/Stacks-and-Queues/) defined a stack by LIFO behaviour and a queue by FIFO behaviour. Neither definition requires an array or a particular library container. A singly linked list with both head and tail is already enough to implement both efficiently.

| ADT operation | Linked-list operation |
| --- | --- |
| Stack `PUSH(x)` | Insert at head |
| Stack `POP()` | Remove head |
| Stack `TOP()` | Read head |
| Queue `ENQUEUE(x)` | Append at tail |
| Queue `DEQUEUE()` | Remove head |
| Queue `FRONT()` | Read head |

For example, a queue containing $4 \to  7 \to  2$ can remove 4 by changing head to the node containing 7. It does not shift 7 or 2. Enqueueing 9 connects the old tail to 9 and updates tail.

~~~pseudocode
PROCEDURE enqueue(x)
    PUSH_BACK(x)

FUNCTION dequeue()
    IF EMPTY()
        RETURN NOT_FOUND
    RETURN POP_FRONT()
~~~

The doubly linked list also supports removing the tail in constant time, so it can implement a deque. It stores an extra reference per node to make this possible.

~~~context
{
  "title": "Browser cache eviction",
  "paragraphs": [
    "A browser cannot keep every cached result forever. Firefox stores recently resolved website addresses and maintains an eviction queue to track records that may be removed when space is needed.",
    "Firefox's host resolver uses linked queues. Moving a record towards the back when it is reused involves changing connections rather than shifting a whole array of records. This works alongside a hash table that finds cached host records by key."
  ],
  "image": "firefox-dns",
  "caption": "Firefox 89's DNS cache, with entries and expiry times.",
  "reference": {
    "label": "Firefox source: host resolver",
    "url": "https://github.com/mozilla/gecko-dev/blob/master/netwerk/dns/nsHostResolver.cpp"
  }
}
~~~

## E. Comparing costs

We have now seen how the same sequence can be represented using a dynamic array, a singly linked list or a doubly linked list. Each representation supports similar operations, but the work required to perform them differs. Recall that arrays provide direct access by index, whereas linked lists require us to follow references. Once the required nodes are known, however, a linked list can change its connections without shifting the remaining entries.

The additional `prev` reference in a doubly linked list also allows us to access a node's predecessor directly.

Let $n$ be the number of entries. Assume constant-cost values and allocation, and that both linked-list implementations store `head`, `tail` and a size count.
| Operation | Dynamic array | Singly linked | Doubly linked |
| --- | --- | --- | --- |
| Read by index | $O(1)$ | $O(n)$ | $O(n)$ |
| Find a value | $O(n)$ | $O(n)$ | $O(n)$ |
| Insert at front | $O(n)$ | $O(1)$ | $O(1)$ |
| Remove front | $O(n)$ | $O(1)$ | $O(1)$ |
| Append | $O(1)$ amortised | $O(1)$ | $O(1)$ |
| Remove last | $O(1)$ amortised | $O(n)$ | $O(1)$ |
| Insert after known position/node | $O(n)$ worst case | $O(1)$ | $O(1)$ |
| Remove known node | $O(n)$ worst case | $O(n)$ without predecessor | $O(1)$ |

These are worst-case time bounds except where marked amortised, under the stated model. A doubly linked list can start a read from the nearer end, but a middle position still requires work proportional to $n$ in the worst case.

All three use linear entry storage under ordinary growth assumptions. Linked lists also store references and allocation overhead per node. Arrays often use memory more efficiently and can be faster to traverse because nearby entries are accessed together. A linked list is not automatically faster: it helps when the required nodes or ends are already known.

## F. Implementations

The list below owns integer nodes, supports read, search, insertion and removal at valid indices, and exposes stack, queue and deque operations through small methods. The C++ class disables copying and releases every owned node. Python uses object references and automatic memory management. The standard C++ `std::list` already provides a doubly linked sequence; Python has no equivalent general-purpose linked-list container in its standard library. Use `collections.deque` for ordinary queue operations.

### C++17

~~~cpp
#include <bits/stdc++.h>
using namespace std;

// Maintain references in both directions between adjacent nodes.
class List {
    struct Node {
        int value;
        Node* prev;
        Node* next;
    };

    Node* head = nullptr;
    Node* tail = nullptr;
    int n = 0;

    // Traverse from the closer end of the list.
    Node* at(int i) const {
        if (i < 0 || i >= n) {
            return nullptr;
        }
        if (i <= n - 1 - i) {
            Node* p = head;
            while (i--) {
                p = p->next;
            }
            return p;
        }
        Node* p = tail;
        for (int j = n - 1; j > i; --j) {
            p = p->prev;
        }
        return p;
    }

public:
    List() = default;
    List(const List&) = delete;
    List& operator=(const List&) = delete;

    ~List() {
        while (head) {
            erase(0);
        }
    }

    int size() const {
        return n;
    }

    std::optional<int> get(int i) const {
        Node* p = at(i);
        if (!p) {
            return std::nullopt;
        }
        return p->value;
    }

    // Return the index of the first matching value.
    int find(int x) const {
        int i = 0;
        for (Node* p = head; p; p = p->next, ++i) {
            if (p->value == x) {
                return i;
            }
        }
        return -1;
    }

    // Connect the new node to both neighbours.
    bool insert(int i, int x) {
        if (i < 0 || i > n) {
            return false;
        }
        Node* q = i == n ? nullptr : at(i);
        Node* p = q ? q->prev : tail;
        Node* fresh = new Node{x, p, q};
        if (p) {
            p->next = fresh;
        } else {
            head = fresh;
        }
        if (q) {
            q->prev = fresh;
        } else {
            tail = fresh;
        }
        ++n;
        return true;
    }

    // Reconnect neighbours before removing the node.
    std::optional<int> erase(int i) {
        Node* q = at(i);
        if (!q) {
            return std::nullopt;
        }
        if (q->prev) {
            q->prev->next = q->next;
        } else {
            head = q->next;
        }
        if (q->next) {
            q->next->prev = q->prev;
        } else {
            tail = q->prev;
        }
        int x = q->value;
        delete q;
        --n;
        return x;
    }

    // Use the head as the stack's top.
    void push(int x) {
        insert(0, x);
    }

    std::optional<int> pop() {
        return erase(0);
    }

    std::optional<int> top() const {
        return get(0);
    }

    // Append at the tail and remove from the head.
    void enqueue(int x) {
        insert(n, x);
    }

    std::optional<int> dequeue() {
        return erase(0);
    }

    std::optional<int> front() const {
        return get(0);
    }

    std::optional<int> pop_back() {
        return erase(n - 1);
    }
};
~~~

~~~cpp-test
int main() {
    List s;
    s.push(4);
    s.push(7);
    assert(s.top() == 7 && s.pop() == 7 && s.pop() == 4);
    assert(!s.pop());
    s.enqueue(4);
    s.enqueue(7);
    s.enqueue(2);
    assert(s.front() == 4 && s.dequeue() == 4);
    assert(s.pop_back() == 2 && s.front() == 7);
    assert(s.insert(1, 9) && s.find(9) == 1);
    assert(s.insert(1, 8) && s.erase(1) == 8);
    assert(s.get(1) == 9 && s.erase(1) == 9);
    assert(s.dequeue() == 7 && s.size() == 0);
    s.enqueue(6);
    assert(s.pop_back() == 6);
}
~~~

### Python

~~~python
# Maintain references in both directions between adjacent nodes.
class Node:
    def __init__(self, value, prev=None, next=None):
        self.value = value
        self.prev = prev
        self.next = next


class LinkedList:
    def __init__(self):
        self.head = self.tail = None
        self.n = 0

    # Traverse from the closer end of the list.
    def at(self, i):
        if not 0 <= i < self.n:
            return None
        if i <= self.n - 1 - i:
            p = self.head
            for _ in range(i):
                p = p.next
        else:
            p = self.tail
            for _ in range(self.n - 1 - i):
                p = p.prev
        return p

    def get(self, i):
        p = self.at(i)
        if p is None:
            return None
        return p.value

    # Return the index of the first matching value.
    def find(self, x):
        p, i = self.head, 0
        while p is not None:
            if p.value == x:
                return i
            p, i = p.next, i + 1
        return -1

    # Connect the new node to both neighbours.
    def insert(self, i, x):
        if not 0 <= i <= self.n:
            return False
        if i == self.n:
            q = None
            p = self.tail
        else:
            q = self.at(i)
            p = q.prev
        fresh = Node(x, p, q)
        if p is None:
            self.head = fresh
        else:
            p.next = fresh
        if q is None:
            self.tail = fresh
        else:
            q.prev = fresh
        self.n += 1
        return True

    # Reconnect neighbours before removing the node.
    def erase(self, i):
        q = self.at(i)
        if q is None:
            return None
        if q.prev is None:
            self.head = q.next
        else:
            q.prev.next = q.next
        if q.next is None:
            self.tail = q.prev
        else:
            q.next.prev = q.prev
        self.n -= 1
        return q.value

    # Use the head as the stack's top.
    def push(self, x):
        self.insert(0, x)

    def pop(self):
        return self.erase(0)

    def top(self):
        return self.get(0)

    # Append at the tail and remove from the head.
    def enqueue(self, x):
        self.insert(self.n, x)

    def dequeue(self):
        return self.erase(0)

    def front(self):
        return self.get(0)

    def pop_back(self):
        return self.erase(self.n - 1)
~~~

~~~python-test
s = LinkedList()
s.push(4)
s.push(7)
assert s.top() == 7 and s.pop() == 7 and s.pop() == 4
assert s.pop() is None
s.enqueue(4)
s.enqueue(7)
s.enqueue(2)
assert s.front() == 4 and s.dequeue() == 4
assert s.pop_back() == 2 and s.front() == 7
assert s.insert(1, 9) and s.find(9) == 1
assert s.insert(1, 8) and s.erase(1) == 8
assert s.get(1) == 9 and s.erase(1) == 9
assert s.dequeue() == 7 and s.n == 0
s.enqueue(6)
assert s.pop_back() == 6
~~~

The methods demonstrate alternative implementations of the same ADTs. In real applications, a restricted stack or queue interface can wrap these methods so callers cannot arbitrarily insert in the middle.

## G. Worked problems

LeetCode supplies a ListNode type with a val field and a next reference. Unlike our owning C++ classes, these solutions operate on nodes supplied by the problem's caller. They rearrange references without deleting the supplied nodes.

### 206. Reverse Linked List

[LeetCode 206 — Easy](https://leetcode.com/problems/reverse-linked-list/)

Given the head of a singly linked list, reverse its order and return the new head.

::: solution Solution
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
#include <bits/stdc++.h>
using namespace std;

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

### 21. Merge Two Sorted Lists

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
#include <bits/stdc++.h>
using namespace std;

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

### 876. Middle of the Linked List

[LeetCode 876 — Easy](https://leetcode.com/problems/middle-of-the-linked-list/)

Return the middle node. If there are two middle nodes, return the second.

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
#include <bits/stdc++.h>
using namespace std;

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

The [Hash Tables chapter](/DSA-Guide/Hash-Tables/) now combines indexed storage with collections of entries. Separate chaining can use linked lists as buckets, although our teaching implementation uses resizable arrays inside each bucket.
