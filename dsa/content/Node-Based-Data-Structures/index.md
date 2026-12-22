---
title: Node-based data structures
group: Data structures
order: 6
description: Understand linked storage, references and singly and doubly linked lists.
---

Node-based data structures organise their entries through connections between separately stored records. So far, we have mainly worked with arrays, where the position of an entry determines its place in a sequence. However, the order in which we want to organise data does not necessarily have to match the order in which it is stored in memory.

Could we instead store entries separately and record how they are connected? A node is a record that stores data and one or more references to other nodes. By choosing how these nodes are connected, we can represent sequences, branching structures and more general relationships. We will begin by examining how nodes are stored, how references establish connections and how those connections allow us to access data.

## A. Contiguous and linked storage

Contiguous storage determines the order of entries through their positions, whereas linked storage establishes their order through references. Recall from the [Arrays chapter](/DSA-Guide/Arrays/) that a C++ `vector` stores its elements in contiguous memory, while a CPython `list` stores a contiguous array of references to objects. Although their underlying representations differ, both allow us to access an entry directly using its index.

~~~array
{"values":[12,7,19,4],"highlight":[2],"caption":"An indexed sequence. Index 2 identifies the value 19 directly."}
~~~

In an array, elements or references are stored in a regular pattern in memory, allowing us to calculate their memory locations using their indices. However, the order of elements in a collection does not have to match their physical order in memory. Instead, each element can be stored in a separate node, with nodes located anywhere in memory. The order of the elements is then determined by links between the nodes rather than their physical locations.

~~~tikz Four linked nodes at separate positions, with arrows showing their logical order
\begin{tikzpicture}
\node[dsa cell,minimum width=1.3cm] (a) at (0,0) {12};
\node[dsa cell,minimum width=1.3cm] (b) at (2,-1.2) {7};
\node[dsa cell,minimum width=1.3cm] (c) at (4,0) {19};
\node[dsa cell,minimum width=1.3cm] (d) at (6,-1.2) {4};
\node[dsa index,right=6mm of d] (end) {NONE};
\draw[dsa arrow] (a) -- (b);
\draw[dsa arrow] (b) -- (c);
\draw[dsa arrow] (c) -- (d);
\draw[dsa arrow] (d) -- (end);
\end{tikzpicture}
~~~

Both diagrams represent the same sequence: 12, 7, 19, 4. In the first, the order is determined by the positions of the entries. In the second, it is determined by the connections between them. The positions of the nodes in the second diagram do not represent actual memory addresses. They illustrate that the nodes can be stored separately while remaining part of the same logical sequence. This separation between physical storage and logical structure gives us greater flexibility in how we organise data. Changing a connection can change the logical relationship between two nodes without moving either of them in memory.

This distinction affects how we modify a collection. Inserting an entry into an array may require shifting existing entries. With linked storage, we can change the logical order by modifying connections between nodes, provided we already have the necessary references.

So far, we have represented these connections using arrows. But what does a connection actually contain, and how does a program use it to locate another node? To answer this, we need to understand references.

## B. References

A reference identifies a particular object. We used arrows to represent connections between separately stored nodes. To establish such a connection, a node needs some way of identifying another node without containing a copy of it. We can do this using a reference.

Consider two students who receive exactly the same mark. Although their marks are equal, they are still two different students. A student ID identifies a particular student rather than the mark they received. Similarly, a reference identifies a particular node, regardless of the value stored inside it.

For now, consider a node with two fields:

- `value`, which stores the data belonging to the node;
- `next`, which stores a reference to another node.

When a node is first created, its `next` field contains `NONE`, meaning that it is not connected to another node.

~~~pseudocode
a ← NEW NODE(12)
b ← NEW NODE(7)
a.next ← b
~~~

The first two instructions create separate nodes. The variables `a` and `b` refer to these nodes. The third instruction stores a reference to the second node inside the first.

~~~tikz Two references identifying the same node
\begin{tikzpicture}
\node[dsa cell,minimum width=1.2cm] (av) at (0,0) {12};
\node[dsa cell,minimum width=1.2cm] (an) at (1.2,0) {next};
\node[dsa cell,minimum width=1.2cm] (bv) at (3.5,0) {7};
\node[dsa cell,minimum width=1.2cm] (bn) at (4.7,0) {NONE};
\node (a) at (0,1.2) {$a$};
\node (b) at (3.5,1.2) {$b$};
\draw[dsa arrow] (a)--(av);
\draw[dsa arrow] (b)--(bv);
\draw[dsa arrow] (an)--(bv);
\end{tikzpicture}
~~~

Notice that `a.next` and `b` now refer to the same node. Assigning a reference does not create another node or copy its stored value Suppose we subsequently write

~~~pseudocode
a.next.value ← 9
~~~

The value obtained through `b.value` is now also 9. There is only one node being modified, even though we have two ways of referring to it.

However, changing a reference is different from changing the object it identifies. If we instead write

~~~pseudocode
a.next ← NONE
~~~

the connection between the nodes is removed. The variable `b` still refers to the second node, and its stored value is unchanged.

In C++, a pointer can store the address of a node, and `nullptr` represents a null pointer. In Python, an ordinary variable or attribute can refer to a node object, while `None` can represent the absence of a connection. We use `NONE` in our shared pseudocode.

Two nodes may contain equal values while remaining distinct objects. Comparing their stored values tells us whether their data is equal; comparing their identity tells us whether they are the same node.

We now have a way to establish connections between nodes. Given a reference to one node, we can use its `next` field to obtain a reference to another. In the following section, we will see how repeatedly following these connections allows us to visit a collection of nodes.

## C. Following connections

In an array, knowing an entry's index allows us to access it directly. In a linked structure, we instead begin with a reference to a node and follow its connections.

For a sequence of linked nodes, the reference to the first node is called the **head**.

~~~tikz Reaching the third node requires following two connections from the head
\begin{tikzpicture}
\node[dsa cell,minimum width=1.3cm] (a) at (0,0) {12};
\node[dsa cell,minimum width=1.3cm] (b) at (2,0) {7};
\node[dsa cell,dsa highlight,minimum width=1.3cm] (c) at (4,0) {19};
\node[dsa cell,minimum width=1.3cm] (d) at (6,0) {4};
\node[dsa index] (head) at (0,1) {head};
\node[dsa index] (end) at (7.5,0) {NONE};
\draw[dsa arrow] (head)--(a);
\draw[dsa arrow] (a)--(b);
\draw[dsa arrow] (b)--(c);
\draw[dsa arrow] (c)--(d);
\draw[dsa arrow] (d)--(end);
\end{tikzpicture}
~~~

To reach the third node, we first follow the connection from the first node to the second, and then from the second to the third. We cannot calculate the location of the third node from its index alone.

The process of systematically visiting the entries of a data structure is called **traversal**.

This gives us an important trade-off. Arrays allow direct access by index, whereas linked structures may require us to follow several connections to locate an entry. Once we have the necessary references, however, we can modify connections without shifting the other entries.

~~~context
{
  "title": "Operating system lists",
  "paragraphs": [
    "An operating system maintains many changing collections of records as applications run and hardware is connected or removed. Linked lists allow records to be connected and disconnected without moving all the other records.",
    "The Linux kernel provides a doubly linked list API, with links embedded in records. A record can contain several sets of links if it belongs to several different lists."
  ],
  "reference": {
    "label": "Linux kernel: linked lists",
    "url": "https://docs.kernel.org/core-api/list.html"
  }
}
~~~

Recall from the [Stacks, queues and ADTs chapter](/DSA-Guide/Stacks-and-Queues/) that an abstract data type describes behaviour independently of implementation. Linked storage gives us another way to implement these familiar structures.

| Lesson | Purpose |
|---|---|
| [Singly linked lists](/DSA-Guide/Node-Based-Data-Structures/Singly-Linked-Lists/) | Organise and modify a sequence using forward connections. |
| [Doubly linked lists](/DSA-Guide/Node-Based-Data-Structures/Doubly-Linked-Lists/) | Examine how connections in both directions affect operations. |
| [Fast and slow pointers](/DSA-Guide/Node-Based-Data-Structures/Fast-and-Slow-Pointers/) | Use multiple references to reason about the structure of a list. |

Nodes do not have to form a linear sequence. By allowing nodes to have several connections, we can also represent trees and graphs. The principles of references and traversal will remain useful when we study these structures.