---
title: LRU cache
order: 1
description: Combine a hash map and a doubly linked list to support efficient lookup and least recently used eviction.
---

A cache stores previously obtained information so that it can be retrieved without repeating the work needed to obtain it.

For example, a program might cache the result of a database query rather than execute the query again whenever the same information is requested. However, a cache has limited storage. When it becomes full, we must decide which entry to remove.

The cache holds two entries. We store $A$, then $B$, and subsequently read $A$ again. We now want to store $C$.

Although $A$ was inserted first, $B$ is the entry that has gone longest without being used. Removing $B$ follows the least recently used (LRU) eviction policy. We implement a cache that stores integer keys and values, with a fixed capacity measured in entries. Our objective is to support both key-based lookup and recency-based eviction without searching through the stored entries.


## A. Defining the cache

Our cache associates keys with values, much like the map introduced in [Hash tables](/DSA-Guide/Hash-Tables/). However, it also maintains an ordering based on when each entry was last used. The cache supports two operations.

| Operation | Behaviour |
| --- | --- |
| `GET(key)` | Return the stored value if the key exists |
| `PUT(key, value)` | Insert a new entry or update an existing entry |

A successful `GET` is called a cache hit. An unsuccessful `GET` is called a cache miss. Both a successful `GET` and a `PUT` make the corresponding entry the most recently used entry. A cache miss does not change the recency order. When inserting a new entry would exceed the capacity, remove the least recently used entry. This is called eviction.

::: example A cache with capacity two

The following table shows the contents of a cache after each operation. Entries are ordered from least recently used (LRU) to most recently used (MRU).

| Operation | Returned value | Cache order (LRU to MRU) |
| --- | --- | --- |
| PUT`(1, 10)` | — | `(1, 10)` |
| PUT`(2, 20)` | — | `(1, 10)`, `(2, 20)` |
| `GET(1)` | 10 | `(2, 20)`, `(1, 10)` |
| PUT`(3, 30)` | — | `(1, 10)`, `(3, 30)` |
| `GET(2)` | `MISSING` | `(1, 10)`, `(3, 30)` |
| PUT`(1, 11)` | — | `(3, 30)`, `(1, 11)` |

Reading key 1 changes its position without changing its value. When key 3 is inserted, key 2 is evicted because it was the least recently used entry. Updating key 1 changes its value and recency without creating another entry.

:::

The capacity is a nonnegative integer. A cache with capacity zero stores no entries, so every `GET` returns `MISSING`. We represent a missing value using `std::nullopt` in C++ and `None` in Python.


~~~context
{
  "title": "Recency in operating systems",
  "paragraphs": [
    "The Linux kernel’s multi-generation LRU groups memory pages with similar access recency into generations. It uses these groups to help decide which pages to reclaim under memory pressure. This is a larger-scale relative of the cache eviction policy, rather than an implementation of the small linked-list cache in this lesson."
  ],
  "reference": {
    "label": "Linux kernel documentation: Multi-Gen LRU",
    "url": "https://docs.kernel.org/next/mm/multigen_lru.html"
  }
}
~~~

## B. Choosing data structures

To implement the behaviour described above, we need to perform several internal operations.

| Required operation | Desired running time |
| --- | --- |
| Find an entry by key | Expected $O(1)$ |
| Move a known entry to the most-recent position | $O(1)$ |
| Insert a new entry | Expected amortised $O(1)$ |
| Find the least recently used entry | $O(1)$ |
| Remove the least recently used entry | Expected $O(1)$ |

<!-- dsa-anchor: using-a-hash-map -->

A hash map allows us to find an entry by key in expected constant time. We could also store a timestamp alongside each value to record when it was last used. However, finding the entry with the oldest timestamp would require examining every stored entry. Eviction would therefore take $O(n)$ time for $n$ stored entries.

<!-- dsa-anchor: using-a-doubly-linked-list -->

Instead, suppose we maintain the entries in a doubly linked list ordered by recency. The first entry is the least recently used, and the last entry is the most recently used. As shown in [Doubly linked lists](/DSA-Guide/Node-Based-Data-Structures/Doubly-Linked-Lists/), removing a known node and inserting it at either end require only a fixed number of pointer changes. This gives us efficient recency updates and eviction. However, finding a node by its key would still require a traversal of the list.

<!-- dsa-anchor: combining-the-structures -->

We can use a hash map to find nodes and a doubly linked list to maintain their recency order. The hash map associates each key with a reference to its corresponding list node. The list node stores the key, value and links to its neighbours. Because the map refers directly to the node, we can move that node without searching the list or changing its map entry. Each structure provides the operation that the other lacks.

## C. Representing the cache

Each real node in the linked list contains four fields.

| Field | Purpose |
| --- | --- |
| key | Identifies the entry |
| value | Stores the associated value |
| prev | Refers to the preceding node |
| next | Refers to the following node |

The hash map associates each key with its corresponding node. The key is also stored inside the node. When evicting an entry, we obtain the least recently used node directly from the list. Its key tells us which map entry to remove.

~~~tikz The hash map refers to the same nodes that form the recency list
\begin{tikzpicture}
  \foreach \k/\x in {1/0,2/2,3/4}{
    \node[dsa cell,minimum width=1cm] (m\k) at (\x,2) {\k};
  }

  \node[dsa cell] (head) at (-1.5,0) {head};
  \node[dsa cell,minimum width=1.4cm] (n2) at (0,0) {2:20};
  \node[dsa cell,minimum width=1.4cm] (n1) at (2,0) {1:10};
  \node[dsa cell,minimum width=1.4cm] (n3) at (4,0) {3:30};
  \node[dsa cell] (tail) at (5.5,0) {tail};

  \foreach \a/\b in {head/n2,n2/n1,n1/n3,n3/tail}{
    \draw[dsa arrow] (\a.east) to[bend left=15] (\b.west);
    \draw[dsa arrow] (\b.west) to[bend left=15] (\a.east);
  }

  \draw[dsa arrow] (m1)--(n1);
  \draw[dsa arrow] (m2)--(n2);
  \draw[dsa arrow] (m3)--(n3);

  \node[dsa index] at (2,2.7) {Hash map};
  \node[dsa index] at (0,-.7) {LRU};
  \node[dsa index] at (4,-.7) {MRU};
\end{tikzpicture}
~~~

<!-- dsa-anchor: sentinel-nodes -->

### Sentinel nodes and consistency

We place two permanent sentinel nodes at the ends of the list. These nodes are called head and tail. They do not represent cached entries and are never stored in the hash map. When the cache is empty, head and tail refer directly to one another.

~~~tikz An empty cache contains only the two sentinel nodes
\begin{tikzpicture}
  \node[dsa cell] (head) at (0,0) {head};
  \node[dsa cell] (tail) at (2.5,0) {tail};

  \draw[dsa arrow] (head.east) to[bend left=20] (tail.west);
  \draw[dsa arrow] (tail.west) to[bend left=20] (head.east);
\end{tikzpicture}
~~~

Every real node therefore has both a predecessor and a successor. This allows us to use the same pointer operations when removing the first, last or an intermediate node.

<!-- dsa-anchor: maintaining-consistency -->

Our representation must satisfy several conditions after every public operation.

::: definition Cache invariant

- Every cached key appears exactly once in the map and once in the list.
- Each map entry refers to the list node containing that key.
- Real list nodes are ordered from least recently used to most recently used.
- The number of real nodes does not exceed the capacity.

:::

These conditions describe a valid cache state. An operation may temporarily violate a condition while modifying the structures, but it must restore every condition before returning.

## D. Implementing cache operations

First define the operations that modify the linked list. These are the same pointer operations introduced in the doubly linked list chapter.

<!-- dsa-anchor: removing-a-node-from-the-list -->

### Maintaining recency

To unlink a known node, connect its predecessor directly to its successor.

~~~pseudocode
PROCEDURE UNLINK(x)
    x.prev.next ← x.next
    x.next.prev ← x.prev
~~~

Unlinking a node does not destroy it or remove its map entry.

<!-- dsa-anchor: appending-a-node -->

To make a node the most recently used entry, insert it immediately before tail.

~~~pseudocode
PROCEDURE APPEND(x)
    x.prev ← tail.prev
    x.next ← tail
    tail.prev.next ← x
    tail.prev ← x
~~~

<!-- dsa-anchor: updating-recency -->

A successful read or an update to an existing entry must move that entry to the most-recent position.

~~~pseudocode
PROCEDURE TOUCH(x)
    UNLINK(x)
    APPEND(x)
~~~

Because the node itself does not change, its map reference remains valid.

<!-- dsa-anchor: reading-an-entry -->

### Reading, eviction and writing

Use the map to find the requested node. If the key is absent, return `MISSING` without modifying the list. Otherwise, update the node's recency and return its value.

~~~pseudocode
FUNCTION GET(key)
    IF key not in nodes
        RETURN MISSING

    x ← nodes[key]
    TOUCH(x)

    RETURN x.value
~~~

<!-- dsa-anchor: evicting-an-entry -->

The least recently used node is the first real node after head. To evict it, remove it from both structures.

~~~pseudocode
PROCEDURE EVICT()
    x ← head.next

    UNLINK(x)
    REMOVE nodes[x.key]
    DESTROY x
~~~

This operation assumes that the cache contains at least one real node. DESTROY represents releasing the node's storage where necessary.

<!-- dsa-anchor: writing-an-entry -->

If the key already exists, update its value and recency. Otherwise, create a new node, append it to the list and store its reference in the map. If the number of entries now exceeds the capacity, evict the least recently used entry.

~~~pseudocode
PROCEDURE PUT(key, value)
    IF capacity = 0
        RETURN

    IF key in nodes
        x ← nodes[key]
        x.value ← value
        TOUCH(x)
        RETURN

    x ← NEW NODE(key, value)

    APPEND(x)
    nodes[key] ← x

    IF SIZE(nodes) > capacity
        EVICT()
~~~

An existing key is updated in place, so no duplicate node is created. A new key is added to both structures. Eviction removes the same entry from both structures and restores the capacity limit. Consequently, each operation preserves the cache invariant.

## E. Analysing the cache

Let $n$ be the number of stored entries and $k$ be the cache capacity. The linked list operations modify a fixed number of references, regardless of the number of stored entries. The hash map operations have the same complexity guarantees discussed in the hash tables chapter.

| Operation | Time complexity |
| --- | --- |
| Unlink a known node | $O(1)$ |
| Append a node | $O(1)$ |
| Update recency | $O(1)$ |
| Find an entry by key | Expected $O(1)$ |
| Evict an entry | Expected $O(1)$ |
| `GET` | Expected $O(1)$ |
| `PUT` | Expected amortised $O(1)$ |

`PUT` may insert a new entry into the hash map, which can occasionally require resizing. The cost of resizing is amortised across insertions.

Poor hash distributions can still cause individual map operations to take longer. The list contains one real node per stored entry and two permanent sentinel nodes. The map contains one association per stored entry. Since the cache stores at most $k$ entries after each operation, its storage requirement is $O(k+1)$. Combining the structures increases the amount of information stored per entry, but allows us to support both key lookup and recency updates efficiently.

## F. Implementations

### C++17

The cache owns its dynamically allocated nodes. The map stores pointers to those nodes, while the linked list maintains their recency order. Copying the cache is disabled because a shallow copy would cause multiple caches to refer to the same allocated nodes.

~~~cpp
#include <cassert>
#include <cstddef>
#include <optional>
#include <unordered_map>

class LRUCache {
    struct Node {
        int key;
        int value;
        Node* prev = nullptr;
        Node* next = nullptr;
    };

    std::size_t capacity;
    Node head{0, 0};
    Node tail{0, 0};

    std::unordered_map<int, Node*> nodes;

    void unlink(Node* x) {
        x->prev->next = x->next;
        x->next->prev = x->prev;
    }

    void append(Node* x) {
        x->prev = tail.prev;
        x->next = &tail;

        tail.prev->next = x;
        tail.prev = x;
    }

    void touch(Node* x) {
        unlink(x);
        append(x);
    }

    void evict() {
        Node* x = head.next;

        unlink(x);
        nodes.erase(x->key);

        delete x;
    }

public:
    explicit LRUCache(std::size_t capacity)
        : capacity(capacity) {
        head.next = &tail;
        tail.prev = &head;
    }

    LRUCache(const LRUCache&) = delete;
    LRUCache& operator=(const LRUCache&) = delete;

    ~LRUCache() {
        Node* x = head.next;

        while (x != &tail) {
            Node* next = x->next;
            delete x;
            x = next;
        }
    }

    std::optional<int> get(int key) {
        auto it = nodes.find(key);

        if (it == nodes.end()) {
            return std::nullopt;
        }

        Node* x = it->second;
        touch(x);

        return x->value;
    }

    void put(int key, int value) {
        if (capacity == 0) {
            return;
        }

        auto it = nodes.find(key);

        if (it != nodes.end()) {
            Node* x = it->second;

            x->value = value;
            touch(x);
            return;
        }

        Node* x = new Node{key, value};

        append(x);
        nodes[key] = x;

        if (nodes.size() > capacity) {
            evict();
        }
    }
};
~~~

~~~cpp-test
int main() {
    LRUCache cache(2);

    cache.put(1, 10);
    cache.put(2, 20);

    assert(cache.get(1) == 10);

    cache.put(3, 30);

    assert(!cache.get(2));
    assert(cache.get(3) == 30);

    cache.put(1, 11);
    cache.put(4, 40);

    assert(!cache.get(3));
    assert(cache.get(1) == 11);
    assert(cache.get(4) == 40);

    // A miss must not change recency.
    LRUCache misses(2);

    misses.put(0, 0);
    misses.put(1, -1);

    assert(!misses.get(99));

    misses.put(2, 2);

    assert(!misses.get(0));
    assert(misses.get(1) == -1);

    // Capacity one.
    LRUCache single(1);

    single.put(0, 0);
    assert(single.get(0) == 0);

    single.put(0, -1);
    assert(single.get(0) == -1);

    single.put(1, 10);

    assert(!single.get(0));
    assert(single.get(1) == 10);

    // Capacity zero.
    LRUCache empty(0);

    empty.put(5, 50);
    assert(!empty.get(5));
}
~~~

### Python

Python objects are accessed through references. The dictionary and linked list can therefore refer to the same Node object without explicitly managing its memory.

~~~python
class Node:
    def __init__(self, key=0, value=0):
        self.key = key
        self.value = value
        self.prev = None
        self.next = None


class LRUCache:
    def __init__(self, capacity):
        if capacity < 0:
            raise ValueError("capacity must be non-negative")

        self.capacity = capacity
        self.nodes = {}

        self.head = Node()
        self.tail = Node()

        self.head.next = self.tail
        self.tail.prev = self.head

    def _unlink(self, node):
        node.prev.next = node.next
        node.next.prev = node.prev

    def _append(self, node):
        node.prev = self.tail.prev
        node.next = self.tail

        self.tail.prev.next = node
        self.tail.prev = node

    def _touch(self, node):
        self._unlink(node)
        self._append(node)

    def _evict(self):
        node = self.head.next

        self._unlink(node)
        del self.nodes[node.key]

    def get(self, key):
        node = self.nodes.get(key)

        if node is None:
            return None

        self._touch(node)
        return node.value

    def put(self, key, value):
        if self.capacity == 0:
            return

        node = self.nodes.get(key)

        if node is not None:
            node.value = value
            self._touch(node)
            return

        node = Node(key, value)

        self._append(node)
        self.nodes[key] = node

        if len(self.nodes) > self.capacity:
            self._evict()
~~~

~~~python-test
cache = LRUCache(2)

cache.put(1, 10)
cache.put(2, 20)

assert cache.get(1) == 10

cache.put(3, 30)

assert cache.get(2) is None
assert cache.get(3) == 30

cache.put(1, 11)
cache.put(4, 40)

assert cache.get(3) is None
assert cache.get(1) == 11
assert cache.get(4) == 40

# A miss must not change recency.
misses = LRUCache(2)

misses.put(0, 0)
misses.put(1, -1)

assert misses.get(99) is None

misses.put(2, 2)

assert misses.get(0) is None
assert misses.get(1) == -1

# Capacity one.
single = LRUCache(1)

single.put(0, 0)
assert single.get(0) == 0

single.put(0, -1)
assert single.get(0) == -1

single.put(1, 10)

assert single.get(0) is None
assert single.get(1) == 10

# Capacity zero.
empty = LRUCache(0)

empty.put(5, 50)
assert empty.get(5) is None
~~~

## G. Using standard library structures

Our implementation explicitly maintains the links between nodes. However, standard library containers can provide many of these operations for us. Python provides `collections.OrderedDict`, which supports moving an existing key to either end of its ordering and removing the first or last entry. These operations correspond directly to our recency updates and eviction.

~~~python
from collections import OrderedDict


class LRUCache:
    def __init__(self, capacity):
        if capacity < 0:
            raise ValueError("capacity must be non-negative")

        self.capacity = capacity
        self.entries = OrderedDict()

    def get(self, key):
        if key not in self.entries:
            return None

        self.entries.move_to_end(key)
        return self.entries[key]

    def put(self, key, value):
        self.entries[key] = value
        self.entries.move_to_end(key)

        if len(self.entries) > self.capacity:
            self.entries.popitem(last=False)
~~~

~~~python-test
cache = LRUCache(2)

cache.put(1, 10)
cache.put(2, 20)

assert cache.get(1) == 10

cache.put(3, 30)

assert cache.get(2) is None
assert cache.get(3) == 30

cache.put(1, 11)
cache.put(4, 40)

assert cache.get(3) is None
assert cache.get(1) == 11

empty = LRUCache(0)
empty.put(1, 10)
assert empty.get(1) is None
~~~

The `move_to_end` operation replaces our TOUCH helper. Calling `popitem(last=False)` removes the least recently used entry.

The underlying design remains the same, even though we no longer maintain the links ourselves. The LRU cache illustrates how a system can maintain different representations of the same information. The hash map provides efficient access by key, while the linked list maintains the order required for eviction. Neither structure needs to perform every operation. Instead, each operation updates the relevant structures while preserving the cache invariant.

In the next lesson, we apply a similar approach to a matching engine, where orders must be organised according to both price and arrival order.