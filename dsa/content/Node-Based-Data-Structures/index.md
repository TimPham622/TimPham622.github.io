---
title: Node-based data structures
group: Data structures
order: 6
description: Understand linked storage, references and singly and doubly linked lists.
---

Node-based structures connect separately stored records using references.

An array gives us numbered positions. Reading a known position is fast, but inserting near the beginning may mean moving many existing entries. Can we keep a sequence without requiring its entries to occupy neighbouring positions?

A **node** is a record that stores a value and one or more connections to other nodes. A linked list uses these connections to determine the order of its entries.

## A. Contiguous and linked storage

Contiguous storage places entries together; linked storage connects entries by reference.

Think about a set of numbered equations on separate pages. One solution step might refer to another equation by its label rather than requiring that equation to sit on the next page. We can move the pages without changing the mathematical relationships, as long as the labels still identify the correct equations. A linked structure gives a program that kind of freedom. A node's position in the logical sequence comes from its links, not its physical location in storage.

Recall from the [Arrays chapter](/DSA-Guide/Arrays/) that a C++ `vector` normally stores its elements beside one another in memory. A CPython `list` instead keeps neighbouring references to objects. In either case we can go straight to an index.

~~~array
{"values":[12,7,19,4],"highlight":[2],"caption":"An indexed sequence. Index 2 identifies the value 19 directly."}
~~~

Now imagine allocating each node separately. Rather than calculating where the next entry sits in memory, we can just follow the connection in the node we're currently visiting.

~~~tikz Four linked nodes at separate positions, with arrows showing their logical order
\begin{tikzpicture}
\node[dsa cell,minimum width=1.3cm] (a) at (0,0) {12};
\node[dsa cell,minimum width=1.3cm] (b) at (2,-1.2) {7};
\node[dsa cell,minimum width=1.3cm] (c) at (4,0) {19};
\node[dsa cell,minimum width=1.3cm] (d) at (6,-1.2) {4};
\node[dsa index,above=4mm of a] {head};
\node[dsa index,right=6mm of d] (end) {NONE};
\draw[dsa arrow] (a) -- (b);
\draw[dsa arrow] (b) -- (c);
\draw[dsa arrow] (c) -- (d);
\draw[dsa arrow] (d) -- (end);
\end{tikzpicture}
~~~

We can still read the sequence as 12, 7, 19, 4, wherever those nodes happen to be in memory. The picture is showing their logical order, rather than their actual addresses.

## B. References

A reference identifies a particular object.

A school may have two students with exactly the same mark. The mark is a value; the student is the record to which the value belongs. Changing one student's mark must not silently change the other. Similarly, two nodes holding the same value are distinct objects. A reference identifies a particular node, just as a student ID identifies a particular record rather than a particular mark.

A reference lets a program locate an existing object. In our pseudocode, a variable holding a node refers to that node, rather than containing a separate copy.

~~~pseudocode
a ← NEW NODE(12)
b ← NEW NODE(7)
a.next ← b
head ← a
~~~

The first two instructions create separate nodes. The third connects the first node to the second. The last instruction remembers where the list starts.

If we later write `a.next.value ← 9`, the value in $b$ changes too, because `a.next` and $b$ refer to the same node.

In C++, a pointer can store the address of a node; `nullptr` means it points to no object. In Python, an ordinary variable or attribute can refer to a node object; `None` means there is no next node. We use `NONE` in shared pseudocode. Neither memory-address arithmetic nor a detailed understanding of allocation is required here.

::: note Node identity
Two nodes may contain the same value. They remain separate nodes. Comparing the identity of two nodes is different from comparing their stored values.
:::

## C. Following connections

The **head** identifies the first node. If we also store a **tail**, it identifies the last node. A singly linked list has a next connection in each node; a doubly linked list also has a previous connection.

To read the third node from the head, follow two next connections. We cannot jump to an arbitrary position using an index alone. This is the main trade-off: changing a few connections can be cheap, but finding the right node can be slow.

~~~context
{
  "title": "Operating system lists",
  "paragraphs": [
    "The operating system keeps track of many changing collections of records as applications run and hardware is connected or removed. Linked lists allow records to be connected and disconnected without moving all the other records.",
    "The Linux kernel provides a doubly linked list API, with links embedded in records. The same record can keep several sets of links if it belongs to several different lists."
  ],
  "reference": {
    "label": "Linux kernel: linked lists",
    "url": "https://docs.kernel.org/core-api/list.html"
  }
}
~~~

| Lesson | Purpose |
| --- | --- |
| [Singly linked lists](/DSA-Guide/Node-Based-Data-Structures/Singly-Linked-Lists/) | Read, search, insert, remove, reverse and implement a list |
| [Doubly linked lists](/DSA-Guide/Node-Based-Data-Structures/Doubly-Linked-Lists/) | Connect both directions; build stacks and queues; compare operation costs |
| [Fast and slow pointers](/DSA-Guide/Node-Based-Data-Structures/Fast-and-Slow-Pointers/) | Find midpoints, detect cycles and locate cycle entries |

The chapter builds on [Stacks, queues and ADTs](/DSA-Guide/Stacks-and-Queues/). A stack or queue describes the order of operations; a linked list is one way to implement that behaviour. We will use the same interfaces with different storage.

A node can have more than one forward connection. The [Trees chapter](/DSA-Guide/Trees/) extends linked storage to branching structures after Hash Tables.

A node may also have an arbitrary collection of neighbours, as in [Representing connections](/DSA-Guide/Representing-Connections/).

The [Recursion chapter](/DSA-Guide/Recursion/) introduced smaller problems and returning results. A linked list can be processed recursively by treating the nodes after its head as a smaller list. We normally use loops for linear linked-list traversal because they avoid a call frame for each node.
