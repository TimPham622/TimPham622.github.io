---
title: Fast and slow pointers
order: 30
description: Find the middle, detect cycles and locate their entry without storing visited nodes.
---

A linked-list traversal usually maintains a single reference to the current node. Multiple references can move through the same structure independently.

By moving these references at different speeds, we can determine relationships between nodes without needing direct access by index or additional collections of nodes. This technique is known as **fast and slow pointers**, and is a variation of the two-pointer technique. We first use it to find the middle of a linked list before applying it to cycle detection.

## A. The middle node

An array allows direct access to its middle entry by index. A linked list does not provide this same form of access.

Suppose we are given only a reference to the first node, without knowing how many nodes the list contains. One approach is to traverse the list to determine its length and then perform another traversal to reach the middle.

Two pointers can find the middle in a single traversal without knowing the length beforehand.

Consider two references, `slow` and `fast`, both initially referring to the first node. During each iteration, `slow` follows one connection while `fast` follows two. Since `fast` moves twice as far as `slow`, when `fast` reaches the end of the sequence, `slow` will be at its middle.

~~~tikz Slow reaches the middle of five nodes while fast reaches the last
\begin{tikzpicture}
\foreach \i/\v in {0/4,1/7,2/2,3/9,4/5}{
\node[dsa cell,minimum width=.8cm] (n\i) at (1.35*\i,0) {\v};}
\foreach \i/\j in {0/1,1/2,2/3,3/4}{\draw[dsa arrow] (n\i)--(n\j);}
\node[dsa index,above=4mm of n2] {slow};
\node[dsa index,above=4mm of n4] {fast};
\end{tikzpicture}
~~~

Before advancing `fast`, we must ensure that both `fast` and `fast.next` are not `NONE`. Otherwise, we would attempt to follow a connection from a node that does not exist.

~~~pseudocode
FUNCTION middle(head)
    slow ← head
    fast ← head
    WHILE fast ≠ NONE AND fast.next ≠ NONE
        slow ← slow.next
        fast ← fast.next.next
    RETURN slow
~~~

For a list containing an odd number of nodes, `slow` stops at the unique middle node. For an even number of nodes, this implementation returns the second of the two middle nodes. If the list is empty, the function returns `NONE`. The algorithm takes $\Theta(n)$ time and uses $\Theta(1)$ auxiliary space. Although this does not improve the asymptotic complexity of counting the nodes first, it allows us to find the middle during a single traversal without knowing the length beforehand. This algorithm relies on the assumption that following `next` references eventually leads to `NONE`. A reference back to an earlier node can create a cycle instead.

## B. Detecting a cycle

Successive `next` references should eventually lead to `NONE`, but that means a node points back to a node that we have already visited. Following the connections would eventually return us to that node, causing the same sequence of nodes to repeat indefinitely.

We call this a **cycle**.

One approach to detecting a cycle is to maintain a set of previously visited nodes. If we encounter the same node twice, we know that a cycle exists. However, storing these references requires $O(n)$ additional space. Fast and slow pointers can detect a cycle without storing every visited node.

The relationship between our fast and slow pointers provides another solution.

~~~tikz Relative motion on a loop with one pointer gaining one position per step
\begin{tikzpicture}
\draw[dsa edge] (0,0) circle (1.4cm);
\foreach \i in {0,...,5}{\fill[dsaedge] ({60*\i}:1.4cm) circle (2pt);}
\node[dsa node,dsa highlight] at (0:1.4cm) {S};
\node[dsa node] at (120:1.4cm) {F};
\draw[dsa arrow,thick] (10:1.75cm) arc (10:65:1.75cm);
\draw[dsa arrow,thick] (130:1.75cm) arc (130:245:1.75cm);
\node[font=\footnotesize] at (0,0) {Repeated route};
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
| 0 | $A$ | $A$ |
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

Floyd's algorithm allows us to determine whether a cycle exists. However, the node at which the two pointers meet is not necessarily the first node of the cycle. In our previous example, the pointers meet at $D$, while the cycle begins at $C$. We can use the distances travelled by the two pointers to determine how to reach the entry.

Let

- $a$ be the distance from the head to the cycle entry;
- $b$ be the distance from the cycle entry to the meeting point, measured along the cycle;
- $L$ be the length of the cycle.

All distances are measured by the number of connections followed.

Suppose `slow` has travelled $t$ connections when the pointers meet. Since `fast` moves twice as far during each iteration, it has travelled $2t$ connections. The difference between their travelled distances is therefore:

$$
2t-t=t.
$$

Since the pointers are at the same node within the cycle, this difference must be a whole-number multiple of the cycle length:

$$
t=kL
$$

for some integer $k$.

We can also describe the distance travelled by `slow` in terms of the three distances introduced earlier. It travels $a$ connections to enter the cycle, may complete some number of laps, and then travels another $b$ connections to reach the meeting point.

Therefore,

$$
t=a+b+mL
$$

for some nonnegative integer $m$. Equating these expressions gives

$$
\begin{aligned}
a+b+mL&=kL\\
a+b&=(k-m)L.
\end{aligned}
$$

Consequently, $a+b$ is a multiple of the cycle length.

<!-- dsa-anchor: using-the-relationship -->

Keep one reference at the meeting point and return the other to the head. This time, move both references one connection per iteration. After $a$ steps, the reference starting at the head reaches the cycle entry. The other reference began $b$ connections beyond the entry and has now moved another $a$ connections. Since $a+b$ is a multiple of $L$, it must also be at the cycle entry.

Before this point, the first reference was outside the cycle and could not meet the second. We can therefore locate the cycle entry by repeating these equally paced movements until the references identify the same node.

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

For our example, the references move through the following positions:

| Step | Reference from head | Reference from meeting point |
| --- | --- | --- |
| 0 | $A$ | $D$ |
| 1 | $B$ | $E$ |
| 2 | $C$ | $C$ |

Both references meet at $C$, the cycle entry. Since detecting the cycle takes linear time and locating its entry requires at most one additional linear traversal, the overall time complexity remains $O(n)$, where $n$ is the number of distinct reachable nodes. The algorithm maintains only a fixed number of references, so its auxiliary space complexity is $\Theta(1)$.


~~~context
{
  "title": "Cycles in number theory",
  "paragraphs": [
    "Cycle detection is not limited to explicitly stored linked lists. Pollard’s rho method for integer factorisation generates a sequence of residues by repeatedly applying a function. Detecting collisions in related modular sequences helps the method discover factors, so a cycle can be useful information rather than an error."
  ],
  "reference": {
    "label": "Wolfram MathWorld: Pollard rho factorisation method",
    "url": "https://mathworld.wolfram.com/PollardRhoFactorizationMethod.html"
  }
}
~~~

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

Continue to [Linked list worked problems](/DSA-Guide/Node-Based-Data-Structures/Applications/).
