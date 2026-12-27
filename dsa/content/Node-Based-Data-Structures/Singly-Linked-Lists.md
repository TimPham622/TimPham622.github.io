---
title: Singly linked lists
order: 10
description: Derive linked-list traversal, insertion, deletion, reversal and implementations.
---

References allow separately stored nodes to form a logical sequence, and this representation affects the cost of list operations. A singly linked list connects each node to its successor. Unlike an array, its structure can be modified by changing references between nodes.

## A. Representing a singly linked list

In a singly linked list, each node contains two fields:

- `value`, which stores the data belonging to the node;
- `next`, which refers to the following node, or contains `NONE` if there is no following node.

Although these connections establish the order of the entries, we still need somewhere to begin. We therefore maintain a reference to the first node, called `head`. We can also maintain a reference to the last node, called `tail`, and a count of the number of nodes, $n$.

~~~tikz A singly linked list with references to its first and last nodes
\begin{tikzpicture}
\node[dsa cell,minimum width=1.3cm] (a) at (0,0) {4};
\node[dsa cell,minimum width=1.3cm] (b) at (2,0) {7};
\node[dsa cell,minimum width=1.3cm] (c) at (4,0) {2};
\node[dsa index] (head) at (0,1) {head};
\node[dsa index] (tail) at (4,1) {tail};
\node[dsa index] (end) at (6,0) {NONE};
\draw[dsa arrow] (head)--(a);
\draw[dsa arrow] (tail)--(c);
\draw[dsa arrow] (a)--(b);
\draw[dsa arrow] (b)--(c);
\draw[dsa arrow] (c)--(end);
\node[dsa index] at (2,-.8) {$n=3$};
\end{tikzpicture}
~~~

Why do we maintain these additional fields? The `head` gives us a starting point from which we can reach every node. The `tail` allows us to locate the last node without traversing the entire list, while $n$ allows us to obtain the length without counting the nodes individually. Only `head` is necessary for this representation. We maintain `tail` and $n$ to make certain operations more efficient.

### Representation invariants

As we insert and remove nodes, certain properties must remain true:

- If the list is empty, both `head` and `tail` contain `NONE`, and $n=0$.
- If the list is non-empty, `head` refers to the first node and `tail` refers to the last node.
- The last node's `next` reference contains `NONE`.
- Following `next` references from `head` visits exactly $n$ distinct nodes before reaching `NONE`.

These properties are called **representation invariants**. They describe the conditions that must hold for our representation to describe a valid singly linked list. When we implement an operation, we must ensure that these properties still hold after the operation finishes. Before examining how to modify a list, we first look at how to read its entries using the connections between nodes.

~~~context
{
  "title": "Lists in Lisp",
  "image": "mccarthy",
  "caption": "John McCarthy, the creator of Lisp, after a lecture at the University at Buffalo in 2006.",
  "paragraphs": [
    "Lisp makes linked structures part of its basic representation of expressions. A cons cell has two components: its first value and a second reference, which can lead to the rest of a list. The language’s cons operation can add a value at the beginning by creating a new cell without copying the remaining list."
  ],
  "reference": {
    "label": "Common Lisp HyperSpec: CONS",
    "url": "https://www.lispworks.com/documentation/HyperSpec/Body/f_cons.htm"
  }
}
~~~

## B. Reading and searching

As shown in the [Arrays chapter](/DSA-Guide/Arrays/), we can access an array entry directly when we know its index. In a linked list, an index describes a node's position in the sequence, but does not tell us where that node is stored.

Instead, we begin at `head` and follow successive `next` references until we reach the node we need. Visiting nodes by following their connections is called **traversal**. We use a separate reference, `current`, to keep track of the node we are visiting. Initially, both `current` and `head` refer to the same node. Assigning `current ← current.next` changes which node `current` refers to; it does not modify either node or change `head`.

<!-- dsa-anchor: accessing-a-position -->

### Traversal, searching and cost

Since indexing begins at zero, reaching index $i$ requires following $i$ connections from `head`. Before doing so, we can use the stored count $n$ to check whether the requested index is valid.

~~~pseudocode
FUNCTION node_at(i)
    IF i < 0 OR i ≥ n
        RETURN NONE
    current ← head
    REPEAT i TIMES
        current ← current.next
    RETURN current
~~~

~~~tikz Accessing index 2 by following successive next references
\begin{tikzpicture}
\node[dsa cell,minimum width=1.3cm] (a) at (0,0) {4};
\node[dsa cell,minimum width=1.3cm] (b) at (2,0) {7};
\node[dsa cell,dsa highlight,minimum width=1.3cm] (c) at (4,0) {2};
\node[dsa index] (head) at (0,1) {head};
\node[dsa index] (current) at (4,1) {current};
\node[dsa index] (end) at (6,0) {NONE};
\draw[dsa arrow] (head)--(a);
\draw[dsa arrow] (current)--(c);
\draw[dsa arrow] (a)--(b);
\draw[dsa arrow] (b)--(c);
\draw[dsa arrow] (c)--(end);
\node[dsa index] at (0,-.8) {0};
\node[dsa index] at (2,-.8) {1};
\node[dsa index] at (4,-.8) {2};
\end{tikzpicture}
~~~

From our representation invariants, we know that following `next` from `head` visits exactly $n$ nodes before reaching `NONE`. Since we have already checked that $0 \le i < n$, the requested node must exist.

The function returns a reference to that node. If we only need its stored value, we can read its `value` field.

<!-- dsa-anchor: searching-for-a-value -->

When searching, we do not know the position of the required value in advance. We therefore examine each node's value and continue until we find a match or reach the end of the list. This is the same idea as linear search in an array. The difference is how we reach the next entry: an array advances an index, whereas a linked list follows a reference.

~~~pseudocode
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

The variable `index` records the position of the current node. If several nodes contain the requested value, the function returns the position of the first occurrence.

::: example Finding 2
In the list `[4, 7, 2]`, accessing index 2 follows two `next` references to reach the node containing 2. Searching for the value 2 examines the values of all three nodes before returning index 2. Searching for 9 examines every node before `current` becomes `NONE`, at which point the function returns `NOT_FOUND`. Neither operation modifies the list.
:::

<!-- dsa-anchor: cost-of-traversal -->

Accessing a valid index $i$ requires following $i$ references, together with a constant amount of additional work. The time complexity is therefore $\Theta(i+1)$.

Searching may finish at the first node, but if the value is absent, every node must be examined.

| Operation | Best-case time | Worst-case time |
|---|---|---|
| Access by index | $\Theta(1)$ | $\Theta(n)$ |
| Search by value | $\Theta(1)$ | $\Theta(n)$ |

Both operations use $\Theta(1)$ auxiliary space because they maintain only a fixed number of variables, regardless of the number of nodes visited. This explains an important difference between arrays and linked lists. Both represent ordered sequences, but the underlying representation determines the cost of reaching an entry.

<!-- dsa-anchor: recursive-traversal -->

In the Recursion chapter, we expressed the sum of an array in terms of a smaller part of that array. We can describe a linked list in a similar way. A sequence of nodes beginning at `p` consists of the current node and the remaining sequence beginning at `p.next`. If `p` is `NONE`, the remaining sequence is empty. Let `count(p)` return the number of nodes reachable from `p` by following `next` references.

- If `p` is `NONE`, there are no remaining nodes.
- Otherwise, there is one current node, together with however many nodes follow it.

~~~pseudocode
FUNCTION count(p)
    IF p = NONE
        RETURN 0
    RETURN 1 + count(p.next)
~~~

Each recursive call moves one node closer to the end of the list. Unlike our earlier array examples, we do not need to decrease an integer parameter explicitly. Following `next` reduces the number of remaining nodes.

The representation invariants guarantee that this process eventually reaches `NONE`, which is our base case. For the list `[4, 7, 2]`, the calls follow the references towards `NONE`. During unwinding, each call adds one to the result returned by the smaller call.

The recursive algorithm takes $\Theta(n)$ time and uses $\Theta(n)$ auxiliary space for its call frames. An iterative traversal can count the same nodes using $\Theta(1)$ auxiliary space. In our list representation, however, we already maintain the count $n$. We can therefore obtain the length directly in $\Theta(1)$ time without performing either traversal. We have only followed existing references. To insert or remove nodes, we need to change those references while preserving the representation invariants established earlier.

## C. Insertion

Traversing a linked list leaves its references unchanged. Insertion changes them to introduce a new node. Inserting an entry near the beginning of an array may require shifting the entries that follow it. A linked list determines its order through references rather than neighbouring memory positions. We can therefore insert a node by changing a small number of references, without moving the existing nodes.

However, changing a reference can make part of the list unreachable. Before replacing a connection, we must ensure that we retain access to the nodes that follow it. Throughout these operations, assume that `NEW NODE(x)` creates a node with value `x` and an initial `next` reference of `NONE`.

<!-- dsa-anchor: inserting-at-the-front -->

### Inserting at either end

The `head` reference identifies the first node. To insert a new first node, we connect it to the existing head before changing `head` itself.

~~~pseudocode
PROCEDURE push_front(x)
    new ← NEW NODE(x)
    new.next ← head
    head ← new
    IF tail = NONE
        tail ← new
    n ← n + 1
~~~

~~~tikz The new node points to the old head before becoming the new head
\begin{tikzpicture}
\node[dsa cell,dsa highlight,minimum width=1cm] (x) at (0,0) {9};
\node[dsa cell,minimum width=1cm] (a) at (2,0) {4};
\node[dsa cell,minimum width=1cm] (b) at (4,0) {7};
\node[dsa cell,minimum width=1cm] (c) at (6,0) {2};
\node[dsa index] (head) at (0,1) {head};
\node[dsa index] (old) at (2,1) {old head};
\node[dsa index] (tail) at (6,1) {tail};
\node[dsa index] (end) at (8,0) {NONE};
\draw[dsa arrow] (head)--(x);
\draw[dsa arrow] (tail)--(c);
\draw[dsa arrow] (x)--(a);
\draw[dsa arrow] (a)--(b);
\draw[dsa arrow] (b)--(c);
\draw[dsa arrow] (c)--(end);
\end{tikzpicture}
~~~

The order of the first two reference assignments matters. By setting `new.next ← head` first, we preserve the connection to the existing sequence. We can then safely replace `head` with `new`. If the list was empty, the new node is both the first and last node, so `head` and `tail` must refer to the same node. Otherwise, the last node remains unchanged. Finally, we increase $n$ to preserve the stored count.

<!-- dsa-anchor: inserting-at-the-back -->

To append a node, we need to change the `next` reference of the current last node. Reaching an arbitrary node required traversal from `head`. Without a stored `tail` reference, we would also need to traverse the list to find its last node. Maintaining `tail` allows us to reach that node directly.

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

~~~tikz The old tail is connected to the new node, which becomes the new tail
\begin{tikzpicture}
\node[dsa cell,minimum width=1cm] (a) at (0,0) {4};
\node[dsa cell,minimum width=1cm] (b) at (2,0) {7};
\node[dsa cell,minimum width=1cm] (c) at (4,0) {2};
\node[dsa cell,dsa highlight,minimum width=1cm] (x) at (6,0) {9};
\node[dsa index] (head) at (0,1) {head};
\node[dsa index] (old) at (4,1) {old tail};
\node[dsa index] (tail) at (6,1) {tail};
\node[dsa index] (end) at (8,0) {NONE};
\draw[dsa arrow] (head)--(a);
\draw[dsa arrow] (tail)--(x);
\draw[dsa arrow] (a)--(b);
\draw[dsa arrow] (b)--(c);
\draw[dsa arrow] (c)--(x);
\draw[dsa arrow] (x)--(end);
\end{tikzpicture}
~~~

If the list is empty, there is no existing last node to modify. We instead set `head` to the new node. In both cases, the new node becomes the last node and its `next` reference remains `NONE`. This is an example of maintaining additional information to reduce the cost of an operation. The `tail` reference requires constant additional storage, but reduces the time needed to append from $\Theta(n)$ to $\Theta(1)$.

<!-- dsa-anchor: inserting-after-a-known-node -->

### Inserting after a known node and cost

Suppose we already have a reference `p` to a node in the list. We want to insert a new node immediately after it. The nodes that originally followed `p` must now follow the new node instead. We can achieve this with two reference assignments:

1. Set `new.next` to the node currently referenced by `p.next`.
2. Set `p.next` to the new node.

::: example Insert 9

Insert 9 after the first node of the list `[4, 7, 2]`.

~~~tikz Insert a node containing 9 between nodes containing 4 and 7
\begin{tikzpicture}
\node[dsa cell,minimum width=1cm] (a) at (0,0) {4};
\node[dsa cell,minimum width=1cm] (b) at (4,0) {7};
\node[dsa cell,dsa highlight,minimum width=1cm] (x) at (2,-1.2) {9};
\draw[dsa edge,dashed] (a)--(b);
\draw[dsa arrow] (a)--(x);
\draw[dsa arrow] (x)--(b);
\node[dsa index] at (2,.45) {old connection};
\node[dsa index] at (3.5,-1) {1};
\node[dsa index] at (.5,-1) {2};
\end{tikzpicture}
~~~

First, `new.next ← p.next` connects the new node to the node containing 7. Then, `p.next ← new` replaces the original connection from the node containing 4. The resulting sequence is `[4, 9, 7, 2]`. The existing nodes remain in memory and retain their relative order. If we replace `p.next` before preserving its original reference, we may lose access to the remainder of the list.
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

Here, `p` must refer to an existing node in this list. If `p` is the last node, inserting after it is equivalent to appending. We must therefore update `tail` as well. Otherwise, neither `head` nor `tail` needs to change.

<!-- dsa-anchor: cost-of-insertion -->

Each of these procedures creates one node and performs a fixed number of reference assignments. Assuming constant-time node creation, their running time does not depend on the length of the list. However, inserting at a known position and inserting after a known node are different operations. To insert at index $i$, where $0 < i < n$, we must first locate the preceding node using `node_at(i-1)`. Only then can we call `insert_after`.

The traversal may take linear time, even though changing the connections takes constant time.

| Operation | Time complexity |
|---|---|
| Insert at the front | $\Theta(1)$ |
| Insert at the back with `tail` | $\Theta(1)$ |
| Insert after a known node | $\Theta(1)$ |
| Insert at an arbitrary index (worst case) | $\Theta(n)$ |

Each operation requires constant auxiliary space, apart from the storage for the new node itself. Compare these costs with insertion into a dynamic array:

| Operation | Dynamic array | Singly linked list |
|---|---|---|
| Insert at the front | $\Theta(n)$ | $\Theta(1)$ |
| Append | Amortised $\Theta(1)$ | $\Theta(1)$ |
| Insert at an arbitrary index (worst case) | $\Theta(n)$ | $\Theta(n)$ |

Although both representations have linear worst-case insertion at an arbitrary index, they perform different work. An array may need to shift existing entries, whereas a linked list may need to traverse existing nodes. Once we have located the preceding node, insertion into a linked list requires only a constant amount of work. 

Insertion introduces a node by redirecting existing connections. Deletion uses the same principle in reverse: we redirect a connection so that it bypasses a node we no longer need.

## D. Deletion

Insertion redirects references so the sequence passes through a new node. Removal redirects a reference so the sequence bypasses an existing node. Deleting an entry from an array may require shifting the entries that follow it. In a linked list, the remaining nodes can stay where they are in memory. We only need to change the connections that determine their order.

As with insertion, the cost of finding the relevant node is separate from the cost of changing its connections.

<!-- dsa-anchor: removing-the-first-node -->

### Removing a node

Since `head` identifies the first node, we can remove that node by moving `head` to its successor. We keep a reference to the original head so that we can still access its value after changing the list.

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

~~~tikz Moving head to the second node removes the first node from the sequence
\begin{tikzpicture}
\node[dsa cell,fill=black!5,draw=black!20,text=black!40,minimum width=1cm] (a) at (0,0) {4};
\node[dsa cell,dsa highlight,minimum width=1cm] (b) at (2,0) {7};
\node[dsa cell,minimum width=1cm] (c) at (4,0) {2};
\node[dsa index] (head) at (2,1) {head};
\node[dsa index] (tail) at (4,1) {tail};
\node[dsa index] (end) at (6,0) {NONE};
\node[dsa index] at (0,-.7) {removed};
\draw[dsa edge,dashed] (a)--(b);
\draw[dsa arrow] (head)--(b);
\draw[dsa arrow] (tail)--(c);
\draw[dsa arrow] (b)--(c);
\draw[dsa arrow] (c)--(end);
\end{tikzpicture}
~~~

If the list originally contained one node, moving `head` to `old.next` makes it `NONE`. We must also clear `tail`, since an empty list has neither a first nor a last node. Finally, we decrease $n$ to preserve the stored count. Since we already have direct access to the first node through `head`, no traversal is necessary.

<!-- dsa-anchor: removing-after-a-known-node -->

Suppose we want to remove a node somewhere within the list. Changing the node's own `next` reference is not enough, because the preceding node would still point to it. We need access to its predecessor: the node immediately before it in the sequence. If `p` refers to the predecessor, then `p.next` identifies the node to remove, and `p.next.next` identifies the node that should follow `p` afterwards.

::: example Remove 9

We can restore the original sequence of `[4, 9, 7, 2]` by removing the node containing 9.

~~~tikz Removing the node containing 9 by connecting 4 directly to 7
\begin{tikzpicture}
\node[dsa cell,minimum width=1cm] (a) at (0,0) {4};
\node[dsa cell,dsa highlight,minimum width=1cm] (b) at (2,0) {9};
\node[dsa cell,minimum width=1cm] (c) at (4,0) {7};
\draw[dsa edge,dashed] (a)--(b);
\draw[dsa edge,dashed] (b)--(c);
\draw[dsa arrow] (a) to[bend left=40] (c);
\node[dsa index,below=3mm of b] {removed};
\node[dsa index] at (0,-.7) {$p$};
\end{tikzpicture}
~~~

First, `old ← p.next` keeps a reference to the node containing 9. Then, `p.next ← old.next` connects the node containing 4 directly to the node containing 7. Following the references from `head` now gives `[4, 7, 2]`. The node containing 9 is no longer part of the list, and the remaining nodes retain their original order.
:::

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

Here, `p` must refer to an existing node in this list. If the removed node was the last node, its predecessor becomes the new tail. Otherwise, neither `head` nor `tail` needs to change.

<!-- dsa-anchor: removing-the-last-node -->

### Removing the last node and deletion costs

The `push_back` operation uses `tail` to append a node without traversing the list. Storing `tail` does not make removal of the last node constant-time.

A singly linked list only stores references in the forward direction. Although `tail` identifies the last node, it does not identify its predecessor.

~~~tikz The tail reference identifies the last node but gives no direct access to its predecessor
\begin{tikzpicture}
\node[dsa cell,minimum width=1cm] (a) at (0,0) {4};
\node[dsa cell,dsa highlight,minimum width=1cm] (b) at (2,0) {7};
\node[dsa cell,minimum width=1cm] (c) at (4,0) {2};
\node[dsa index] (head) at (0,1) {head};
\node[dsa index] (tail) at (4,1) {tail};
\node[dsa index] (end) at (6,0) {NONE};
\node[dsa index] at (2,-.7) {predecessor};
\draw[dsa arrow] (head)--(a);
\draw[dsa arrow] (tail)--(c);
\draw[dsa arrow] (a)--(b);
\draw[dsa arrow] (b)--(c);
\draw[dsa arrow] (c)--(end);
\end{tikzpicture}
~~~

To remove the last node of a list containing at least two nodes, we must first find the node whose `next` reference points to `tail`. We can then use `remove_after` on that node. Finding the predecessor requires traversal from `head`, which takes linear time. This explains why insertion and deletion at the back of a singly linked list have different time complexities, even though both operations modify only a small number of references.

<!-- dsa-anchor: cost-of-deletion -->

As with insertion, we distinguish between locating the relevant node and modifying the list.

| Operation | Time complexity |
|---|---|
| Remove the first node | $\Theta(1)$ |
| Remove after a known node | $\Theta(1)$ |
| Remove the last node (worst case) | $\Theta(n)$ |
| Remove at an arbitrary index (worst case) | $\Theta(n)$ |

Each operation uses constant auxiliary space. Once we have access to the predecessor, removing a node requires only a constant number of reference assignments.

<!-- dsa-anchor: releasing-removed-nodes -->

Removing a node from the sequence and releasing its memory are separate operations. Redirecting a reference changes which nodes belong to the list, but does not necessarily destroy the removed node.

In C++, our implementation owns its allocated nodes and must release them explicitly. We must save the removed node's value before deleting it, and any remaining references to the deleted node must no longer be used. In Python, an object can be reclaimed automatically once it is no longer reachable. The pseudocode above describes the changes to the list itself. The language-specific implementations handle memory management.

The difficulty of removing the last node comes from the direction of the connections. In [Doubly linked lists](/DSA-Guide/Node-Based-Data-Structures/Doubly-Linked-Lists/), we will see how storing an additional reference to the preceding node changes the cost of this operation.

## E. Interactive list

Enter an integer value and a zero-based position to insert, delete, read or search. Follow the highlighted nodes to see which entries were visited and how the connections change. The display is a logical chain, not a memory-address diagram.

~~~visualiser
singly-linked
~~~

## F. Reversing connections

Reversing a singly linked list changes the direction of its connections without moving the nodes or changing their stored values.

~~~tikz The same nodes before and after reversing their connections
\begin{tikzpicture}
\node[dsa cell,minimum width=1cm] (a) at (0,0) {4};
\node[dsa cell,minimum width=1cm] (b) at (2,0) {7};
\node[dsa cell,minimum width=1cm] (c) at (4,0) {2};
\node[dsa index] at (0,.7) {head};
\node[dsa index] at (4,.7) {tail};
\node[dsa index] (end1) at (6,0) {NONE};
\draw[dsa arrow] (a)--(b);
\draw[dsa arrow] (b)--(c);
\draw[dsa arrow] (c)--(end1);

\node[dsa cell,minimum width=1cm] (d) at (0,-2) {4};
\node[dsa cell,minimum width=1cm] (e) at (2,-2) {7};
\node[dsa cell,minimum width=1cm] (f) at (4,-2) {2};
\node[dsa index] at (0,-1.3) {tail};
\node[dsa index] at (4,-1.3) {head};
\node[dsa index] (end2) at (-2,-2) {NONE};
\draw[dsa arrow] (f)--(e);
\draw[dsa arrow] (e)--(d);
\draw[dsa arrow] (d)--(end2);
\end{tikzpicture}
~~~

The old head becomes the new tail, and the old tail becomes the new head. The number of nodes remains unchanged.

### Preserving the remaining list

During insertion, we saved the original next reference before replacing it. The same principle applies here. Suppose `current` refers to the node containing 7. If we change its next reference to point back to 4, we can no longer reach 2 through that node. We must save the original next reference before reversing the connection.

We use the following variables:

| Variable | Purpose |
|---|---|
| `previous` | The first node of the already reversed part |
| `current` | The next node whose connection needs reversing |
| `following` | The original successor of the current node |

Initially, `previous` is `NONE` because no nodes have been reversed, and `current` refers to `head`. At each iteration, save the original successor, reverse the current connection and advance to the next node.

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

::: example Reversing a list

Consider the list `[4, 7, 2]`.

~~~tikz The reversed part grows by one node at each iteration
\begin{tikzpicture}
\foreach \r in {0,1,2,3}{
  \node[dsa cell,minimum width=1cm] (a\r) at (0,-1.6*\r) {4};
  \node[dsa cell,minimum width=1cm] (b\r) at (2,-1.6*\r) {7};
  \node[dsa cell,minimum width=1cm] (c\r) at (4,-1.6*\r) {2};
}
\node[dsa index] (end0) at (6,0) {NONE};
\draw[dsa arrow] (a0)--(b0);
\draw[dsa arrow] (b0)--(c0);
\draw[dsa arrow] (c0)--(end0);
\node[dsa index] at (0,.6) {current};

\node[dsa index] (end1) at (-2,-1.6) {NONE};
\node[dsa index] (end2) at (6,-1.6) {NONE};
\draw[dsa arrow] (a1)--(end1);
\draw[dsa arrow] (b1)--(c1);
\draw[dsa arrow] (c1)--(end2);
\node[dsa index] at (0,-1) {previous};
\node[dsa index] at (2,-1) {current};

\node[dsa index] (end3) at (-2,-3.2) {NONE};
\node[dsa index] (end4) at (6,-3.2) {NONE};
\draw[dsa arrow] (b2)--(a2);
\draw[dsa arrow] (a2)--(end3);
\draw[dsa arrow] (c2)--(end4);
\node[dsa index] at (2,-2.6) {previous};
\node[dsa index] at (4,-2.6) {current};

\node[dsa index] (end5) at (-2,-4.8) {NONE};
\draw[dsa arrow] (c3)--(b3);
\draw[dsa arrow] (b3)--(a3);
\draw[dsa arrow] (a3)--(end5);
\node[dsa index] at (4,-4.2) {previous};
\node[dsa index] at (6,-4.8) {current = NONE};
\end{tikzpicture}
~~~

After the first iteration, 4 points to `NONE`, and `current` refers to 7. After the second iteration, 7 points back to 4, and `current` refers to 2. After the final iteration, 2 points back to 7, and `current` becomes `NONE`. All connections have now been reversed. Setting `head` to `previous` gives the sequence `[2, 7, 4]`.

:::

<!-- dsa-anchor: why-the-algorithm-works -->

### Correctness and complexity

At the beginning of each iteration, the nodes already visited form a reversed list beginning at `previous`. The nodes still to be visited form the remaining original list beginning at `current`. Each iteration moves one node from the remaining part to the front of the reversed part. Saving `following` ensures that the remaining nodes are still accessible after the connection changes. When `current` becomes `NONE`, no unprocessed nodes remain. The entire reversed list begins at `previous`.

The same algorithm also handles empty lists and lists containing a single node without requiring separate cases.

<!-- dsa-anchor: time-and-space-complexity -->

As with reading and searching, we visit each node once. Each iteration performs a constant amount of work, so reversing a list of $n$ nodes takes $\Theta(n)$ time for growing $n$. The algorithm only keeps a fixed number of additional references, regardless of the length of the list. Its auxiliary space is therefore $\Theta(1)$.

## G. Implementations

The methods below use zero-based indices. Read, insert and erase report invalid indices without changing the list. Search returns the first matching index or `-1`. Both implementations keep head, tail and a size count. C++ uses optional integers for missing reads and removals; Python uses `None`. The C++ `list` owns its nodes, deletes them on removal and destruction, and disables copying to avoid sharing ownership accidentally.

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

In the [next lesson](/DSA-Guide/Node-Based-Data-Structures/Doubly-Linked-Lists/), we add a previous connection to each node and use linked storage to implement stacks and queues. The [Fast and slow pointers lesson](/DSA-Guide/Node-Based-Data-Structures/Fast-and-Slow-Pointers/) examines the middle of a list and what happens when a next connection leads back to an earlier node.
