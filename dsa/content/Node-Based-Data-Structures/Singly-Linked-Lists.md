---
title: Singly linked lists
order: 10
description: Derive linked-list traversal, insertion, deletion, reversal and implementations.
---

## A. The list

A singly linked list stores a value and a next reference in every node. The list keeps head, tail and a count of nodes, $n$. Initially head and tail are `NONE` and $n$ is zero. The last node's next reference is `NONE`.

~~~tikz Head and tail of a singly linked list
\begin{tikzpicture}
\node[dsa cell,minimum width=1cm] (a) at (0,0) {4};
\node[dsa cell,minimum width=1cm] (b) at (2,0) {7};
\node[dsa cell,minimum width=1cm] (c) at (4,0) {2};
\node[dsa index,above=4mm of a] {head};
\node[dsa index,above=4mm of c] {tail};
\node[dsa index,right=8mm of c] (z) {NONE};
\draw[dsa arrow] (a)--(b);
\draw[dsa arrow] (b)--(c);
\draw[dsa arrow] (c)--(z);
\end{tikzpicture}
~~~

Follow the arrows to read the list in order. Each arrow is a next reference; the nodes themselves don't have to sit beside one another in memory.

## B. Reading and searching

I'd start at head and follow next until I reach the position I'm looking for, or the list ends. We use a separate variable current for the node we're visiting, so advancing current leaves head where it was.

~~~pseudocode
FUNCTION node_at(i)
    IF i < 0 OR i ≥ n
        RETURN NONE
    current ← head
    REPEAT i TIMES
        current ← current.next
    RETURN current

FUNCTION find(value)
    current ← head
    index ← 0
    WHILE current ≠ NONE
        IF current.value = value
            RETURN index
        current ← current.next
        index ← index + 1
    RETURN NOT_FOUND
~~~

::: example Finding 2
In `[4, 7, 2]`, reading index 2 follows $4 \to  7 \to  2$. Searching for 2 checks those same three nodes. Searching for 9 checks all three before reaching `NONE`. Neither operation changes the list.
:::

Reading index $i$ takes $\Theta(i+1)$ work; the worst case is $\Theta(n)$. Searching also takes $O(n)$ time in the worst case. Both procedures use constant extra working storage.

### Recursive traversal

A list beginning at $p$ consists of its first node and the remaining list beginning at `p.next`. Using the [base and recursive cases](/DSA-Guide/Recursion/Understanding-Recursion/), we can count the nodes:

~~~pseudocode
FUNCTION count(p)
    IF p = NONE
        RETURN 0
    RETURN 1 + count(p.next)
~~~

Follow $4 \to  7 \to  2$ through the calls. The last one returns zero; as we work back towards the beginning, the earlier calls return 1, 2 and 3. The time is linear in the number of nodes. The call stack uses linear working space, whereas an ordinary loop counts the nodes with constant working space. In our implementation we've kept the count as part of the list, so we can read its size in constant time.

## C. Insertion

Insertion connects a new node into the existing chain.

Imagine a one-way walking trail whose signposts identify the next stop. To insert a new stop after $B$, remember the stop that $B$ used to point to. The new stop should point there, and $B$ should point to the new stop. You do not need to rewrite the rest of the trail. Losing the old destination before saving it would leave the remainder of the route inaccessible. This is why the order of the two assignment steps matters.

To insert at the front, first make a new node that points to the old head, then change head to refer to the new node.

~~~pseudocode
PROCEDURE push_front(x)
    new ← NEW NODE(x)
    new.next ← head
    head ← new
    IF tail = NONE
        tail ← new
    n ← n + 1
~~~

When the list was empty, the new node is both the first and last node. To append, use tail directly instead of searching for the last node.

~~~pseudocode
PROCEDURE push_back(x)
    new ← NEW NODE(x)
    IF tail = NONE
        head ← new
    ELSE
        tail.next ← new
    tail ← new
    n ← n + 1
~~~

To insert after a known node $p$, keep its old next reference before replacing it.

::: example Insert 9

~~~tikz Insert a node containing 9 between nodes containing 4 and 7
\begin{tikzpicture}
\node[dsa cell,minimum width=1cm] (a) at (0,0) {4};
\node[dsa cell,minimum width=1cm] (b) at (4,0) {7};
\node[dsa cell,dsa highlight,minimum width=1cm] (x) at (2,-1.2) {9};
\draw[dsa edge,dashed] (a)--(b);
\draw[dsa arrow] (a)--(x);
\draw[dsa arrow] (x)--(b);
\node[dsa index] at (2,.45) {old connection};
\end{tikzpicture}
~~~

Set the new node's next to 7, then set the next reference of 4 to the new node. If we overwrite 4.next first without saving the old reference, we may lose our way to the rest of the list.
:::

~~~pseudocode
PROCEDURE insert_after(p, x)
    new ← NEW NODE(x)
    new.next ← p.next
    p.next ← new
    IF tail = p
        tail ← new
    n ← n + 1
~~~

Here $p$ must be a known node in this list. The connection changes take constant work. Inserting at an arbitrary index also requires finding the preceding node, which can take linear time.

## D. Deletion

Removing the first node means moving head to the next node. Save the value before removing it. If the list becomes empty, clear tail too.

~~~pseudocode
FUNCTION pop_front()
    IF head = NONE
        RETURN NOT_FOUND
    old ← head
    head ← old.next
    IF head = NONE
        tail ← NONE
    n ← n - 1
    RETURN old.value
~~~

To remove a node from the middle, we need its predecessor: the node immediately before it.

~~~tikz Removing node 9 by connecting 4 directly to 7
\begin{tikzpicture}
\node[dsa cell,minimum width=1cm] (a) at (0,0) {4};
\node[dsa cell,dsa highlight,minimum width=1cm] (b) at (2,0) {9};
\node[dsa cell,minimum width=1cm] (c) at (4,0) {7};
\draw[dsa edge,dashed] (a)--(b);
\draw[dsa edge,dashed] (b)--(c);
\draw[dsa arrow] (a) to[bend left=40] (c);
\node[dsa index,below=3mm of b] {removed};
\end{tikzpicture}
~~~

~~~pseudocode
FUNCTION remove_after(p)
    IF p.next = NONE
        RETURN NOT_FOUND
    old ← p.next
    p.next ← old.next
    IF old = tail
        tail ← p
    n ← n - 1
    RETURN old.value
~~~

In C++, the removed node must be released by its owner; in Python, objects with no remaining references can be reclaimed automatically. Our C++ implementation owns the allocated nodes and deletes them explicitly. A node reference must not be used after the owning list has deleted that node.

Removing the tail of a singly linked list is not generally constant time, even when we store tail. We still need to find the node before it.

## E. Interactive list

Enter an integer value and a zero-based position to insert, delete, read or search. Follow the highlighted nodes to see which entries were visited and how the connections change. The display is a logical chain, not a memory-address diagram.

~~~visualiser
singly-linked
~~~

## F. Reversing connections

Reversing a singly linked list changes the direction of every next reference.

In a directed network, reversing each arrow reverses the direction of travel. A singly linked list is a particularly simple directed path. We can turn its arrows around one at a time, but after changing an arrow we need some other way to reach the still-unprocessed part. Keep three pieces of information: the already reversed prefix, the current node and the original next node. The last of these preserves our route into the remaining list.

An array can be reversed by swapping values. In a linked list, we can reverse the next references instead. We must remember where to continue before changing each connection.

~~~pseudocode
PROCEDURE reverse()
    previous ← NONE
    current ← head
    tail ← head
    WHILE current ≠ NONE
        following ← current.next
        current.next ← previous
        previous ← current
        current ← following
    head ← previous
~~~

For $4 \to  7 \to  2$, first make 4 point to `NONE`, then make 7 point to 4, then make 2 point to 7. The old head becomes tail. The new head is 2. The saved following reference prevents losing the unprocessed part.

Each node is visited once, so time is $\Theta(n)$ and auxiliary space is $\Theta(1)$.

## G. Implementations

The methods below use zero-based indices. Read, insert and erase report invalid indices without changing the list. Search returns the first matching index or -1. Both implementations keep head, tail and a size count. C++ uses optional integers for missing reads and removals; Python uses `None`. The C++ `list` owns its nodes, deletes them on removal and destruction, and disables copying to avoid sharing ownership accidentally.

### C++17

~~~cpp
#include <bits/stdc++.h>
using namespace std;

// Maintain a chain of next references and its endpoints.
class List {
    struct Node {
        int value;
        Node* next = nullptr;
    };

    Node* head = nullptr;
    Node* tail = nullptr;
    int n = 0;

    // Walk forward from the head to the requested position.
    Node* at(int i) const {
        if (i < 0 || i >= n) {
            return nullptr;
        }
        Node* p = head;
        while (i--) {
            p = p->next;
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

    // Connect the new node without losing the remaining chain.
    bool insert(int i, int x) {
        if (i < 0 || i > n) {
            return false;
        }
        Node* p = new Node{x};
        if (i == 0) {
            p->next = head;
            head = p;
        } else {
            Node* prev = i == n ? tail : at(i - 1);
            p->next = prev->next;
            prev->next = p;
        }
        if (i == n) {
            tail = p;
        }
        ++n;
        return true;
    }

    // Bypass the removed node and update the endpoints.
    std::optional<int> erase(int i) {
        if (i < 0 || i >= n) {
            return std::nullopt;
        }
        Node* prev = i == 0 ? nullptr : at(i - 1);
        Node* p = prev ? prev->next : head;
        if (prev) {
            prev->next = p->next;
        } else {
            head = p->next;
        }
        if (p == tail) {
            tail = prev;
        }
        int x = p->value;
        delete p;
        --n;
        return x;
    }

    // Save the next node before reversing its link.
    void reverse() {
        Node* prev = nullptr;
        Node* p = head;
        tail = head;
        while (p) {
            Node* next = p->next;
            p->next = prev;
            prev = p;
            p = next;
        }
        head = prev;
    }
};
~~~

~~~cpp-test
int main() {
    List a;
    assert(!a.get(0) && !a.erase(0));
    assert(a.insert(0, 4) && a.insert(1, 7));
    assert(a.insert(1, 9) && a.get(1) == 9);
    assert(a.find(7) == 2 && a.find(8) == -1);
    assert(a.erase(1) == 9);
    a.reverse();
    assert(a.get(0) == 7 && a.get(1) == 4);
    assert(a.erase(1) == 4 && a.erase(0) == 7);
    assert(a.size() == 0 && a.insert(0, 2));
    assert(a.get(0) == 2);
}
~~~

### Python

~~~python
# Maintain a chain of next references and its endpoints.
class Node:
    def __init__(self, value):
        self.value = value
        self.next = None


class LinkedList:
    def __init__(self):
        self.head = self.tail = None
        self.n = 0

    # Walk forward from the head to the requested position.
    def at(self, i):
        if not 0 <= i < self.n:
            return None
        p = self.head
        for _ in range(i):
            p = p.next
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

    # Connect the new node without losing the remaining chain.
    def insert(self, i, x):
        if not 0 <= i <= self.n:
            return False
        p = Node(x)
        if i == 0:
            p.next = self.head
            self.head = p
        else:
            if i == self.n:
                prev = self.tail
            else:
                prev = self.at(i - 1)
            p.next = prev.next
            prev.next = p
        if i == self.n:
            self.tail = p
        self.n += 1
        return True

    # Bypass the removed node and update the endpoints.
    def erase(self, i):
        if not 0 <= i < self.n:
            return None
        prev = None
        if i == 0:
            p = self.head
        else:
            prev = self.at(i - 1)
            p = prev.next
        if prev is None:
            self.head = p.next
        else:
            prev.next = p.next
        if p is self.tail:
            self.tail = prev
        self.n -= 1
        return p.value

    # Save the next node before reversing its link.
    def reverse(self):
        prev, p = None, self.head
        self.tail = self.head
        while p is not None:
            following = p.next
            p.next = prev
            prev = p
            p = following
        self.head = prev
~~~

~~~python-test
a = LinkedList()
assert a.get(0) is None and a.erase(0) is None
assert a.insert(0, 4) and a.insert(1, 7)
assert a.insert(1, 9) and a.get(1) == 9
assert a.find(7) == 2 and a.find(8) == -1
assert a.erase(1) == 9
a.reverse()
assert a.get(0) == 7 and a.get(1) == 4
assert a.erase(1) == 4 and a.erase(0) == 7
assert a.n == 0 and a.insert(0, 2)
assert a.get(0) == 2
~~~

In the [next lesson](/DSA-Guide/Node-Based-Data-Structures/Doubly-Linked-Lists/), we add a previous connection to each node and use linked storage to implement stacks and queues.

The [Fast and slow pointers lesson](/DSA-Guide/Node-Based-Data-Structures/Fast-and-Slow-Pointers/) examines the middle of a list and what happens when a next connection leads back to an earlier node.
