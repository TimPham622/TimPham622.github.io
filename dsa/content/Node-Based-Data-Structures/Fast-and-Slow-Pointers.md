---
title: Fast and slow pointers
order: 30
description: Find the middle, detect cycles and locate their entry without storing visited nodes.
---

Fast and slow pointers traverse the same structure at different speeds.


If I want to reach the middle of a linked list, I can't just jump to its middle index. I could count the nodes first and then walk halfway along the list. Instead, we can make two references move through the nodes at different speeds.

## A. The middle node

Moving one pointer twice as fast locates the middle of a list.

Start slow and fast at the head. On each step we'll move slow along one connection and fast along two. Once fast has reached the end, slow has gone half as far. We stop when fast is `NONE` or `fast.next` is `NONE`.

~~~tikz Slow reaches the middle of five nodes while fast reaches the last
\begin{tikzpicture}
\foreach \i/\v in {0/4,1/7,2/2,3/9,4/5}{
\node[dsa cell,minimum width=.8cm] (n\i) at (1.35*\i,0) {\v};}
\foreach \i/\j in {0/1,1/2,2/3,3/4}{\draw[dsa arrow] (n\i)--(n\j);}
\node[dsa index,above=4mm of n2] {slow};
\node[dsa index,above=4mm of n4] {fast};
\end{tikzpicture}
~~~

~~~pseudocode
FUNCTION middle(head)
    slow ← head; fast ← head
    WHILE fast ≠ NONE AND fast.next ≠ NONE
        slow ← slow.next
        fast ← fast.next.next
    RETURN slow
~~~

With five nodes, slow stops at index two. With six nodes, it stops at index three, the second of the two middle nodes. With zero nodes, it returns `NONE`. Time is $O(n)$ and working space $O(1)$. The method assumes the list ends; a cycle would prevent it from reaching that stopping condition.

## B. Detecting a cycle

Floyd's cycle detection uses two pointers to detect a loop.

Relative motion on a circular track explains why Floyd's algorithm detects a cycle. Imagine two runners on a circular track of circumference $L$, one moving one marker per step and the other two markers. Once both are on the track, the faster runner gains one marker per step. The gap, measured around the circle, eventually becomes zero. No knowledge of the circumference is necessary to detect that they have met.

A list is not physically circular, but a repeated next reference creates exactly this repeated route. The runners correspond to two references, and each marker is a node identity. If there is no cycle, the faster reference eventually runs out of route.

~~~tikz Relative motion on a loop with one pointer gaining one position per step
\begin{tikzpicture}
\draw[dsa edge] (0,0) circle (1.4cm);
\foreach \i in {0,...,5}{\fill[dsaedge] ({60*\i}:1.4cm) circle (2pt);}
\node[dsa node,dsa highlight] at (0:1.4cm) {S};
\node[dsa node] at (120:1.4cm) {F};
\draw[dsa arrow,thick] (10:1.75cm) arc (10:65:1.75cm);
\draw[dsa arrow,thick] (130:1.75cm) arc (130:245:1.75cm);
\node[font=\small] at (0,0) {Repeated route};
\end{tikzpicture}
~~~

Consider a next reference that accidentally leads back to an earlier node. Following the links would never take us to `NONE`. One approach is to keep a set of every node we visit and look for a repeated visit, but that costs $O(n)$ memory. We can use the two references instead.

~~~tikz A list with a two-node prefix and a three-node cycle
\begin{tikzpicture}
\node[dsa node] (a) at (0,0) {A};
\node[dsa node] (b) at (1.4,0) {B};
\node[dsa node,dsa highlight] (c) at (2.8,0) {C};
\node[dsa node] (d) at (4.2,0) {D};
\node[dsa node] (e) at (3.5,-1.3) {E};
\draw[dsa arrow] (a)--(b)--(c)--(d)--(e)--(c);
\end{tikzpicture}
~~~

If fast and slow both enter a cycle, fast gains one step on slow every iteration. Think of their distance around the cycle: after each iteration that distance changes by one modulo the cycle length. Eventually it becomes zero and both point to the same node. If the list has no cycle, fast reaches the end instead.

| Iteration | Slow | Fast |
| --- | --- | --- |
| 0 | A | A |
| 1 | $B$ | $C$ |
| 2 | $C$ | $E$ |
| 3 | $D$ | $D$ |

Do not test equality before moving: both start at the head in every list. Compare node identity, not their values. Different nodes can store equal numbers.

~~~pseudocode
FUNCTION meeting(head)
    slow ← head; fast ← head
    WHILE fast ≠ NONE AND fast.next ≠ NONE
        slow ← slow.next
        fast ← fast.next.next
        IF slow IS fast
            RETURN slow
    RETURN NONE
~~~

This is Floyd's cycle detection algorithm, also called the tortoise and hare algorithm. It needs linear time in the number of distinct reachable nodes and constant extra storage. Once both pointers are inside a cycle of length $L$, they meet within $L$ more iterations.

## C. Finding the cycle entry

After detecting a cycle, we can locate its entry using equally paced pointers.

The entry calculation is a distance problem, rather than a guess about where the collision occurred. The faster pointer's extra distance must be a whole number of laps. Consequently the slower pointer's total distance must also be a whole number of laps. Split that distance into the approach to the loop and the travel around the loop. The unused part of a lap explains why restarting one pointer at the head and moving both at equal speed finds the entrance.

Meeting inside the cycle does not necessarily identify where the cycle begins. In our example the meeting point is $D$, while the entry is $C$.

Let $a$ be the number of edges from the head to the entry. Let $b$ be the number of edges around the cycle from the entry to the meeting point, and $L$ the cycle length. Slow has travelled $t$ edges when they meet; fast has travelled $2t$. Their difference is $t$, which must be a multiple of $L$ because they are at the same node. Also $t=a+b$ plus some complete circuits. Therefore $a+b$ is a multiple of $L$.

Start one reference at the head and keep the other at the meeting point. Move both one step at a time. After $a$ steps, the first reaches the entry. The second has moved $b+a$ steps around the cycle from the entry, a multiple of $L$, so it is also at the entry. Before then the first pointer was outside the cycle and could not meet the second.

~~~pseudocode
FUNCTION cycle_entry(head)
    p ← meeting(head)
    IF p = NONE
        RETURN NONE
    q ← head
    WHILE p IS NOT q
        p ← p.next
        q ← q.next
    RETURN q
~~~

For $A\to B\to C\to D\to E\to C$, the two references move $(A,D)\to(B,E)\to(C,C)$. Both find $C$. If the head itself is the entry, the second phase may require no steps. The cycle length can also be found by walking once around the cycle from the meeting point.

## D. Implementations

The examples use non-owning connections between separately stored nodes. This avoids a recursive destructor following a cycle forever. These functions do not change the connections.

### C++17
~~~cpp
#include <bits/stdc++.h>
using namespace std;

// Use different pointer speeds to detect repeated positions.
struct Node {
    int value;
    Node* next = nullptr;
};

// Move the fast pointer two steps per slow step.
Node* middle(Node* head) {
    Node *slow = head, *fast = head;
    while (fast && fast->next) {
        slow = slow->next;
        fast = fast->next->next;
    }
    return slow;
}

// A meeting inside the cycle confirms a loop.
Node* meeting(Node* head) {
    Node *slow = head, *fast = head;
    while (fast && fast->next) {
        slow = slow->next;
        fast = fast->next->next;
        if (slow == fast) {
            return slow;
        }
    }
    return nullptr;
}

// Advance equally from the head and meeting point.
Node* cycle_entry(Node* head) {
    Node* p = meeting(head);
    if (!p) {
        return nullptr;
    }
    while (p != head) {
        p = p->next;
        head = head->next;
    }
    return head;
}

// Count steps around the loop back to the meeting point.
int cycle_length(Node* head) {
    Node* p = meeting(head);
    if (!p) {
        return 0;
    }
    int n = 1;
    for (Node* q = p->next; q != p; q = q->next) {
        ++n;
    }
    return n;
}
~~~

~~~cpp-test
int main() {
    Node a{1}, b{1}, c{2}, d{3}, e{4};
    a.next = &b;
    b.next = &c;
    c.next = &d;
    d.next = &e;
    assert(middle(&a) == &c && !meeting(&a) && !cycle_entry(&a));
    assert(!middle(nullptr));
    e.next = &c;
    assert(cycle_entry(&a) == &c && cycle_length(&a) == 3);
    a.next = &a;
    assert(cycle_entry(&a) == &a && cycle_length(&a) == 1);
}
~~~

### Python
~~~python
# Use different pointer speeds to detect repeated positions.
class Node:
    def __init__(self, value):
        self.value = value
        self.next = None


# Move the fast pointer two steps per slow step.
def middle(head):
    slow = fast = head
    while fast is not None and fast.next is not None:
        slow = slow.next
        fast = fast.next.next
    return slow


# A meeting inside the cycle confirms a loop.
def meeting(head):
    slow = fast = head
    while fast is not None and fast.next is not None:
        slow = slow.next
        fast = fast.next.next
        if slow is fast:
            return slow
    return None


# Advance equally from the head and meeting point.
def cycle_entry(head):
    p = meeting(head)
    if p is None:
        return None
    while p is not head:
        p = p.next
        head = head.next
    return head


# Count steps around the loop back to the meeting point.
def cycle_length(head):
    p = meeting(head)
    if p is None:
        return 0
    n, q = 1, p.next
    while q is not p:
        n += 1
        q = q.next
    return n
~~~

~~~python-test
a, b, c, d, e = [Node(x) for x in [1, 1, 2, 3, 4]]
a.next = b
b.next = c
c.next = d
d.next = e
assert middle(a) is c and meeting(a) is None and cycle_entry(a) is None
assert middle(None) is None
e.next = c
assert cycle_entry(a) is c and cycle_length(a) == 3
a.next = a
assert cycle_entry(a) is a and cycle_length(a) == 1
~~~


